"use server";

import { and, desc, eq, gte, inArray } from "drizzle-orm";
import { usersWithPermission } from "@/lib/admin-core";
import { parseVN } from "@/lib/vn-number";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { assignment, attachment, calibration, configVersion, envLog, equipment, request, room, sample, testSession } from "@/db/schema";
import { reviewerWarning } from "@/lib/workflow-core";
import type { FormSpec } from "@/engine/types";
import { audit, checkPermission } from "@/lib/dal";
import { storeFile } from "@/lib/files";
import { calibrationState, todayVN, usable } from "@/lib/catalog-core";
import { LabError, finishStage, formatNumber, nextNumber, saveAssignmentData, startStage, type RunInputs } from "@/lib/lab-core";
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

/* ===== Mở phiên thử (mẻ): kiểm thiết bị (K06) + môi trường (K07) ===== */
export async function openSessionAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.nhap");
  if ("error" in c) return c;
  const ids = fd.getAll("assignmentId").map(String).slice(0, 60);
  if (!ids.length) return { error: "Chọn mẫu đưa vào phiên thử." };
  const list = await db.select().from(assignment).where(inArray(assignment.id, ids));
  const forms = new Set(list.map((a) => a.formCode ?? `p:${a.parameterId}`));
  if (forms.size > 1) return { error: "Một phiên thử chỉ gồm các mẫu cùng một phép thử." };
  const notReady = list.filter((a) => a.status !== "den_han" && a.status !== "da_nhap");
  if (notReady.length) return { error: `${notReady.length} mẫu chưa đến hạn thử (chưa xong chuẩn bị hoặc đã nộp).` };
  const eqIds = fd.getAll("equipmentId").map(String);
  if (!eqIds.length) return { error: "Chọn thiết bị dùng trong phiên (K06)." };
  const eqs = await db.select().from(equipment).where(inArray(equipment.id, eqIds));
  const cals = await db.select().from(calibration).where(inArray(calibration.equipmentId, eqIds));
  const today = todayVN();
  const snap = [];
  for (const e of eqs) {
    const st = calibrationState(cals.filter((x) => x.equipmentId === e.id), today);
    if (!usable(st.state)) return { error: `Thiết bị ${e.code} – ${e.name}: hiệu chuẩn/kiểm định không còn hiệu lực – không được dùng (K06).` };
    snap.push({ id: e.id, code: e.code, name: e.name, dueOn: st.dueOn, state: st.state });
  }
  const roomId = s(fd, "roomId") || null;
  let t = numVN(s(fd, "temperature")), h = numVN(s(fd, "humidity"));
  if (roomId && (t == null || Number.isNaN(t))) {
    // Dùng lần ghi gần nhất trong ngày của phòng
    const since = new Date(`${today}T00:00:00+07:00`);
    const last = (await db.select().from(envLog).where(and(eq(envLog.roomId, roomId), gte(envLog.at, since))).orderBy(desc(envLog.at)).limit(1))[0];
    if (last) { t = last.temperature; h = last.humidity; }
  }
  if (t == null || Number.isNaN(t)) return { error: "Ghi nhiệt độ – độ ẩm nơi thử (K07) hoặc chọn phòng đã ghi hôm nay." };
  if (roomId && s(fd, "temperature")) await db.insert(envLog).values({ roomId, temperature: t, humidity: h == null || Number.isNaN(h) ? null : h, userId: c.user.id });
  // Giới hạn môi trường của phép thử (ví dụ keo dán gạch 23 ± 2 °C; 50 ± 5 %)
  const form = list[0].formConfigId ? await db.query.configVersion.findFirst({ where: eq(configVersion.id, list[0].formConfigId) }) : null;
  const env = (form?.content as FormSpec | undefined)?.env;
  const hh = h == null || Number.isNaN(h) ? null : h;
  const outEnv = env ? [env.tMin != null && t < env.tMin, env.tMax != null && t > env.tMax, env.hMin != null && hh != null && hh < env.hMin, env.hMax != null && hh != null && hh > env.hMax].some(Boolean) || ((env.hMin != null || env.hMax != null) && hh == null) : false;
  const envReason = s(fd, "envReason");
  if (outEnv && !envReason) return { error: `Điều kiện môi trường ${String(t).replace(".", ",")} °C${hh != null ? ` / ${String(hh).replace(".", ",")} %` : " (chưa ghi độ ẩm)"} ngoài yêu cầu của phép thử (${env!.tMin ?? "…"}–${env!.tMax ?? "…"} °C; ${env!.hMin ?? "…"}–${env!.hMax ?? "…"} %) – ghi lý do vẫn thử (in là sai lệch phương pháp) hoặc chờ điều chỉnh phòng.` };
  const year = Number(today.slice(0, 4));
  const code = formatNumber("phien_thu", await nextNumber(db, "phien_thu", year), year);
  if (outEnv) for (const a of list) {
    const devs = (a.deviations as { text: string; by: string; at: string; print: boolean }[]) ?? [];
    devs.push({ text: `Điều kiện môi trường khi thử ${String(t).replace(".", ",")} °C${hh != null ? ` / ${String(hh).replace(".", ",")} %` : ""} ngoài yêu cầu – ${envReason}`, by: c.user.name, at: new Date().toISOString(), print: true });
    await db.update(assignment).set({ deviations: devs }).where(eq(assignment.id, a.id));
  }
  const [ss] = await db.insert(testSession).values({
    code, formCode: list[0].formCode, parameterId: list[0].parameterId, technicianId: c.user.id,
    mode: s(fd, "mode") === "giay" ? "giay" : "truc_tiep", equipment: snap, roomId, temperature: t, humidity: h == null || Number.isNaN(h) ? null : h,
  }).returning({ id: testSession.id });
  await db.update(assignment).set({ sessionId: ss.id, technicianId: c.user.id }).where(inArray(assignment.id, ids));
  await audit(c.user, { action: "mo_phien_thu", entity: "phien_thu", entityId: ss.id, after: { code, soMau: ids.length, thietBi: snap.map((x) => x.code) } });
  redirect(`/phien-thu/${ss.id}`);
}

