/**
 * ĐỢT NHẬN (Tài liệu 09 mục 6.12, M11 – gỡ T9): một lần khai cho cùng khách/công trình nhiều nhóm vật liệu
 * → nhiều phiếu yêu cầu (mỗi nhóm một phiếu, đúng mẫu in của nhóm), gắn MỘT mã đợt.
 * Theo mã đợt: tiến độ chung, nhận mẫu tất cả, thu tiền gộp (chia vào từng phiếu), trả kết quả gộp (một lần ghi nhận, một gói PDF).
 */
import { and, asc, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, contact, customer, intakeBatch, payment, report, request, sample } from "@/db/schema";
import { LabError, confirmRequest, formatNumber, nextNumber, todayVN } from "./lab-core";
import { requestMoney } from "./money-core";

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** Tạo đợt + một phiếu nháp cho mỗi nhóm vật liệu (tự điền cài đặt của khách như khi tạo phiếu lẻ) */
export type IntakeExtras = { customerRef?: string | null; deliveryRecord?: string | null; certNo?: string | null; contractNo?: string | null; urgent?: boolean };
export async function createIntakeBatch(db: Db, d: { customerId: string; project?: string | null; groupNos: number[]; receivedOn?: string; channel?: string; purpose?: string | null; note?: string | null } & IntakeExtras, userId: string) {
  const cust = await db.query.customer.findFirst({ where: eq(customer.id, d.customerId) });
  if (!cust || !cust.active) throw new LabError("Chọn khách hàng.");
  const groups = d.groupNos.filter((n) => Number.isInteger(n) && n > 0);
  if (groups.length < 1) throw new LabError("Thêm ít nhất một nhóm vật liệu.");
  if (groups.length > 20) throw new LabError("Tối đa 20 nhóm mỗi đợt.");
  const receivedOn = d.receivedOn || todayVN();
  if (!isDate(receivedOn)) throw new LabError("Ngày nhận không hợp lệ.");
  const year = Number(receivedOn.slice(0, 4));
  const code = formatNumber("dot_nhan", await nextNumber(db, "dot_nhan", year), year);
  const [b] = await db.insert(intakeBatch).values({ code, customerId: cust.id, project: d.project?.trim() || null, note: d.note?.trim() || null, createdBy: userId }).returning();
  const ct = await db.query.contact.findFirst({ where: and(eq(contact.customerId, cust.id), eq(contact.isDefault, true)) });
  const ids: string[] = [];
  for (const groupNo of groups) {
    const [r] = await db.insert(request).values({
      customerId: cust.id, contactId: ct?.id ?? null, groupNo, receivedOn, channel: d.channel || "truc_tiep",
      purpose: d.purpose?.trim() || cust.defaultPurpose, printConclusion: cust.printConclusion, decisionRule: cust.decisionRule, printNote: cust.defaultPrintNote,
      note: d.project?.trim() ? `Công trình: ${d.project.trim()}` : null, createdBy: userId, batchId: b.id, ...extrasOf(d),
    }).returning({ id: request.id });
    ids.push(r.id);
  }
  return { batch: b, requestIds: ids };
}

const t = (v?: string | null) => v?.trim() || null;
const extrasOf = (d: IntakeExtras) => ({ customerRef: t(d.customerRef), deliveryRecord: t(d.deliveryRecord), certNo: t(d.certNo), contractNo: t(d.contractNo), priority: d.urgent ? "gap" : "thuong" });

/**
 * MỘT MÀN HÌNH NHẬN MẪU (Tài liệu 12 mục 2.3): một phiếu = một nhóm vật liệu. Khách ghi một tờ nhiều nhóm → tick nhiều nhóm,
 * phần mềm tự tách mỗi nhóm một phiếu (số phiếu riêng), gắn chung một mã lần nhận (đợt) và cùng số phiếu giấy của khách.
 * Một nhóm → một phiếu lẻ (không tạo đợt).
 */
