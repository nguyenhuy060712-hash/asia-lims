/**
 * DANH SÁCH PHIẾU YÊU CẦU (M2 – Tài liệu 09 mục 10.1, 11.2, 16.3): lọc Đang làm · Chờ phát hành · Chờ trả · Còn nợ · Tạm dừng,
 * tìm theo số phiếu/khách/mã mẫu/số tem/mã đợt, PHÂN TRANG Ở MÁY CHỦ (mỗi trang 50 phiếu) – nhanh cả khi có hàng chục nghìn phiếu.
 */
import { and, count, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, customer, intakeBatch, report, request, sample } from "@/db/schema";
import { requestMoney } from "./money-core";
import { requestStep } from "./workbench-core";

export const REQUEST_FILTERS = {
  dang_lam: "Đang thử",
  cho_phat_hanh: "Chờ phát hành",
  cho_tra: "Chờ trả",
  no: "Còn nợ",
  tam_dung: "Tạm dừng",
  nhap: "Nháp / báo giá",
  gia_cho_duyet: "Giá chờ duyệt",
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
    // Giá lệch quá giới hạn chờ Giám đốc duyệt (Tài liệu 12 mục 2.3) – bấm từ Việc của tôi / chuông ra đúng phiếu
    case "gia_cho_duyet": return and(eq(request.status, "nhap"), sql`exists (select 1 from request_line l where l.request_id = ${request.id} and l.price_pending)`)!;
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
  // Bước của phiếu theo Tài liệu 12 (Nháp / báo giá → Đang thử → Chờ trả → Đã trả → Hoàn tất): cần số phiếu KQ chưa trả + tiền còn nợ
  // Chỉ phiếu đã phát hành hết mới cần biết phiếu KQ chưa trả + tiền (phiếu còn chỉ tiêu chưa phát hành luôn là "Đang thử") – giữ danh sách nhanh
  const live = (a: { status: string }) => a.status !== "huy" && a.status !== "thu_lai";
  const done = rows.filter((r) => r.status === "da_tiep_nhan" && asg.some((a) => r.samples.some((s) => s.id === a.sampleId) && live(a)) && asg.every((a) => !r.samples.some((s) => s.id === a.sampleId) || !live(a) || a.status === "da_phat_hanh"));
  const doneSids = done.flatMap((r) => r.samples.map((s) => s.id));
  const unsentRows = doneSids.length ? await db.select({ sampleId: report.sampleId }).from(report).where(and(inArray(report.sampleId, doneSids), eq(report.status, "hieu_luc"), sql`${report.sentAt} is null`)) : [];
  const money = await requestMoney(db, done.map((r) => r.id));
  const steps = new Map(rows.map((r) => {
    const mine = new Set(r.samples.map((s) => s.id));
    return [r.id, requestStep({ status: r.status, tasks: asg.filter((a) => mine.has(a.sampleId)).map((a) => ({ ...a, outsourced: false, started: true })), unsentReports: unsentRows.filter((x) => mine.has(x.sampleId)).length, moneyDue: money.get(r.id)?.due ?? null })];
  }));
  return { rows, asg, steps, total: n, page, pages };
}
