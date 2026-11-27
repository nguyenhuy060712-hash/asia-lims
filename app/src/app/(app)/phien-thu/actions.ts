"use server";

import { and, eq, inArray } from "drizzle-orm";
import { usersWithPermission } from "@/lib/admin-core";
import { parseVN } from "@/lib/vn-number";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { assignment, attachment, envLog, request, room, sample, testSession } from "@/db/schema";
import { reviewerWarning } from "@/lib/workflow-core";
import { audit, checkPermission } from "@/lib/dal";
import { storeFile } from "@/lib/files";
import { LabError, finishStage, startStage, type RunInputs } from "@/lib/lab-core";
import { NeedSetup, changeBatchEquipment, openBatch, removeFromBatch, saveInBatch } from "@/lib/batch-core";
import type { ActionResult } from "@/components/action-form";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const numVN = (v: string) => parseVN(v);

/* ===== Công đoạn chuẩn bị (sấy, ngâm, dưỡng hộ…) – làm hàng loạt ===== */
export async function stageAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.nhap");
  if ("error" in c) return c;
  const ids = fd.getAll("assignmentId").map(String).slice(0, 200);
  if (!ids.length) return { error: "Chọn ít nhất một mẫu." };
  const op = s(fd, "op");
  const reason = s(fd, "reason") || null;
  let done = 0;
  const errs: string[] = [];
  for (const id of ids) {
    try {
      if (op === "start") await startStage(db, id);
      else await finishStage(db, id, c.user.name, reason);
      done++;
    } catch (e) {
      if (e instanceof LabError) errs.push(e.message); else throw e;
    }
  }
  await audit(c.user, { action: op === "start" ? "bat_dau_cong_doan" : "xong_cong_doan", entity: "chi_dinh_thu", entityId: ids[0], after: { soMau: done, ids }, reason });
  refresh();
  if (errs.length && !done) return { error: errs[0] };
  return { ok: `${op === "start" ? "Đã bắt đầu" : "Đã kết thúc"} công đoạn cho ${done} mẫu.${errs.length ? ` ${errs.length} mẫu không làm được: ${errs[0]}` : ""}` };
}

/* ===== Điều kiện môi trường (S08) ===== */
export async function logEnvAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.moi_truong");
  if ("error" in c) return c;
  const r = await db.query.room.findFirst({ where: eq(room.id, s(fd, "roomId")) });
  if (!r) return { error: "Chọn phòng." };
  const t = numVN(s(fd, "temperature")), h = numVN(s(fd, "humidity"));
  if (t == null || Number.isNaN(t) || t < -10 || t > 60) return { error: "Nhiệt độ không hợp lệ (°C)." };
  if (h != null && (Number.isNaN(h) || h < 0 || h > 100)) return { error: "Độ ẩm không hợp lệ (%)." };
  await db.insert(envLog).values({ roomId: r.id, temperature: t, humidity: h, userId: c.user.id });
  await audit(c.user, { action: "ghi_moi_truong", entity: "phong", entityId: r.id, after: { t, h } });
  refresh();
  return { ok: `Đã ghi ${r.name}: ${String(t).replace(".", ",")} °C${h != null ? ` · ${String(h).replace(".", ",")} %` : ""}.` };
}

/* ===== Phân công (TP điều chỉnh) ===== */
export async function assignAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.phan_cong");
  if ("error" in c) return c;
  const ids = fd.getAll("assignmentId").map(String);
  const tech = s(fd, "technicianId") || null;
  if (!ids.length) return { error: "Chọn mẫu." };
  if (tech && !(await usersWithPermission(db, "thu_nghiem.nhap")).some((x) => x.id === tech)) return { error: "Người được giao không có quyền nhập số liệu thử nghiệm." };
  await db.update(assignment).set({ technicianId: tech }).where(and(inArray(assignment.id, ids), inArray(assignment.status, ["cho_chuan_bi", "dang_chuan_bi", "den_han", "da_nhap"])));
  await audit(c.user, { action: "phan_cong", entity: "chi_dinh_thu", entityId: ids[0], after: { ids, technicianId: tech } });
  // K-03 / O02: báo sớm nếu không còn ai khác kiểm được việc của người này
  let warn: string | null = null;
  if (tech) {
    const g = await db.select({ groupNo: request.groupNo }).from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(request, eq(request.id, sample.requestId)).where(inArray(assignment.id, ids)).limit(1);
    if (g[0]) warn = await reviewerWarning(db, tech, g[0].groupNo);
  }
  refresh();
  return { ok: `Đã phân công ${ids.length} mẫu.${warn ? ` ⚠ ${warn}` : ""}` };
}