export async function createIntake(db: Db, d: { customerId: string; groupNos: number[]; receivedOn?: string; purpose?: string | null; project?: string | null } & IntakeExtras, userId: string) {
  const groups = [...new Set(d.groupNos.filter((n) => Number.isInteger(n) && n > 0))];
  if (!groups.length) throw new LabError("Chọn nhóm vật liệu khách gửi (tick một hoặc nhiều nhóm).");
  if (groups.length > 1) {
    const r = await createIntakeBatch(db, { ...d, groupNos: groups, channel: "truc_tiep" }, userId);
    return { kind: "dot" as const, id: r.batch.id, code: r.batch.code, requestIds: r.requestIds };
  }
  const cust = await db.query.customer.findFirst({ where: eq(customer.id, d.customerId) });
  if (!cust || !cust.active) throw new LabError("Chọn khách hàng.");
  const receivedOn = d.receivedOn || todayVN();
  if (!isDate(receivedOn)) throw new LabError("Ngày nhận không hợp lệ.");
  const ct = await db.query.contact.findFirst({ where: and(eq(contact.customerId, cust.id), eq(contact.isDefault, true)) });
  const [r] = await db.insert(request).values({
    customerId: cust.id, contactId: ct?.id ?? null, groupNo: groups[0], receivedOn, channel: "truc_tiep",
    purpose: t(d.purpose) ?? cust.defaultPurpose, printConclusion: cust.printConclusion, decisionRule: cust.decisionRule, printNote: cust.defaultPrintNote,
    note: d.project?.trim() ? `Công trình: ${d.project.trim()}` : null, createdBy: userId, ...extrasOf(d),
  }).returning({ id: request.id });
  return { kind: "phieu" as const, id: r.id, code: null, requestIds: [r.id] };
}

/** Thêm một nhóm vật liệu vào đợt (phiếu nháp mới) */
export async function addGroupToBatch(db: Db, batchId: string, groupNo: number, userId: string) {
  const b = await db.query.intakeBatch.findFirst({ where: eq(intakeBatch.id, batchId) });
  if (!b) throw new LabError("Không tìm thấy đợt nhận.");
  const first = await db.query.request.findFirst({ where: eq(request.batchId, batchId) });
  const cust = await db.query.customer.findFirst({ where: eq(customer.id, b.customerId) });
  const [r] = await db.insert(request).values({
    customerId: b.customerId, contactId: first?.contactId ?? null, groupNo, receivedOn: first?.receivedOn ?? todayVN(), channel: first?.channel ?? "truc_tiep",
    purpose: first?.purpose ?? cust?.defaultPurpose ?? null, printConclusion: cust?.printConclusion ?? false, decisionRule: cust?.decisionRule ?? "gia_tri_cong_bo", printNote: cust?.defaultPrintNote ?? null,
    note: first?.note ?? null, createdBy: userId, batchId,
  }).returning({ id: request.id });
  return r.id;
}

/**
 * Nhận mẫu tất cả: xác nhận từng phiếu nháp của đợt. Phiếu lỗi (chưa khai mẫu, thiếu thuộc tính…) KHÔNG làm hỏng phiếu khác;
 * trả về danh sách phiếu đã nhận và lý do phiếu chưa nhận được.
 */
export async function confirmBatch(db: Db, batchId: string, userId: string, opts: { allowShort?: boolean; precheck?: (r: typeof request.$inferSelect) => Promise<string | null> } = {}) {
  const reqs = await db.select().from(request).where(and(eq(request.batchId, batchId), eq(request.status, "nhap"))).orderBy(asc(request.createdAt));
  if (!reqs.length) throw new LabError("Không còn phiếu nháp nào trong đợt để nhận.");
  const ok: { id: string; no: string; warnings: string[] }[] = [];
  const errors: { id: string; groupNo: number; message: string }[] = [];
  for (const r of reqs) {
    try {
      const stop = opts.precheck ? await opts.precheck(r) : null;
      if (stop) throw new LabError(stop);
      const out = await confirmRequest(db, r.id, userId, { allowShort: opts.allowShort });
      ok.push({ id: r.id, no: out.no, warnings: out.warnings.map((w) => w.text) });
    } catch (e) {
      if (!(e instanceof LabError)) throw e;
      errors.push({ id: r.id, groupNo: r.groupNo, message: e.message });
    }
  }
  return { ok, errors };
}

