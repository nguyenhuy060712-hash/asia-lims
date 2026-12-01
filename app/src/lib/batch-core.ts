/**
 * MẺ THỬ (Tài liệu 09 mục 6.4, 11.5 – thay "Phiên thử"): tự tạo khi chọn việc cùng phép thử rồi bấm "Nhập kết quả / Thử cùng lúc".
 * Thiết bị, phòng, nhiệt độ – độ ẩm tự điền theo lần gần nhất trong ngày của phép thử đó (S04); chỉ bắt chọn khi chưa có trong ngày,
 * thiết bị không còn dùng được (K06) hoặc môi trường ngoài giới hạn (K07). Một việc chỉ thuộc một mẻ: người khác mở thì chỉ xem
 * hoặc "Tiếp quản" (E07, S15). Thiết bị hết hạn giữa mẻ → chặn "Xong" (E09). Mẻ tự đóng khi mọi việc đã xong hoặc bị bỏ ra.
 */
import { and, desc, eq, gte, inArray } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, calibration, configVersion, envLog, equipment, testSession, user } from "@/db/schema";
import type { FormSpec } from "@/engine/types";
import { calibrationState, todayVN, usable } from "./catalog-core";
import { LabError, formatNumber, nextNumber, saveAssignmentData, type PauseInfo, type RunInputs } from "./lab-core";

/** Chưa đủ thông tin để tự tạo mẻ – phải chọn thiết bị/môi trường một lần (chuyển sang trang chọn) */
export class NeedSetup extends LabError {}
/** Việc đang được người khác nhập trong mẻ khác (khóa mềm) */
export class LockedByOther extends LabError {
  holder: { userName: string; sessionId: string; sessionCode: string };
  constructor(msg: string, holder: { userName: string; sessionId: string; sessionCode: string }) { super(msg); this.holder = holder; }
}

export type EqSnap = { id: string; code: string; name: string; dueOn: string | null; state: string };
const vn = (n: number) => String(n).replace(".", ",");
const startOfDay = (today: string) => new Date(`${today}T00:00:00+07:00`);
const keyOf = (a: { formCode: string | null; parameterId: string }) => a.formCode ?? `p:${a.parameterId}`;

/** Thiết bị còn dùng được? (đang dùng + hiệu chuẩn còn hiệu lực) → ảnh chụp hoặc lý do không dùng được */
async function checkEquipment(db: Db, ids: string[], today: string): Promise<{ snap: EqSnap[]; problem: string | null }> {
  if (!ids.length) return { snap: [], problem: null };
  const eqs = await db.select().from(equipment).where(inArray(equipment.id, ids));
  const cals = await db.select().from(calibration).where(inArray(calibration.equipmentId, ids));
  const snap: EqSnap[] = [];
  for (const id of ids) {
    const e = eqs.find((x) => x.id === id);
    if (!e) return { snap, problem: "Thiết bị không còn trong danh mục." };
    const st = calibrationState(cals.filter((c) => c.equipmentId === e.id), today);
    if (e.status !== "dang_dung") return { snap, problem: `Thiết bị ${e.code} – ${e.name} đang ngừng dùng.` };
    if (!usable(st.state)) return { snap, problem: `Thiết bị ${e.code} – ${e.name}: hiệu chuẩn/kiểm định không còn hiệu lực – không được dùng (K06).` };
    snap.push({ id: e.id, code: e.code, name: e.name, dueOn: st.dueOn, state: st.state });
  }
  return { snap, problem: null };
}

/** Lần gần nhất trong ngày của phép thử: thiết bị, phòng, môi trường (môi trường lấy lần ghi mới nhất của phòng nếu có) */
export async function batchDefaults(db: Db, key: string, today = todayVN()) {
  const isParam = key.startsWith("p:");
  const last = (await db.select().from(testSession).where(and(isParam ? eq(testSession.parameterId, key.slice(2)) : eq(testSession.formCode, key), gte(testSession.startedAt, startOfDay(today)))).orderBy(desc(testSession.startedAt)).limit(1))[0];
  if (!last) return null;
  const eqIds = (last.equipment as EqSnap[]).map((e) => e.id);
  const chk = await checkEquipment(db, eqIds, today);
  let t = last.temperature, h = last.humidity;
  if (last.roomId) {
    const env = (await db.select().from(envLog).where(and(eq(envLog.roomId, last.roomId), gte(envLog.at, startOfDay(today)))).orderBy(desc(envLog.at)).limit(1))[0];
    if (env) { t = env.temperature; h = env.humidity; }
  }
  return { fromCode: last.code, equipmentIds: eqIds, snap: chk.snap, problem: chk.problem, roomId: last.roomId, temperature: t, humidity: h, mode: last.mode };
}

