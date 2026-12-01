import { and, count, desc, eq, ilike, inArray, or, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { Db } from "@/db/create";
import { assignment, customer, request, sample, testParameter, user } from "@/db/schema";
import type { StoredResult } from "./lab-core";

/** Trạng thái việc đã có kết quả (④ có kết quả · ⑤ đã kiểm · ⑥ đã phát hành) */
export const RESULT_STATUS = { da_nhap: "Chờ kiểm", da_soat_xet: "Đã kiểm", da_phat_hanh: "Đã phát hành" } as const;
export type ResultFilter = { q?: string; tt?: string; kq?: string; page?: number };
export const RESULT_PAGE_SIZE = 50;

/**
 * Bước 2 – thẻ "Kết quả": mọi kết quả đã nhập, mới nhất lên đầu (xem nhanh không phải mở từng phiếu).
 * Tìm theo mã mẫu, số phiếu, khách hàng, tên chỉ tiêu; lọc theo bước (chờ kiểm / đã kiểm / đã phát hành) và đạt/không.
 * Chỉ đọc – sửa số liệu vẫn qua khung việc (có lý do, ghi nhật ký).
 */
export async function listResults(db: Db, f: ResultFilter) {
  const statuses = f.tt && f.tt in RESULT_STATUS ? [f.tt] : Object.keys(RESULT_STATUS);
  const conds: SQL[] = [inArray(assignment.status, statuses)];
  for (const w of (f.q ?? "").trim().split(/\s+/).filter(Boolean).slice(0, 6)) {
    const like = `%${w}%`;
    conds.push(or(ilike(sample.code, like), ilike(sample.nameRaw, like), ilike(request.no, like), ilike(customer.name, like), ilike(testParameter.name, like))!);
  }
  const entered = alias(user, "entered");
  const base = () => db.select({ a: assignment, code: sample.code, sampleName: sample.nameRaw, reqId: request.id, reqNo: request.no, cust: customer.name, param: testParameter.name, by: entered.name })
    .from(assignment)
    .innerJoin(sample, eq(sample.id, assignment.sampleId))
    .innerJoin(request, eq(request.id, sample.requestId))
    .innerJoin(customer, eq(customer.id, request.customerId))
    .innerJoin(testParameter, eq(testParameter.id, assignment.parameterId))
    .leftJoin(entered, eq(entered.id, assignment.enteredBy))
    .where(and(...conds))
    .orderBy(desc(assignment.enteredAt), desc(sample.code));
  const map = (r: Awaited<ReturnType<typeof base>>[number]) => {
    const res = r.a.result as StoredResult | null;
    return {
      id: r.a.id, status: r.a.status, code: r.code, sampleName: r.sampleName, reqId: r.reqId, reqNo: r.reqNo, cust: r.cust, param: r.param, by: r.by, at: r.a.enteredAt,
      values: (res?.results ?? []).map((y) => ({ label: y.label, value: y.published, unit: y.unit ?? "" })),
      pass: res?.pass ?? null,
      warn: (res?.flags ?? []).some((x) => x.level !== "thong_tin"),
    };
  };
  // Lọc đạt/không nằm trong ô JSON → lọc sau khi đọc (số việc có kết quả của một phòng thí nghiệm không lớn)
  if (f.kq === "dat" || f.kq === "khong_dat") {
    const want = f.kq === "dat";
    const all = (await base()).map(map).filter((x) => x.pass === want);
    const pages = Math.max(1, Math.ceil(all.length / RESULT_PAGE_SIZE));
    const page = Math.min(Math.max(1, f.page ?? 1), pages);
    return { rows: all.slice((page - 1) * RESULT_PAGE_SIZE, page * RESULT_PAGE_SIZE), total: all.length, page, pages };
  }
  const [{ n }] = await db.select({ n: count() }).from(assignment)
    .innerJoin(sample, eq(sample.id, assignment.sampleId))
    .innerJoin(request, eq(request.id, sample.requestId))
    .innerJoin(customer, eq(customer.id, request.customerId))
    .innerJoin(testParameter, eq(testParameter.id, assignment.parameterId))
    .where(and(...conds));
  const pages = Math.max(1, Math.ceil(n / RESULT_PAGE_SIZE));
  const page = Math.min(Math.max(1, f.page ?? 1), pages);
  const rows = (await base().limit(RESULT_PAGE_SIZE).offset((page - 1) * RESULT_PAGE_SIZE)).map(map);
  return { rows, total: n, page, pages };
}
