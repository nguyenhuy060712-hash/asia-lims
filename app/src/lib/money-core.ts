import { and, eq, inArray, ne } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, customer, payment, request, requestLine, sample } from "@/db/schema";

export type RequestMoney = { requestId: string; billed: number; paid: number; due: number; status: "chua_thu" | "mot_phan" | "da_thu" | "khong_tinh" };
export const PAY_STATUS: Record<RequestMoney["status"], string> = { chua_thu: "Chưa thu", mot_phan: "Thu một phần", da_thu: "Đã thu đủ", khong_tinh: "Không tính tiền" };

/**
 * Số mẫu tính tiền cho một dòng chỉ tiêu: phiếu nháp → mọi mẫu; đã tiếp nhận → số mẫu (không hủy) còn chỉ định thử
 * chỉ tiêu đó chưa hủy (hủy/thêm chỉ tiêu sau tiếp nhận tự cập nhật tiền).
 */
export function billedSamples(line: { parameterId: string }, samples: { id: string; status: string }[], asgs: { sampleId: string; parameterId: string; status: string }[] | null) {
  const live = samples.filter((s) => s.status !== "huy");
  if (!asgs || !asgs.length) return live.length;
  return live.filter((s) => asgs.some((a) => a.sampleId === s.id && a.parameterId === line.parameterId && a.status !== "huy")).length;
}

/** Thành tiền phiếu = Σ (giá áp dụng × số lần/mẫu × số mẫu tính tiền); đã thu = Σ phiếu thu */
export async function requestMoney(db: Db, requestIds: string[]): Promise<Map<string, RequestMoney>> {
  const out = new Map<string, RequestMoney>();
  if (!requestIds.length) return out;
  const lines = await db.select().from(requestLine).where(inArray(requestLine.requestId, requestIds));
  const samples = await db.select({ id: sample.id, requestId: sample.requestId, status: sample.status }).from(sample).where(inArray(sample.requestId, requestIds));
  const asgs = samples.length ? await db.select({ sampleId: assignment.sampleId, parameterId: assignment.parameterId, status: assignment.status }).from(assignment).where(inArray(assignment.sampleId, samples.map((s) => s.id))) : [];
  const pays = await db.select().from(payment).where(inArray(payment.requestId, requestIds));
  for (const id of requestIds) {
    const ss = samples.filter((s) => s.requestId === id);
    const aa = asgs.filter((a) => ss.some((s) => s.id === a.sampleId));
    const billed = lines.filter((l) => l.requestId === id).reduce((t, l) => t + (l.appliedPrice ?? 0) * l.qty * billedSamples(l, ss, aa), 0);
    const paid = pays.filter((p) => p.requestId === id).reduce((t, p) => t + p.amount, 0);
    const due = billed - paid;
    out.set(id, { requestId: id, billed, paid, due, status: billed === 0 ? "khong_tinh" : due <= 0 ? "da_thu" : paid > 0 ? "mot_phan" : "chua_thu" });
  }
  return out;
}

const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
export const AGING = [
  { key: "d30", label: "≤ 30 ngày", max: 30 },
  { key: "d60", label: "31–60 ngày", max: 60 },
  { key: "d90", label: "61–90 ngày", max: 90 },
  { key: "d90p", label: "> 90 ngày", max: Infinity },
] as const;

/** Công nợ theo khách, chia tuổi nợ tính từ ngày nhận mẫu */
export async function debtByCustomer(db: Db, today: string) {
  const reqs = await db.select({ id: request.id, no: request.no, customerId: request.customerId, receivedOn: request.receivedOn, cname: customer.name, ccode: customer.code })
    .from(request).innerJoin(customer, eq(customer.id, request.customerId)).where(and(ne(request.status, "huy"), ne(request.status, "nhap")));
  const money = await requestMoney(db, reqs.map((r) => r.id));
  const by = new Map<string, { customerId: string; name: string; code: string; billed: number; paid: number; due: number; aging: Record<string, number>; requests: { id: string; no: string | null; receivedOn: string; due: number; age: number }[] }>();
  for (const r of reqs) {
    const m = money.get(r.id)!;
    const c = by.get(r.customerId) ?? { customerId: r.customerId, name: r.cname, code: r.ccode, billed: 0, paid: 0, due: 0, aging: { d30: 0, d60: 0, d90: 0, d90p: 0 }, requests: [] };
    c.billed += m.billed; c.paid += m.paid; c.due += m.due;
    if (m.due > 0) {
      const age = daysBetween(r.receivedOn, today);
      c.aging[AGING.find((a) => age <= a.max)!.key] += m.due;
      c.requests.push({ id: r.id, no: r.no, receivedOn: r.receivedOn, due: m.due, age });
    }
    by.set(r.customerId, c);
  }
  return [...by.values()].sort((a, b) => b.due - a.due);
}