/* ===== Mẻ thử (Tài liệu 09 mục 6.4): tự tạo, tự điền thiết bị/môi trường; chỉ bắt chọn khi cần ===== */
const idsOf = (fd: FormData) => [...new Set(fd.getAll("assignmentId").map(String).filter(Boolean))].slice(0, 60);
const batchErr = (e: unknown): ActionResult => {
  if (e instanceof LabError) return { error: e.message };
  throw e;
};
async function auditBatch(u: Parameters<typeof audit>[0], r: Awaited<ReturnType<typeof openBatch>>, n: number) {
  if (r.reused) return;
  await audit(u, { action: "mo_phien_thu", entity: "phien_thu", entityId: r.id, after: { code: r.code, soViec: n, tuDien: r.auto || undefined } });
  for (const t of r.takenOver) await audit(u, { action: "tiep_quan", entity: "chi_dinh_thu", entityId: t.id, before: { me: t.fromSession, nguoiNhap: t.fromUserId }, after: { me: r.id } });
}

/** "Nhập kết quả / Thử cùng lúc": tạo mẻ ngay nếu tự điền được; nếu không → trang chọn thiết bị, môi trường (một lần trong ngày) */
export async function startBatchAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.nhap");
  if ("error" in c) return c;
  const ids = idsOf(fd);
  let target: string;
  try {
    const r = await openBatch(db, { ids, userId: c.user.id, userName: c.user.name, takeover: fd.get("takeover") === "1" });
    await auditBatch(c.user, r, ids.length);
    target = `/phien-thu/${r.id}`;
  } catch (e) {
    if (e instanceof NeedSetup) target = `/phien-thu/moi?viec=${ids.join(",")}&vi-sao=${encodeURIComponent(e.message)}`;
    else return batchErr(e);
  }
  redirect(target);
}

/** Trang chọn thiết bị + môi trường (khi chưa tự điền được): kiểm thiết bị (K06) + môi trường (K07) */
export async function openSessionAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.nhap");
  if ("error" in c) return c;
  const ids = idsOf(fd);
  if (!ids.length) return { error: "Chọn việc đưa vào mẻ thử." };
  const eqIds = fd.getAll("equipmentId").map(String);
  if (!eqIds.length) return { error: "Chọn thiết bị dùng trong mẻ (K06)." };
  const roomId = s(fd, "roomId") || null;
  const t = numVN(s(fd, "temperature")), h = numVN(s(fd, "humidity"));
  if (t != null && (Number.isNaN(t) || t < -10 || t > 60)) return { error: "Nhiệt độ không hợp lệ (°C)." };
  if (h != null && (Number.isNaN(h) || h < 0 || h > 100)) return { error: "Độ ẩm không hợp lệ (%)." };
  if (roomId && t != null) await db.insert(envLog).values({ roomId, temperature: t, humidity: h, userId: c.user.id });
  let id: string;
  try {
    const r = await openBatch(db, { ids, userId: c.user.id, userName: c.user.name, equipmentIds: eqIds, roomId, temperature: t, humidity: h, mode: s(fd, "mode") === "giay" ? "giay" : "truc_tiep", envReason: s(fd, "envReason") || null, takeover: fd.get("takeover") === "1" });
    await auditBatch(c.user, r, ids.length);
    id = r.id;
  } catch (e) { return batchErr(e); }
  redirect(`/phien-thu/${id}`);
}

/** E07 – Tiếp quản việc đang được người khác nhập (ghi nhật ký) */
export async function takeoverAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  fd.set("takeover", "1");
  return startBatchAction(_, fd);
}

/** E09 – Đổi thiết bị của mẻ đang mở */
export async function changeEquipmentAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.nhap");
  if ("error" in c) return c;
  const sid = s(fd, "sessionId");
  try {
    const r = await changeBatchEquipment(db, sid, fd.getAll("equipmentId").map(String));
    await audit(c.user, { action: "doi_thiet_bi_me", entity: "phien_thu", entityId: sid, before: { thietBi: r.before }, after: { thietBi: r.after } });
  } catch (e) { return batchErr(e); }
  refresh();
  return { ok: "Đã đổi thiết bị của mẻ." };
}

/** Bỏ một việc ra khỏi mẻ (việc về Tới hạn thử) */
export async function removeFromBatchAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.nhap");
  if ("error" in c) return c;
  const sid = s(fd, "sessionId");
  const ss = await db.query.testSession.findFirst({ where: eq(testSession.id, sid) });
  if (!ss) return { error: "Không tìm thấy mẻ." };
  if (ss.technicianId !== c.user.id && !c.user.access.permissions.has("thu_nghiem.phan_cong")) return { error: "Mẻ thử của người khác." };
  try {
    const closed = await removeFromBatch(db, sid, s(fd, "assignmentId"));
    await audit(c.user, { action: "bo_khoi_me", entity: "chi_dinh_thu", entityId: s(fd, "assignmentId"), after: { me: ss.code, meDong: closed || undefined } });
  } catch (e) { return batchErr(e); }
  refresh();
  return { ok: "Đã bỏ việc ra khỏi mẻ – việc về “Tới hạn thử”." };
}

