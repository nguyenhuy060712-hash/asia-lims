/**
 * DANH SÁCH PHIẾU YÊU CẦU (M2 – Tài liệu 09 mục 10.1, 11.2, 16.3): lọc Đang làm · Chờ phát hành · Chờ trả · Còn nợ · Tạm dừng,
 * tìm theo số phiếu/khách/mã mẫu/số tem/mã đợt, PHÂN TRANG Ở MÁY CHỦ (mỗi trang 50 phiếu) – nhanh cả khi có hàng chục nghìn phiếu.
 */
import { and, count, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, customer, intakeBatch, request, sample } from "@/db/schema";

export const REQUEST_FILTERS = {
  dang_lam: "Đang làm",
  cho_phat_hanh: "Chờ phát hành",
  cho_tra: "Chờ trả",
  no: "Còn nợ",
  tam_dung: "Tạm dừng",
  nhap: "Nháp",
  huy: "Đã hủy",
} as const;
export type RequestFilter = keyof typeof REQUEST_FILTERS;
export const PAGE_SIZE = 50;

/** Điều kiện SQL cho từng bộ lọc (truy vấn con theo phiếu, dùng chỉ mục sample.request_id, assignment.sample_id) */
function filterSql(f: RequestFilter): SQL {
  const asgOf = (cond: SQL) => sql`exists (select 1 from ${assignment} a join ${sample} s on s.id = a.sample_id where s.request_id = ${request.id} and ${cond})`;
  switch (f) {
    case "dang_lam": return and(eq(request.status, "da_tiep_nhan"), asgOf(sql`a.status in ('cho_chuan_bi','dang_chuan_bi','den_han','da_nhap','cho_gui','da_gui') and a.pause is null`))!;
    case "cho_phat_hanh": return and(eq(request.status, "da_tiep_nhan"), asgOf(sql`a.status = 'da_soat_xet'`))!;
    case "tam_dung": return and(eq(request.status, "da_tiep_nhan"), asgOf(sql`a.pause is not null and a.status in ('cho_chuan_bi','dang_chuan_bi','den_han','cho_gui','da_gui')`))!;
    case "cho_tra": return and(eq(request.status, "da_tiep_nhan"), sql`exists (select 1 from report rp join ${sample} s on s.id = rp.sample_id where s.request_id = ${request.id} and rp.status = 'hieu_luc' and rp.sent_at is null)`)!;
    // Còn nợ: tổng tiền theo việc (gom một lượt) > tổng đã thu – không chạy truy vấn con cho từng phiếu
    case "no": return and(eq(request.status, "da_tiep_nhan"), sql`${request.id} in (
      select l.request_id from request_line l
      join (select s.request_id, a.parameter_id, count(distinct s.id) as n from ${sample} s join ${assignment} a on a.sample_id = s.id
            where s.status <> 'huy' and a.status <> 'huy' group by s.request_id, a.parameter_id) c on c.request_id = l.request_id and c.parameter_id = l.parameter_id
      left join (select request_id, sum(amount) as paid from payment group by request_id) p on p.request_id = l.request_id
      group by l.request_id, p.paid
      having sum(coalesce(l.applied_price, 0) * l.qty * c.n) > coalesce(p.paid, 0))`)!;
    case "nhap": return eq(request.status, "nhap");
    case "huy": return eq(request.status, "huy");
  }
}

export async function listRequests(db: Db, o: { q?: string; loc?: string; page?: number }) {
  const conds: SQL[] = [];
  if (o.loc && o.loc in REQUEST_FILTERS) conds.push(filterSql(o.loc as RequestFilter));
  const q = o.q?.trim().slice(0, 60);
  if (q) {
    const like = `%${q}%`;
    const custIds = (await db.select({ id: customer.id }).from(customer).where(or(ilike(customer.name, like), ilike(customer.code, like))).limit(500)).map((x) => x.id);
    const batchIds = /^dn/i.test(q) ? (await db.select({ id: intakeBatch.id }).from(intakeBatch).where(ilike(intakeBatch.code, like))).map((x) => x.id) : [];
    conds.push(or(
      ilike(request.no, like), ilike(request.customerRef, like), ilike(request.deliveryRecord, like),
      sql`exists (select 1 from ${sample} s where s.request_id = ${request.id} and (s.code ilike ${like} or s.name_raw ilike ${like} or s.seal_no ilike ${like}))`,
      ...(custIds.length ? [inArray(request.customerId, custIds)] : []), ...(batchIds.length ? [inArray(request.batchId, batchIds)] : []),
    )!);
  }
  const where = conds.length ? and(...conds) : undefined;
  const [{ n }] = await db.select({ n: count() }).from(request).where(where);
  const pages = Math.max(1, Math.ceil(n / PAGE_SIZE));
  const page = Math.min(Math.max(1, o.page ?? 1), pages);
  const rows = await db.query.request.findMany({
    where, orderBy: [desc(request.createdAt)], limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE,
    with: { customer: { columns: { name: true, code: true } }, samples: { columns: { id: true, status: true } }, batch: { columns: { id: true, code: true } } },
  });
  const sids = rows.flatMap((r) => r.samples.map((s) => s.id));
  const asg = sids.length ? await db.select({ sampleId: assignment.sampleId, status: assignment.status, pause: assignment.pause, attempt: assignment.attempt, reviewNote: assignment.reviewNote, dueOn: assignment.dueOn, expectedOn: assignment.expectedOn, priority: assignment.priority }).from(assignment).where(inArray(assignment.sampleId, sids)) : [];
  return { rows, asg, total: n, page, pages };
}