export type OpenBatchInput = {
  ids: string[]; userId: string; userName: string;
  equipmentIds?: string[] | null; roomId?: string | null; temperature?: number | null; humidity?: number | null;
  mode?: "truc_tiep" | "giay"; envReason?: string | null; takeover?: boolean; today?: string; now?: Date;
};

/**
 * Tạo mẻ cho các việc đã chọn (E01: nhiều mẫu của nhiều phiếu, cùng phép thử). Không truyền thiết bị → tự điền theo lần gần nhất trong ngày;
 * chưa có → NeedSetup. Việc đã ở mẻ mở của chính mình → dùng lại mẻ đó. Việc ở mẻ mở của người khác → LockedByOther, trừ khi takeover.
 */
export async function openBatch(db: Db, d: OpenBatchInput) {
  const today = d.today ?? todayVN();
  const now = d.now ?? new Date();
  const ids = [...new Set(d.ids)].slice(0, 60);
  if (!ids.length) throw new LabError("Chọn việc cần nhập kết quả.");
  const list = await db.select().from(assignment).where(inArray(assignment.id, ids));
  if (list.length !== ids.length) throw new LabError("Có việc không còn tồn tại.");
  if (new Set(list.map(keyOf)).size > 1) throw new LabError("Một mẻ chỉ gồm các việc cùng một phép thử – chọn lại theo từng phép thử.");
  // Chờ/đang chuẩn bị cũ coi như Chờ thử (Tài liệu 12 – không còn bước chuẩn bị riêng)
  const notReady = list.filter((a) => !["cho_chuan_bi", "dang_chuan_bi", "den_han", "da_nhap"].includes(a.status));
  if (notReady.length) throw new LabError(`${notReady.length} việc đã kiểm, đã phát hành hoặc đã hủy – không nhập được.`);
  const paused = list.filter((a) => a.pause);
  if (paused.length) throw new LabError(`${paused.length} việc đang tạm dừng (${(paused[0].pause as PauseInfo).label}) – bấm Tiếp tục trước.`);
  if (list.some((a) => a.outsourced)) throw new LabError("Việc thuê ngoài không nhập ở mẻ thử.");

  // Khóa mềm: việc đang ở mẻ mở
  const sessIds = [...new Set(list.map((a) => a.sessionId).filter((x): x is string => !!x))];
  const open = sessIds.length ? await db.select().from(testSession).where(and(inArray(testSession.id, sessIds), eq(testSession.status, "mo"))) : [];
  const mine = open.filter((s) => s.technicianId === d.userId);
  if (mine.length === 1 && list.every((a) => a.sessionId === mine[0].id)) return { id: mine[0].id, code: mine[0].code, auto: false, reused: true, takenOver: [] as { id: string; fromSession: string; fromUserId: string }[] };
  const others = open.filter((s) => s.technicianId !== d.userId);
  const takenOver: { id: string; fromSession: string; fromUserId: string }[] = [];
  if (others.length) {
    const s0 = others[0];
    const holder = await db.query.user.findFirst({ where: eq(user.id, s0.technicianId), columns: { name: true } });
    if (!d.takeover) throw new LockedByOther(`Việc đang được ${holder?.name ?? "người khác"} nhập trong mẻ ${s0.code} – chỉ xem được, hoặc bấm “Tiếp quản” (ghi nhật ký).`, { userName: holder?.name ?? "", sessionId: s0.id, sessionCode: s0.code });
    for (const a of list.filter((x) => others.some((s) => s.id === x.sessionId))) takenOver.push({ id: a.id, fromSession: a.sessionId!, fromUserId: others.find((s) => s.id === a.sessionId)!.technicianId });
  }

  // Thiết bị + môi trường: chọn tay, hoặc tự điền theo lần gần nhất trong ngày của phép thử
  let auto = false;
  let snap: EqSnap[];
  let roomId = d.roomId ?? null, t = d.temperature ?? null, h = d.humidity ?? null, mode = d.mode ?? "truc_tiep";
  if (d.equipmentIds?.length) {
    const chk = await checkEquipment(db, d.equipmentIds, today);
    if (chk.problem) throw new LabError(chk.problem);
    snap = chk.snap;
  } else {
    const def = await batchDefaults(db, keyOf(list[0]), today);
    if (!def) throw new NeedSetup("Hôm nay chưa có mẻ nào của phép thử này – chọn thiết bị và môi trường một lần, các mẻ sau tự điền.");
    if (def.problem) throw new NeedSetup(`${def.problem} Chọn thiết bị khác.`);
    if (!def.snap.length) throw new NeedSetup("Mẻ trước chưa ghi thiết bị – chọn thiết bị dùng.");
    auto = true;
    snap = def.snap; roomId = roomId ?? def.roomId; t = t ?? def.temperature; h = h ?? def.humidity; if (!d.mode) mode = def.mode === "giay" ? "giay" : "truc_tiep";
  }
  if (!snap.length) throw new LabError("Chọn thiết bị dùng trong mẻ (K06).");
  if (roomId && t == null) {
    const env = (await db.select().from(envLog).where(and(eq(envLog.roomId, roomId), gte(envLog.at, startOfDay(today)))).orderBy(desc(envLog.at)).limit(1))[0];
    if (env) { t = env.temperature; h = env.humidity; }
  }
  if (t == null || Number.isNaN(t)) throw (auto ? new NeedSetup("Chưa có nhiệt độ – độ ẩm hôm nay – ghi một lần.") : new LabError("Ghi nhiệt độ – độ ẩm nơi thử (K07) hoặc chọn phòng đã ghi hôm nay."));
  // K07 – giới hạn môi trường riêng của phép thử
  const form = list[0].formConfigId ? await db.query.configVersion.findFirst({ where: eq(configVersion.id, list[0].formConfigId) }) : null;
  const env = (form?.content as FormSpec | undefined)?.env;
  const outEnv = env ? [env.tMin != null && t < env.tMin, env.tMax != null && t > env.tMax, env.hMin != null && h != null && h < env.hMin, env.hMax != null && h != null && h > env.hMax].some(Boolean) || ((env.hMin != null || env.hMax != null) && h == null) : false;
  if (outEnv && !d.envReason?.trim()) {
    const msg = `Điều kiện môi trường ${vn(t)} °C${h != null ? ` / ${vn(h)} %` : " (chưa ghi độ ẩm)"} ngoài yêu cầu của phép thử (${env!.tMin ?? "…"}–${env!.tMax ?? "…"} °C; ${env!.hMin ?? "…"}–${env!.hMax ?? "…"} %) – ghi lý do vẫn thử (in là sai lệch phương pháp) hoặc chờ điều chỉnh phòng.`;
    throw auto ? new NeedSetup(msg) : new LabError(msg);
  }
  const year = Number(today.slice(0, 4));
  const code = formatNumber("phien_thu", await nextNumber(db, "phien_thu", year), year);
  if (outEnv) for (const a of list) {
    const devs = (a.deviations as { text: string; by: string; at: string; print: boolean }[]) ?? [];
    devs.push({ text: `Điều kiện môi trường khi thử ${vn(t)} °C${h != null ? ` / ${vn(h)} %` : ""} ngoài yêu cầu – ${d.envReason!.trim()}`, by: d.userName, at: now.toISOString(), print: true });
    await db.update(assignment).set({ deviations: devs }).where(eq(assignment.id, a.id));
  }
  const [ss] = await db.insert(testSession).values({
    code, formCode: list[0].formCode, parameterId: list[0].parameterId, technicianId: d.userId, mode, equipment: snap, roomId, temperature: t, humidity: h, startedAt: now,
  }).returning({ id: testSession.id });
  await db.update(assignment).set({ sessionId: ss.id, technicianId: d.userId, lockedBy: d.userId, lockedAt: now }).where(inArray(assignment.id, ids));
  for (const s of new Set(takenOver.map((x) => x.fromSession))) await closeBatchIfDone(db, s);
  return { id: ss.id, code, auto, reused: false, takenOver };
}

