import { and, eq, inArray, ne, sql } from "drizzle-orm";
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
  const asgs = samples.length ? await db.select({ sampleId: assignment.sampleId, parameterId: assignment.parameterId, status: assignment.status }).from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).where(inArray(sample.requestId, requestIds)) : [];
  const pays = await db.select().from(payment).where(inArray(payment.requestId, requestIds));
  // Gom trước theo phiếu/mẫu (tránh lọc lồng nhau – công nợ cả năm 6.000 phiếu tính trong vài trăm ms)
  const group = <T,>(list: T[], key: (x: T) => string) => { const m = new Map<string, T[]>(); for (const x of list) { const k = key(x); const v = m.get(k); if (v) v.push(x); else m.set(k, [x]); } return m; };
  const linesBy = group(lines, (l) => l.requestId), samplesBy = group(samples, (s) => s.requestId), asgBy = group(asgs, (a) => a.sampleId), paysBy = group(pays, (p) => p.requestId);
  for (const id of requestIds) {
    const ss = samplesBy.get(id) ?? [];
    const aa = ss.flatMap((s) => asgBy.get(s.id) ?? []);
    const billed = (linesBy.get(id) ?? []).reduce((t, l) => t + (l.appliedPrice ?? 0) * l.qty * billedSamples(l, ss, aa), 0);
    const paid = (paysBy.get(id) ?? []).reduce((t, p) => t + p.amount, 0);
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
/**
 * Như requestMoney nhưng cộng ngay trong CSDL cho MỌI phiếu đã tiếp nhận (công nợ cả năm – D05): một truy vấn gom,
 * cùng quy tắc billedSamples (phiếu chưa có việc nào → mọi mẫu không hủy; có việc → số mẫu không hủy còn việc chưa hủy của chỉ tiêu).
 */
export async function moneyOfConfirmed(db: Db): Promise<Map<string, RequestMoney>> {
  const res = (await db.execute(sql`
    with rq as (select id from ${request} where status not in ('huy','nhap')),
    live as (select s.id, s.request_id from ${sample} s join rq on rq.id = s.request_id where s.status <> 'huy'),
    nlive as (select request_id, count(*) as n from live group by request_id),
    hasasg as (select distinct s.request_id from ${sample} s join rq on rq.id = s.request_id join ${assignment} a on a.sample_id = s.id),
    cnt as (select s.request_id, a.parameter_id, count(distinct s.id) as n from live s join ${assignment} a on a.sample_id = s.id where a.status <> 'huy' group by s.request_id, a.parameter_id),
    billed as (
      select l.request_id, sum(coalesce(l.applied_price, 0)::bigint * l.qty * (case when h.request_id is null then coalesce(nl.n, 0) else coalesce(c.n, 0) end)) as b
      from ${requestLine} l join rq on rq.id = l.request_id
      left join hasasg h on h.request_id = l.request_id left join nlive nl on nl.request_id = l.request_id
      left join cnt c on c.request_id = l.request_id and c.parameter_id = l.parameter_id
      group by l.request_id),
    paid as (select p.request_id, sum(p.amount) as p from ${payment} p join rq on rq.id = p.request_id group by p.request_id)
    select rq.id, coalesce(b.b, 0)::float8 as billed, coalesce(pd.p, 0)::float8 as paid from rq left join billed b on b.request_id = rq.id left join paid pd on pd.request_id = rq.id`)) as unknown as { rows: { id: string; billed: number; paid: number }[] };
  const out = new Map<string, RequestMoney>();
  for (const r of res.rows) {
    const billed = Number(r.billed), paid = Number(r.paid), due = billed - paid;
    out.set(r.id, { requestId: r.id, billed, paid, due, status: billed === 0 ? "khong_tinh" : due <= 0 ? "da_thu" : paid > 0 ? "mot_phan" : "chua_thu" });
  }
  return out;
}

export async function debtByCustomer(db: Db, today: string) {
  const reqs = await db.select({ id: request.id, no: request.no, customerId: request.customerId, receivedOn: request.receivedOn, cname: customer.name, ccode: customer.code })
    .from(request).innerJoin(customer, eq(customer.id, request.customerId)).where(and(ne(request.status, "huy"), ne(request.status, "nhap")));
  const money = await moneyOfConfirmed(db);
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

export class MoneyError extends Error {}
const isDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

/**
 * THU GỘP (Tài liệu 12 mục 3 ⑤ – học "tick nhiều hóa đơn → Thanh toán" của Odoo): một khoản khách trả cho nhiều phiếu
 * → chia vào các phiếu đã chọn (bắt buộc chọn ít nhất một), phiếu nhận trước trả trước. Không thu quá số còn nợ (tránh tiền treo).
 * Mỗi phần ghi một phiếu thu riêng (không sửa/xóa phiếu thu cũ).
 */
export async function customerPayment(db: Db, d: { customerId: string; amount: number; requestIds: string[]; paidOn: string; method?: string; note?: string | null }, userId: string) {
  // Phải tick ít nhất một phiếu: bỏ tick hết KHÔNG có nghĩa là "chia vào mọi phiếu" (lỗi tìm thấy khi chạy thử Đợt 4)
  if (!d.requestIds.length) throw new MoneyError("Tick ít nhất một phiếu để thu.");
  if (!Number.isInteger(d.amount) || d.amount <= 0) throw new MoneyError("Số tiền không hợp lệ (ví dụ 3.200.000).");
  if (!isDay(d.paidOn)) throw new MoneyError("Ngày thu không hợp lệ.");
  const reqs = await db.select({ id: request.id, no: request.no, receivedOn: request.receivedOn }).from(request)
    .where(and(eq(request.customerId, d.customerId), eq(request.status, "da_tiep_nhan"), inArray(request.id, d.requestIds)));
  const money = await requestMoney(db, reqs.map((r) => r.id));
  const open = reqs.map((r) => ({ ...r, due: money.get(r.id)?.due ?? 0 })).filter((r) => r.due > 0).sort((a, b) => a.receivedOn.localeCompare(b.receivedOn) || (a.no ?? "").localeCompare(b.no ?? ""));
  const totalDue = open.reduce((t, r) => t + r.due, 0);
  if (!totalDue) throw new MoneyError("Các phiếu đã chọn không còn nợ.");
  if (d.amount > totalDue) throw new MoneyError(`Số tiền lớn hơn số còn nợ của các phiếu đã chọn (${totalDue.toLocaleString("vi-VN")} đ).`);
  const method = ["chuyen_khoan", "tien_mat", "khac"].includes(d.method ?? "") ? d.method! : "chuyen_khoan";
  let left = d.amount;
  const parts: { requestId: string; no: string | null; amount: number }[] = [];
  for (const r of open) {
    if (!left) break;
    const amt = Math.min(left, r.due);
    await db.insert(payment).values({ requestId: r.id, amount: amt, paidOn: d.paidOn, method, note: `Thu gộp ${open.length} phiếu${d.note?.trim() ? ` – ${d.note.trim()}` : ""}`, createdBy: userId });
    parts.push({ requestId: r.id, no: r.no, amount: amt });
    left -= amt;
  }
  return { parts, method, totalDue };
}
