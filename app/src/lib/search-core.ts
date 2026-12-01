import { and, desc, eq, gte, ilike, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, contact, customer, intakeBatch, report, request, sample, testParameter } from "@/db/schema";
import type { StoredResult } from "./lab-core";

export type SearchFilter = { q?: string; from?: string; to?: string; nhom?: string; tt?: string; kq?: string };
/** Lọc theo 3 bước của mẫu (Tài liệu 12 mục 2.2) – mỗi bước gồm các trạng thái lưu trong dữ liệu */
export const SAMPLE_STEP_FILTER: Record<string, { label: string; statuses: string[] }> = {
  dang_thu: { label: "Đang thử", statuses: ["da_tiep_nhan", "dang_thuc_hien", "cho_soat_xet", "tam_dung", "phat_hanh_mot_phan"] },
  cho_duyet: { label: "Chờ duyệt", statuses: ["cho_duyet"] },
  da_phat_hanh: { label: "Đã phát hành", statuses: ["da_phat_hanh", "da_tra"] },
  huy: { label: "Đã hủy", statuses: ["huy"] },
};
const isDate = (v?: string) => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** S12 – Tra cứu mẫu: theo mã mẫu/số phiếu/khách/tên mẫu/số tem/số phiếu KQ, khoảng ngày nhận, nhóm, trạng thái, đạt/không */
export async function searchSamples(db: Db, f: SearchFilter, limit = 300) {
  const conds: SQL[] = [];
  if (isDate(f.from)) conds.push(gte(request.receivedOn, f.from!));
  if (isDate(f.to)) conds.push(lte(request.receivedOn, f.to!));
  if (f.nhom && /^\d+$/.test(f.nhom)) conds.push(eq(request.groupNo, Number(f.nhom)));
  if (f.tt) conds.push(f.tt in SAMPLE_STEP_FILTER ? inArray(sample.status, SAMPLE_STEP_FILTER[f.tt].statuses) : eq(sample.status, f.tt));
  // S21 – khách gọi hỏi tiến độ: tìm theo số điện thoại của khách / người liên hệ (gõ liền, có dấu cách hay dấu chấm đều được)
  const q0 = (f.q ?? "").trim();
  const digits = q0.replace(/[\s.\-()+]/g, "");
  if (/^\d{6,12}$/.test(digits)) {
    const like = `%${digits}%`;
    const digitsOf = (col: SQL | typeof customer.phone | typeof contact.phone) => sql`regexp_replace(coalesce(${col}, ''), '[^0-9]', '', 'g')`;
    const custIds = new Set([
      ...(await db.select({ id: customer.id }).from(customer).where(sql`${digitsOf(customer.phone)} like ${like}`)).map((x) => x.id),
      ...(await db.select({ id: contact.customerId }).from(contact).where(sql`${digitsOf(contact.phone)} like ${like}`)).map((x) => x.id),
    ]);
    if (custIds.size) { conds.push(inArray(request.customerId, [...custIds])); f = { ...f, q: "" }; }
  }
  for (const w of (f.q ?? "").trim().split(/\s+/).filter(Boolean).slice(0, 6)) {
    const like = `%${w}%`;
    const rIds = (await db.select({ s: report.sampleId }).from(report).where(ilike(report.no, like))).map((x) => x.s);
    const bIds = /^dn/i.test(w) ? (await db.select({ id: intakeBatch.id }).from(intakeBatch).where(ilike(intakeBatch.code, like))).map((x) => x.id) : [];
    conds.push(or(...(bIds.length ? [inArray(request.batchId, bIds)] : []), ilike(sample.code, like), ilike(sample.nameRaw, like), ilike(sample.sealNo, like), ilike(sample.origin, like), ilike(request.no, like), ilike(request.customerRef, like), ilike(customer.name, like), ilike(customer.code, like), ...(rIds.length ? [inArray(sample.id, rIds)] : []))!);
  }
  const rows = await db
    .select({ s: sample, reqNo: request.no, reqId: request.id, receivedOn: request.receivedOn, dueOn: request.dueOn, groupNo: request.groupNo, cust: customer.name })
    .from(sample).innerJoin(request, eq(request.id, sample.requestId)).innerJoin(customer, eq(customer.id, request.customerId))
    .where(and(...conds, inArray(request.status, ["da_tiep_nhan", "huy"])))
    .orderBy(desc(request.receivedOn), desc(sample.code)).limit(limit);
  const ids = rows.map((r) => r.s.id);
  const asg = ids.length ? await db.select({ a: assignment, name: testParameter.name }).from(assignment).innerJoin(testParameter, eq(testParameter.id, assignment.parameterId)).where(inArray(assignment.sampleId, ids)) : [];
  const reps = ids.length ? await db.select().from(report).where(and(inArray(report.sampleId, ids), eq(report.status, "hieu_luc"))) : [];
  const out = rows.map((r) => {
    const items = asg.filter((x) => x.a.sampleId === r.s.id && x.a.status !== "huy" && x.a.status !== "thu_lai");
    const results = items.flatMap((x) => ((x.a.result as StoredResult | null)?.results ?? []).map((y) => ({ test: x.name, label: y.label, value: y.published, unit: y.unit ?? "" })));
    const passes = items.map((x) => (x.a.result as StoredResult | null)?.pass).filter((p) => p !== null && p !== undefined);
    const pass = passes.length ? passes.every(Boolean) : null;
    return { ...r, results, pass, report: reps.find((x) => x.sampleId === r.s.id) ?? null };
  });
  return f.kq === "dat" ? out.filter((x) => x.pass === true) : f.kq === "khong_dat" ? out.filter((x) => x.pass === false) : out;
}

/**
 * Ctrl+K nhảy thẳng (Tài liệu 09 mục 10.2): gõ ĐÚNG một mã → mở luôn hồ sơ, không qua danh sách.
 * Mã đợt DN26-0001 → đợt nhận · mã mẫu / số tem niêm phong / số phiếu kết quả → trang mẫu · số phiếu yêu cầu → bàn làm việc phiếu.
 */
export async function quickJump(db: Db, q: string): Promise<string | null> {
  const k = q.trim();
  if (!k || k.length > 60 || /\s/.test(k)) return null;
  if (/^DN\d{2}-\d{3,}$/i.test(k)) {
    const [b] = await db.select({ id: intakeBatch.id }).from(intakeBatch).where(eq(intakeBatch.code, k.toUpperCase())).limit(1);
    return b ? `/tiep-nhan/dot/${b.id}` : null;
  }
  const s1 = await db.select({ id: sample.id }).from(sample).where(or(eq(sample.code, k.toUpperCase()), eq(sample.sealNo, k))).limit(2);
  if (s1.length === 1) return `/mau/${s1[0].id}`;
  const [r] = await db.select({ s: report.sampleId }).from(report).where(eq(report.no, k.toUpperCase())).limit(1);
  if (r) return `/mau/${r.s}`;
  const rq = await db.select({ id: request.id }).from(request).where(or(eq(request.no, k), ilike(request.no, `${k}.%`))).limit(2);
  if (rq.length === 1) return `/tiep-nhan/${rq[0].id}`;
  return null;
}
