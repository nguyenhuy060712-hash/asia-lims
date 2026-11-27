/**
 * THAY ĐỔI SAU TIẾP NHẬN (A5): thêm/hủy chỉ tiêu, hủy mẫu, thêm mẫu bổ sung – luôn có lý do, không xóa cứng.
 * Mẫu đã phát hành phiếu → không đổi ở đây (dùng "Phát hành bản thay thế").
 */
import { and, eq, inArray, ne } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, materialGroup, request, requestLine, sample, testParameter } from "@/db/schema";
import { priceOn } from "./catalog-core";
import { LabError, createAssignment, groupSetup, issueSample, refreshRequestDue, refreshSampleStatus } from "./lab-core";

const LOCKED = ["da_phat_hanh", "da_tra", "huy"];
/** Thêm việc: mẫu đã phát hành (một phần hoặc đủ) vẫn thêm được – phần mới ra phiếu bổ sung -B */
const NO_ADD = ["huy", "nhap"];
const needReason = (r: string) => {
  if (r.trim().length < 5) throw new LabError("Ghi lý do (ít nhất 5 ký tự) – lý do được lưu vào nhật ký.");
  return r.trim();
};
/** Trạng thái mẫu tính lại từ các việc */
async function reopenIfWaiting(db: Db, sampleIds: string[]) {
  for (const id of sampleIds) await refreshSampleStatus(db, id);
}

/** Hủy chỉ tiêu của mẫu (ví dụ khách rút yêu cầu, mẫu không đủ cho chỉ tiêu đó) */
export async function cancelAssignments(db: Db, ids: string[], reason: string) {
  const why = needReason(reason);
  if (!ids.length) throw new LabError("Chọn chỉ tiêu cần hủy.");
  const list = await db.query.assignment.findMany({ where: inArray(assignment.id, ids), with: { sample: true } });
  for (const a of list) {
    if (a.status === "huy") throw new LabError("Có chỉ tiêu đã hủy rồi.");
    if (a.status === "da_phat_hanh" || a.sample.status === "huy") throw new LabError(`${a.sample.code}: chỉ tiêu đã phát hành hoặc mẫu đã hủy – dùng “Phát hành bản thay thế”.`);
  }
  await db.update(assignment).set({ status: "huy", cancelReason: why, sessionId: null }).where(inArray(assignment.id, ids));
  const samples = [...new Set(list.map((a) => a.sampleId))];
  await reopenIfWaiting(db, samples);
  return { samples, list };
}

/** Hủy cả mẫu (không xóa – vẫn giữ mã, lý do, lịch sử) */
export async function cancelSample(db: Db, sampleId: string, reason: string) {
  const why = needReason(reason);
  const s = await db.query.sample.findFirst({ where: eq(sample.id, sampleId) });
  if (!s) throw new LabError("Không tìm thấy mẫu.");
  if (s.status === "nhap") throw new LabError("Mẫu còn ở phiếu nháp – bỏ trực tiếp ở phiếu.");
  if (LOCKED.includes(s.status) || s.status === "phat_hanh_mot_phan") throw new LabError("Mẫu đã phát hành (một phần hoặc đủ) hoặc đã hủy – không hủy cả mẫu được; hủy từng chỉ tiêu chưa phát hành.");
  await db.update(assignment).set({ status: "huy", cancelReason: `Hủy mẫu: ${why}`, sessionId: null }).where(and(eq(assignment.sampleId, sampleId), ne(assignment.status, "huy")));
  await db.update(sample).set({ status: "huy", cancelReason: why }).where(eq(sample.id, sampleId));
  return s;
}