/** E09 – thiết bị của mẻ hết hạn/ngừng dùng giữa chừng → chặn "Xong" với thiết bị đó */
export async function batchEquipmentProblem(db: Db, sessionId: string, today = todayVN()) {
  const ss = await db.query.testSession.findFirst({ where: eq(testSession.id, sessionId) });
  if (!ss) return "Không tìm thấy mẻ thử.";
  const ids = (ss.equipment as EqSnap[]).map((e) => e.id);
  return (await checkEquipment(db, ids, today)).problem;
}

/** Đổi thiết bị của mẻ (thiết bị cũ hết hạn, hỏng) – chỉ thiết bị còn dùng được */
export async function changeBatchEquipment(db: Db, sessionId: string, equipmentIds: string[], today = todayVN()) {
  const ss = await db.query.testSession.findFirst({ where: eq(testSession.id, sessionId) });
  if (!ss || ss.status !== "mo") throw new LabError("Mẻ thử không mở.");
  if (!equipmentIds.length) throw new LabError("Chọn thiết bị.");
  const chk = await checkEquipment(db, equipmentIds, today);
  if (chk.problem) throw new LabError(chk.problem);
  await db.update(testSession).set({ equipment: chk.snap }).where(eq(testSession.id, sessionId));
  return { before: (ss.equipment as EqSnap[]).map((e) => e.code), after: chk.snap.map((e) => e.code) };
}