/** Lưu số liệu một mẫu (tự lưu khi gõ, hoặc "Xong mẫu"). Máy chủ tính lại toàn bộ. */
export async function saveDataAction(input: { assignmentId: string; sessionId: string; inputs: RunInputs; final: boolean; direct?: { value: string; unit?: string } | null; reason?: string | null }) {
  const c = await checkPermission("thu_nghiem.nhap");
  if ("error" in c) return c;
  const ss = await db.query.testSession.findFirst({ where: eq(testSession.id, input.sessionId) });
  if (!ss || ss.status !== "mo") return { error: "Phiên thử đã đóng." };
  if (ss.technicianId !== c.user.id && !c.user.access.permissions.has("thu_nghiem.phan_cong")) return { error: "Phiên thử của người khác." };
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, input.assignmentId) });
  if (!a || a.sessionId !== ss.id) return { error: "Mẫu không thuộc phiên thử này." };
  // Giới hạn kích thước dữ liệu gửi lên
  if (JSON.stringify(input.inputs).length > 20_000) return { error: "Dữ liệu quá lớn." };
  try {
    const r = await saveAssignmentData(db, a.id, c.user.id, input.inputs, { final: input.final, sessionId: ss.id, directResult: input.direct ?? null, reason: input.reason ?? null });
    if (r.revised) await audit(c.user, { action: "sua_so_lieu", entity: "chi_dinh_thu", entityId: a.id, before: { soDo: a.inputs }, after: { soDo: input.inputs }, reason: input.reason ?? "" });
    if (input.final) await audit(c.user, { action: "xong_mau", entity: "chi_dinh_thu", entityId: a.id, after: { status: r.status, ketQua: r.stored.results.map((x) => `${x.label}: ${x.published}`) } });
    return { ok: true as const, status: r.status, stored: r.stored, retestCreated: r.retestCreated, spareShort: r.spareShort };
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
  if (open.length && fd.get("force") !== "on") return { error: `Còn ${open.length} mẫu chưa “Xong mẫu”. Tick “Kết thúc dù còn mẫu chưa xong” nếu để mẫu đó sang phiên sau.` };
  if (open.length) await db.update(assignment).set({ sessionId: null }).where(inArray(assignment.id, open.map((a) => a.id)));
  await db.update(testSession).set({ status: "xong", finishedAt: new Date() }).where(eq(testSession.id, ss.id));
  await audit(c.user, { action: "xong_phien_thu", entity: "phien_thu", entityId: ss.id, after: { xong: list.length - open.length, chuyenSau: open.length } });
  refresh();
  return { ok: "Đã kết thúc phiên thử – mẫu đã nhập chuyển sang chờ soát xét." };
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