/** Thêm chỉ tiêu sau tiếp nhận cho các mẫu chọn (mặc định: mọi mẫu còn hiệu lực của phiếu) */
export async function addParameter(db: Db, requestId: string, parameterId: string, sampleIds: string[] | null, note: string) {
  const why = needReason(note);
  const r = await db.query.request.findFirst({ where: eq(request.id, requestId) });
  if (!r || r.status !== "da_tiep_nhan") throw new LabError("Chỉ thêm chỉ tiêu cho phiếu đã tiếp nhận.");
  const p = await db.query.testParameter.findFirst({ where: eq(testParameter.id, parameterId), with: { prices: true } });
  if (!p) throw new LabError("Không tìm thấy chỉ tiêu.");
  const g = await db.query.materialGroup.findFirst({ where: eq(materialGroup.id, p.groupId) });
  if (g?.no !== r.groupNo) throw new LabError("Chỉ tiêu không thuộc nhóm vật liệu của phiếu.");
  const samples = (await db.select().from(sample).where(eq(sample.requestId, requestId))).filter((s) => !NO_ADD.includes(s.status) && (!sampleIds || sampleIds.includes(s.id)));
  if (!samples.length) throw new LabError("Không còn mẫu nào thêm được (mẫu đã phát hành hoặc đã hủy).");
  let line = await db.query.requestLine.findFirst({ where: and(eq(requestLine.requestId, requestId), eq(requestLine.parameterId, parameterId)) });
  if (!line) {
    const price = priceOn(p.prices, r.receivedOn)?.price ?? null;
    [line] = await db.insert(requestLine).values({ requestId, parameterId, qty: 1, catalogPrice: price, appliedPrice: price, outsourced: p.outsourced }).returning();
  }
  const setup = await groupSetup(db, r.groupNo, r.receivedOn);
  const have = await db.select({ sampleId: assignment.sampleId }).from(assignment).where(and(eq(assignment.parameterId, parameterId), inArray(assignment.sampleId, samples.map((s) => s.id)), ne(assignment.status, "huy")));
  const todo = samples.filter((s) => !have.some((h) => h.sampleId === s.id));
  if (!todo.length) throw new LabError("Các mẫu chọn đã có chỉ tiêu này.");
  const created: string[] = [];
  for (const s of todo) {
    const id = await createAssignment(db, { setup, receivedOn: r.receivedOn, priority: r.priority }, s.id, { parameterId, outsourced: line.outsourced, parameter: { code: p.code, turnaroundDays: p.turnaroundDays } }, null);
    await db.update(assignment).set({ addedNote: why }).where(eq(assignment.id, id));
    created.push(id);
  }
  await reopenIfWaiting(db, todo.map((s) => s.id));
  await refreshRequestDue(db, requestId);
  return { created, parameter: p, samples: todo, hasForm: setup.forms.has(p.code) };
}

/** Thêm mẫu bổ sung vào phiếu đã tiếp nhận: cấp mã mới, tạo chỉ định thử theo các chỉ tiêu của phiếu */
export async function addSampleAfterConfirm(db: Db, requestId: string, data: { nameRaw: string; attrs: Record<string, string | number>; receivedQty: number | null; sealNo: string | null }, note: string) {
  needReason(note);
  const r = await db.query.request.findFirst({ where: eq(request.id, requestId), with: { lines: { with: { parameter: true } } } });
  if (!r || r.status !== "da_tiep_nhan") throw new LabError("Chỉ thêm mẫu bổ sung cho phiếu đã tiếp nhận.");
  if (!data.nameRaw.trim()) throw new LabError("Ghi tên mẫu.");
  const setup = await groupSetup(db, r.groupNo, r.receivedOn);
  for (const l of r.lines) for (const sp of setup.forms.get(l.parameter.code)?.spec.sampleParams ?? []) {
    if (data.attrs[sp.key] == null || data.attrs[sp.key] === "") throw new LabError(`Chưa khai ${sp.label.toLowerCase()} (cần cho ${l.parameter.name}).`);
  }
  const seq = Math.max(0, ...(await db.select({ seq: sample.seq }).from(sample).where(eq(sample.requestId, requestId))).map((x) => x.seq)) + 1;
  const [s] = await db.insert(sample).values({ requestId, seq, nameRaw: data.nameRaw.trim().slice(0, 300), attrs: data.attrs, receivedQty: data.receivedQty, sealNo: data.sealNo }).returning();
  const code = await issueSample(db, { setup, receivedOn: r.receivedOn, lines: r.lines, priority: r.priority }, s);
  return { id: s.id, code };
}