/** Lưu số liệu một mẫu (tự lưu khi gõ, hoặc "Xong"). Máy chủ tính lại toàn bộ; Xong bị chặn khi thiết bị của mẻ hết hạn (E09). */
export async function saveDataAction(input: { assignmentId: string; sessionId: string; inputs: RunInputs; final: boolean; direct?: { value: string; unit?: string } | null; reason?: string | null }) {
  const c = await checkPermission("thu_nghiem.nhap");
  if ("error" in c) return c;
  const ss = await db.query.testSession.findFirst({ where: eq(testSession.id, input.sessionId) });
  if (!ss || ss.status !== "mo") return { error: "Mẻ thử đã đóng." };
  if (ss.technicianId !== c.user.id && !c.user.access.permissions.has("thu_nghiem.phan_cong")) return { error: "Mẻ thử của người khác – bấm “Tiếp quản” nếu cần nhập thay." };
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, input.assignmentId) });
  if (!a || a.sessionId !== ss.id) return { error: "Việc không còn thuộc mẻ này (có thể đã được người khác tiếp quản)." };
  // Giới hạn kích thước dữ liệu gửi lên
  if (JSON.stringify(input.inputs).length > 20_000) return { error: "Dữ liệu quá lớn." };
  try {
    const r = await saveInBatch(db, { assignmentId: a.id, sessionId: ss.id, userId: c.user.id, inputs: input.inputs, final: input.final, direct: input.direct ?? null, reason: input.reason ?? null });
    if (r.revised) await audit(c.user, { action: "sua_so_lieu", entity: "chi_dinh_thu", entityId: a.id, before: { soDo: a.inputs }, after: { soDo: input.inputs }, reason: input.reason ?? "" });
    if (input.final) await audit(c.user, { action: "xong_mau", entity: "chi_dinh_thu", entityId: a.id, after: { status: r.status, ketQua: r.stored.results.map((x) => `${x.label}: ${x.published}`) } });
    if (r.closed) await audit(c.user, { action: "xong_phien_thu", entity: "phien_thu", entityId: ss.id, after: { tuDong: true } });
    return { ok: true as const, status: r.status, stored: r.stored, retestCreated: r.retestCreated, spareShort: r.spareShort, closed: r.closed };
  } catch (e) {
    if (e instanceof LabError) return { error: e.message };
    throw e;
  }
}

export async function finishSessionAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.nhap");
  if ("error" in c) return c;
  const ss = await db.query.testSession.findFirst({ where: eq(testSession.id, s(fd, "sessionId")) });
  if (!ss || ss.status !== "mo") return { error: "Phiên thử không mở." };
  const list = await db.select().from(assignment).where(eq(assignment.sessionId, ss.id));
  const open = list.filter((a) => a.status === "den_han");
  if (open.length && fd.get("force") !== "on") return { error: `Còn ${open.length} mẫu chưa “Xong mẫu”. Tick ô xác nhận nếu để việc đó sang mẻ sau.` };
  if (open.length) await db.update(assignment).set({ sessionId: null, lockedBy: null, lockedAt: null }).where(inArray(assignment.id, open.map((a) => a.id)));
  await db.update(assignment).set({ lockedBy: null, lockedAt: null }).where(eq(assignment.sessionId, ss.id));
  await db.update(testSession).set({ status: "xong", finishedAt: new Date() }).where(eq(testSession.id, ss.id));
  await audit(c.user, { action: "xong_phien_thu", entity: "phien_thu", entityId: ss.id, after: { xong: list.length - open.length, chuyenSau: open.length } });
  refresh();
  return { ok: "Đã đóng mẻ – việc đã xong chờ kiểm; việc chưa xong về “Tới hạn thử”." };
}

/* ===== Ảnh phiếu ghi giấy (K13) ===== */
const MAX_FILE = 8 * 1024 * 1024;
const OK_MIME = ["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"];
export async function uploadPaperAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.nhap");
  if ("error" in c) return c;
  const ss = await db.query.testSession.findFirst({ where: eq(testSession.id, s(fd, "sessionId")) });
  if (!ss) return { error: "Không tìm thấy phiên thử." };
  const f = fd.get("file");
  if (!(f instanceof File) || !f.size) return { error: "Chọn ảnh phiếu giấy." };
  if (f.size > MAX_FILE) return { error: "Tệp quá 8 MB." };
  if (!OK_MIME.includes(f.type)) return { error: "Chỉ nhận ảnh (JPG, PNG, WEBP, HEIC) hoặc PDF." };
  const buf = Buffer.from(await f.arrayBuffer());
  const ext = ({ "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/heic": ".heic", "application/pdf": ".pdf" } as Record<string, string>)[f.type];
  const { path, sha256: sha } = await storeFile(["phien-thu", ss.code], ext, buf);
  await db.insert(attachment).values({ entity: "session", entityId: ss.id, name: f.name.slice(0, 200), mime: f.type, size: f.size, path, sha256: sha, uploadedBy: c.user.id });
  await db.update(testSession).set({ paperPhoto: path }).where(eq(testSession.id, ss.id));
  await audit(c.user, { action: "tai_tep", entity: "phien_thu", entityId: ss.id, after: { name: f.name, size: f.size, sha256: sha } });
  refresh();
  return { ok: "Đã lưu ảnh phiếu ghi giấy." };
}