/** Tiến độ chung của đợt: các phiếu, số mẫu, số việc theo bước, tiền, phiếu kết quả chưa trả */
export async function batchOverview(db: Db, batchId: string) {
  const b = await db.query.intakeBatch.findFirst({ where: eq(intakeBatch.id, batchId), with: { customer: true } });
  if (!b) return null;
  const reqs = await db.select().from(request).where(eq(request.batchId, batchId)).orderBy(asc(request.createdAt));
  const rids = reqs.map((r) => r.id);
  const samples = rids.length ? await db.select({ id: sample.id, requestId: sample.requestId, code: sample.code, status: sample.status }).from(sample).where(inArray(sample.requestId, rids)) : [];
  const sids = samples.map((s) => s.id);
  const tasks = sids.length ? await db.select({ id: assignment.id, sampleId: assignment.sampleId, status: assignment.status, pause: assignment.pause, attempt: assignment.attempt, reviewNote: assignment.reviewNote, dueOn: assignment.dueOn, expectedOn: assignment.expectedOn, priority: assignment.priority }).from(assignment).where(inArray(assignment.sampleId, sids)) : [];
  const reps = sids.length ? await db.select({ id: report.id, no: report.no, sampleId: report.sampleId, status: report.status, sentAt: report.sentAt, pdfPath: report.pdfPath }).from(report).where(inArray(report.sampleId, sids)).orderBy(asc(report.issuedAt)) : [];
  const money = await requestMoney(db, rids);
  const rows = reqs.map((r) => {
    const ss = samples.filter((s) => s.requestId === r.id);
    return { r, samples: ss, tasks: tasks.filter((t) => ss.some((s) => s.id === t.sampleId)), money: money.get(r.id)!, unsent: reps.filter((x) => x.status === "hieu_luc" && !x.sentAt && ss.some((s) => s.id === x.sampleId)) };
  });
  const due = rows.reduce((t, x) => t + Math.max(0, x.money?.due ?? 0), 0);
  return { b, rows, tasks, reps, due, unsent: rows.flatMap((x) => x.unsent) };
}

/**
 * Thu tiền gộp: một khoản khách trả cho cả đợt → chia vào các phiếu còn nợ (phiếu nhận trước trả trước).
 * Không thu quá số còn nợ của đợt (tránh tiền treo); mỗi phần ghi một phiếu thu có ghi chú mã đợt.
 */
export async function batchPayment(db: Db, batchId: string, d: { amount: number; paidOn?: string; method?: string; note?: string | null }, userId: string) {
  const ov = await batchOverview(db, batchId);
  if (!ov) throw new LabError("Không tìm thấy đợt nhận.");
  if (!Number.isInteger(d.amount) || d.amount <= 0) throw new LabError("Số tiền không hợp lệ (ví dụ 3.200.000).");
  const paidOn = d.paidOn || todayVN();
  if (!isDate(paidOn)) throw new LabError("Ngày thu không hợp lệ.");
  const open = ov.rows.filter((x) => x.r.status === "da_tiep_nhan" && (x.money?.due ?? 0) > 0);
  const totalDue = open.reduce((t, x) => t + x.money.due, 0);
  if (!totalDue) throw new LabError("Đợt này không còn khoản nào phải thu.");
  if (d.amount > totalDue) throw new LabError(`Số tiền lớn hơn số còn phải thu của đợt (${totalDue.toLocaleString("vi-VN")} đ).`);
  const method = ["chuyen_khoan", "tien_mat", "khac"].includes(d.method ?? "") ? d.method! : "chuyen_khoan";
  let left = d.amount;
  const parts: { requestId: string; no: string | null; amount: number }[] = [];
  for (const x of open) {
    if (!left) break;
    const amt = Math.min(left, x.money.due);
    await db.insert(payment).values({ requestId: x.r.id, amount: amt, paidOn, method, note: `Thu gộp đợt ${ov.b.code}${d.note?.trim() ? ` – ${d.note.trim()}` : ""}`, createdBy: userId });
    parts.push({ requestId: x.r.id, no: x.r.no, amount: amt });
    left -= amt;
  }
  return { code: ov.b.code, parts, paidOn, method };
}

/** Tìm đợt theo mã (Ctrl+K) */
export async function findBatchByCode(db: Db, q: string) {
  return db.select({ id: intakeBatch.id, code: intakeBatch.code }).from(intakeBatch).where(eq(intakeBatch.code, q.trim().toUpperCase())).limit(1);
}