/** Mẻ tự đóng khi mọi việc trong mẻ đã "Xong" hoặc bị bỏ ra */
export async function closeBatchIfDone(db: Db, sessionId: string, now = new Date()) {
  const ss = await db.query.testSession.findFirst({ where: eq(testSession.id, sessionId) });
  if (!ss || ss.status !== "mo") return false;
  const items = await db.select({ status: assignment.status }).from(assignment).where(eq(assignment.sessionId, sessionId));
  if (items.some((a) => a.status === "den_han")) return false;
  await db.update(testSession).set({ status: "xong", finishedAt: now }).where(eq(testSession.id, sessionId));
  await db.update(assignment).set({ lockedBy: null, lockedAt: null }).where(eq(assignment.sessionId, sessionId));
  return true;
}

/** Bỏ một việc ra khỏi mẻ: việc quay về ③ Tới hạn thử, ai cũng nhận làm được */
export async function removeFromBatch(db: Db, sessionId: string, assignmentId: string) {
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, assignmentId) });
  if (!a || a.sessionId !== sessionId) throw new LabError("Việc không thuộc mẻ này.");
  if (a.status !== "den_han") throw new LabError("Chỉ bỏ ra việc chưa “Xong”.");
  await db.update(assignment).set({ sessionId: null, lockedBy: null, lockedAt: null }).where(eq(assignment.id, assignmentId));
  return closeBatchIfDone(db, sessionId);
}

/**
 * Lưu số đo trong mẻ. Bấm "Xong" (final): chặn khi thiết bị của mẻ không còn dùng được (E09); xong thì mẻ tự đóng nếu hết việc.
 */
export async function saveInBatch(db: Db, d: { assignmentId: string; sessionId: string; userId: string; inputs: RunInputs; final: boolean; direct?: { value: string; unit?: string } | null; reason?: string | null; today?: string }) {
  const ss = await db.query.testSession.findFirst({ where: eq(testSession.id, d.sessionId) });
  if (!ss || ss.status !== "mo") throw new LabError("Mẻ thử đã đóng – mở lại từ Việc của tôi.");
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, d.assignmentId) });
  if (!a || a.sessionId !== ss.id) throw new LabError("Việc không còn thuộc mẻ này (có thể đã được người khác tiếp quản).");
  if (d.final) {
    const p = await batchEquipmentProblem(db, d.sessionId, d.today);
    if (p) throw new LabError(`${p} Bấm “Đổi thiết bị” ở đầu mẻ, hoặc tạm dừng việc chờ thiết bị.`);
  }
  const r = await saveAssignmentData(db, d.assignmentId, d.userId, d.inputs, { final: d.final, sessionId: d.sessionId, directResult: d.direct ?? null, reason: d.reason ?? null });
  const closed = d.final ? await closeBatchIfDone(db, d.sessionId) : false;
  return { ...r, closed };
}
