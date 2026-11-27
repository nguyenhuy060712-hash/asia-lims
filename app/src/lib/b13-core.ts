import { and, eq, gte, inArray, isNull, or } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, materialGroup, request, sample, sampleTransfer, staffCertificate, subcontract, subcontractor, testParameter } from "@/db/schema";
import { LabError, groupSetup, refreshSampleStatus, type StoredResult } from "./lab-core";

/* ===================== XEM XÉT NĂNG LỰC KHI NHẬN (ISO/IEC 17025 mục 7.1) ===================== */
export type CapIssue = { level: "canh_bao" | "thong_tin"; text: string };

/**
 * Trước khi nhận: chỉ tiêu đã tự công bố năng lực chưa (NĐ 14/2026), có biểu mẫu tính chưa,
 * còn thử nghiệm viên có chứng chỉ còn hạn cho nhóm vật liệu không. Có vấn đề → người nhận phải ghi xem xét.
 */
export async function capabilityReview(db: Db, requestId: string, today: string): Promise<CapIssue[]> {
  const r = await db.query.request.findFirst({ where: eq(request.id, requestId), with: { lines: { with: { parameter: true } } } });
  if (!r) return [];
  const out: CapIssue[] = [];
  const setup = await groupSetup(db, r.groupNo);
  for (const l of r.lines) {
    if (!l.outsourced && !l.parameter.selfDeclared) out.push({ level: "canh_bao", text: `${l.parameter.name}: chưa có trong danh mục tự công bố năng lực (NĐ 14/2026) – cân nhắc thuê ngoài hoặc báo khách` });
    if (!l.outsourced && !setup.forms.has(l.parameter.code)) out.push({ level: "thong_tin", text: `${l.parameter.name}: chưa có biểu mẫu tính – kết quả nhập trực tiếp, soát xét kỹ` });
    if (l.outsourced && !l.parameter.subcontractorId) out.push({ level: "thong_tin", text: `${l.parameter.name}: thuê ngoài – chọn nhà thầu phụ khi gửi mẫu` });
  }
  const grp = await db.query.materialGroup.findFirst({ where: eq(materialGroup.no, r.groupNo) });
  if (grp && r.lines.some((l) => !l.outsourced)) {
    const certs = await db.select().from(staffCertificate).where(or(isNull(staffCertificate.expiresOn), gte(staffCertificate.expiresOn, today)));
    const key = grp.name.toLocaleLowerCase("vi");
    const ok = certs.some((c) => { const f = c.field.toLocaleLowerCase("vi"); return f.includes(key) || key.includes(f); });
    if (!ok) out.push({ level: "canh_bao", text: `Chưa có thử nghiệm viên nào có chứng chỉ còn hạn cho lĩnh vực “${grp.name}” (Quản trị › Người dùng › chứng chỉ)` });
  }
  return out;
}

/* ===================== THẦU PHỤ (S24) ===================== */
export async function sendToSubcontractor(db: Db, assignmentIds: string[], subcontractorId: string, sentOn: string, userId: string) {
  const sub = await db.query.subcontractor.findFirst({ where: eq(subcontractor.id, subcontractorId) });
  if (!sub || !sub.active) throw new LabError("Chọn nhà thầu phụ đang hoạt động.");
  const list = await db.select().from(assignment).where(inArray(assignment.id, assignmentIds));
  if (!list.length || list.some((a) => !a.outsourced || a.status !== "cho_gui")) throw new LabError("Chỉ gửi được chỉ tiêu thuê ngoài đang chờ gửi.");
  await db.insert(subcontract).values(list.map((a) => ({ assignmentId: a.id, subcontractorId, sentOn, sentBy: userId })));
  await db.update(assignment).set({ status: "da_gui" }).where(inArray(assignment.id, assignmentIds));
  for (const s of new Set(list.map((a) => a.sampleId))) await refreshSampleStatus(db, s);
  return sub.name;
}

/** Nhận kết quả thầu phụ: lưu kết quả + số phiếu gốc + tệp phiếu gốc; chuyển "Đã nhập" để soát xét */
export async function receiveFromSubcontractor(db: Db, assignmentId: string, d: { result: string; unit: string; reportNo: string; receivedOn: string; filePath?: string; fileSha256?: string }, userId: string) {
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, assignmentId) });
  if (!a || a.status !== "da_gui") throw new LabError("Chỉ tiêu này chưa được gửi thầu phụ.");
  if (!d.result.trim()) throw new LabError("Nhập kết quả theo phiếu của thầu phụ.");
  if (!d.reportNo.trim()) throw new LabError("Nhập số phiếu kết quả của thầu phụ.");
  const sc = (await db.select().from(subcontract).where(and(eq(subcontract.assignmentId, assignmentId), isNull(subcontract.receivedOn))))[0];
  if (!sc) throw new LabError("Không tìm thấy lần gửi.");
  const sub = await db.query.subcontractor.findFirst({ where: eq(subcontractor.id, sc.subcontractorId) });
  await db.update(subcontract).set({ receivedOn: d.receivedOn, reportNo: d.reportNo.trim(), resultText: d.result.trim(), filePath: d.filePath ?? null, fileSha256: d.fileSha256 ?? null, receivedBy: userId }).where(eq(subcontract.id, sc.id));
  const stored: StoredResult = {
    complete: true, retest: false, rowLabels: [], rows: {}, rejected: [], pass: null, errors: [], checks: [],
    results: [{ key: "kq", label: "Kết quả", unit: d.unit, full: d.result.trim(), published: d.result.trim(), step: 0 }],
    flags: [{ level: "thong_tin", code: "THAU_PHU", message: `Do ${sub?.name ?? "nhà thầu phụ"} thực hiện – phiếu gốc số ${d.reportNo.trim()}${d.filePath ? " (đã lưu tệp)" : " (chưa đính tệp phiếu gốc)"}` }],
    direct: true,
  };
  // T5: người NHẬN kết quả thầu phụ không phải người thử (ghi ở subcontract.receivedBy) → vẫn được kiểm việc này
  await db.update(assignment).set({ status: "da_nhap", result: stored, enteredBy: null, enteredAt: new Date() }).where(eq(assignment.id, assignmentId));
  await refreshSampleStatus(db, a.sampleId);
}

export async function subcontractQueue(db: Db) {
  return db
    .select({ a: assignment, code: sample.code, sampleId: sample.id, pname: testParameter.name, unit: testParameter.unit, defaultSub: testParameter.subcontractorId, reqNo: request.no, dueOn: request.dueOn })
    .from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(request, eq(request.id, sample.requestId)).innerJoin(testParameter, eq(testParameter.id, assignment.parameterId))
    .where(and(eq(assignment.outsourced, true), inArray(assignment.status, ["cho_gui", "da_gui"])));
}

/* ===================== GIAO NHẬN MẪU ===================== */
export async function recordTransfer(db: Db, sampleId: string, d: { from: string; to: string; location: string | null; note: string | null }, userId: string) {
  if (!d.from.trim() || !d.to.trim()) throw new LabError("Ghi người giao và người nhận.");
  const s = await db.query.sample.findFirst({ where: eq(sample.id, sampleId) });
  if (!s) throw new LabError("Không tìm thấy mẫu.");
  await db.insert(sampleTransfer).values({ sampleId, fromWho: d.from.trim().slice(0, 120), toWho: d.to.trim().slice(0, 120), location: d.location?.slice(0, 200) ?? null, note: d.note?.slice(0, 500) ?? null, recordedBy: userId });
}
