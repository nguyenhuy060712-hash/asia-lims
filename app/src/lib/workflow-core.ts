/**
 * LÕI QUY TRÌNH THEO VIỆC (Tài liệu 09 mục 6.2, 6.9):
 * quyền "Làm trọn quy trình" cấp cho từng người · tự kiểm bắt buộc · hậu kiểm · tạm dừng/tiếp tục · báo sớm thiếu người kiểm.
 */
import { and, desc, eq, gte, inArray, isNotNull, isNull } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, equipment, fullProcessGrant, nonconformity, report, request, sample, testSession, user } from "@/db/schema";
import { getAccess } from "./rbac-core";
import {
  LabError, PAUSABLE, PAUSE_REASONS, addWorkingDays, holidaysOf, labSettings, refreshRequestDue, refreshSampleStatus, todayVN, workingDaysBetween,
  type PauseCode, type PauseInfo,
} from "./lab-core";

/* ===================== QUYỀN "LÀM TRỌN QUY TRÌNH" (6.9.3) ===================== */
export type Grant = typeof fullProcessGrant.$inferSelect;
export const grantActive = (g: Grant, today: string) => !g.revokedAt && g.fromOn <= today && (!g.toOn || g.toOn >= today);
export const grantCovers = (g: Grant, groupNo: number) => !g.groupNos || (g.groupNos as number[]).includes(groupNo);

export async function grantsOf(db: Db, userId: string) {
  return db.select().from(fullProcessGrant).where(eq(fullProcessGrant.userId, userId)).orderBy(desc(fullProcessGrant.createdAt));
}
/** Quyền làm trọn còn hiệu lực cho nhóm vật liệu (null nếu không có) */
export async function activeGrant(db: Db, userId: string, groupNo: number, today = todayVN()) {
  return (await grantsOf(db, userId)).find((g) => grantActive(g, today) && grantCovers(g, groupNo)) ?? null;
}

/** Giám đốc cấp quyền cho một người – chỉ cấp cho người có ĐỒNG THỜI quyền thử, kiểm và duyệt */
export async function grantFullProcess(db: Db, d: { userId: string; groupNos: number[] | null; fromOn: string; toOn: string | null; reason: string }, byUserId: string) {
  if (d.reason.trim().length < 5) throw new LabError("Ghi lý do cấp quyền (ít nhất 5 ký tự).");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fromOn) || (d.toOn && !/^\d{4}-\d{2}-\d{2}$/.test(d.toOn))) throw new LabError("Ngày không hợp lệ.");
  if (d.toOn && d.toOn < d.fromOn) throw new LabError("Ngày kết thúc phải sau ngày bắt đầu.");
  const acc = await getAccess(db, d.userId);
  const miss = (["thu_nghiem.nhap", "ket_qua.soat_xet", "ket_qua.duyet"] as const).filter((p) => !acc.permissions.has(p));
  if (miss.length) throw new LabError("Chỉ cấp cho người có đồng thời quyền nhập số liệu, soát xét (kiểm) và duyệt phát hành – gán vai trò trước.");
  const [g] = await db.insert(fullProcessGrant).values({ userId: d.userId, groupNos: d.groupNos?.length ? d.groupNos : null, fromOn: d.fromOn, toOn: d.toOn, reason: d.reason.trim(), grantedBy: byUserId }).returning();
  return g;
}

/** Thu hồi (O08): từ lúc thu hồi, tự kiểm bị chặn; phiếu đã phát hành giữ nguyên */
export async function revokeFullProcess(db: Db, grantId: string, reason: string, byUserId: string) {
  if (reason.trim().length < 5) throw new LabError("Ghi lý do thu hồi.");
  const g = await db.query.fullProcessGrant.findFirst({ where: eq(fullProcessGrant.id, grantId) });
  if (!g || g.revokedAt) throw new LabError("Quyền không tồn tại hoặc đã thu hồi.");
  await db.update(fullProcessGrant).set({ revokedAt: new Date(), revokedBy: byUserId, revokeReason: reason.trim() }).where(eq(fullProcessGrant.id, grantId));
  return g;
}

/* ===================== TỰ KIỂM BẮT BUỘC (6.9.4, màn hình M14) ===================== */
export const SELF_TICKS = {
  doi_chieu: "Đã đối chiếu số đo với phiếu ghi/máy thử",
  canh_bao: "Đã xem các cảnh báo",
  thong_tin: "Thông tin mẫu và khách đúng",
} as const;
export type SelfCheck = { ticks: string[]; at: string };

/**
 * Điều kiện tự kiểm: có quyền Làm trọn còn hiệu lực đúng nhóm vật liệu (O07, O08, O12), tick đủ 3 ô,
 * đã chờ tối thiểu N phút kể từ lúc bấm Xong (O03). Không đạt → lỗi kèm hướng dẫn (S37).
 */
export async function assertSelfCheck(db: Db, d: { userId: string; groupNo: number; enteredAts: (Date | null)[]; ticks: string[]; now?: Date }): Promise<SelfCheck> {
  const now = d.now ?? new Date();
  const today = new Date(now.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
  const g = await activeGrant(db, d.userId, d.groupNo, today);
  if (!g) throw new LabError("Bạn không có quyền “Làm trọn quy trình” còn hiệu lực cho nhóm vật liệu này – cần người khác kiểm hoặc Giám đốc (Giám đốc cấp quyền ở Quản trị › Người dùng).");
  const missing = Object.keys(SELF_TICKS).filter((k) => !d.ticks.includes(k));
  if (missing.length) throw new LabError(`Tick đủ 3 ô tự kiểm: ${missing.map((k) => SELF_TICKS[k as keyof typeof SELF_TICKS]).join(" · ")}.`);
  const { selfCheckWaitMin } = await labSettings(db);
  const last = Math.max(0, ...d.enteredAts.filter((x): x is Date => !!x).map((x) => x.getTime()));
  const left = last + selfCheckWaitMin * 60_000 - now.getTime();
  if (left > 0) throw new LabError(`Vừa nhập xong – chờ thêm ${Math.ceil(left / 60_000)} phút nữa mới được tự kiểm (tránh “nhập xong bấm luôn”). Trong lúc chờ bạn làm việc khác được.`);
  return { ticks: Object.keys(SELF_TICKS), at: now.toISOString() };
}

/* ===================== HẬU KIỂM (6.9.5) ===================== */
export type PostReviewPlan = { mandatory: boolean; reasons: string[]; selected: boolean };
/**
 * Phiếu tự phát hành: bắt buộc hậu kiểm 100 % khi có điểm đặc biệt (không đạt, thử lại, sai lệch PP, sửa số sau Xong,
 * nhập trực tiếp, cấu hình dùng có điều kiện); còn lại chọn ngẫu nhiên theo tỷ lệ, tối thiểu 1 phiếu mỗi người mỗi tuần.
 */
export async function planPostReview(db: Db, d: { approverId: string; asgs: (typeof assignment.$inferSelect)[]; hasK09: boolean; revisedIds: Set<string>; retestOnSample: boolean; rng?: () => number; now?: Date }): Promise<PostReviewPlan> {
  const reasons: string[] = [];
  const res = (a: (typeof assignment.$inferSelect)) => a.result as { pass?: boolean | null; direct?: boolean } | null;
  if (d.asgs.some((a) => res(a)?.pass === false)) reasons.push("Kết quả không đạt");
  if (d.retestOnSample || d.asgs.some((a) => a.attempt > 1)) reasons.push("Có thử lại");
  if (d.asgs.some((a) => (a.deviations as unknown[]).length)) reasons.push("Có sai lệch phương pháp");
  if (d.asgs.some((a) => d.revisedIds.has(a.id))) reasons.push("Số liệu sửa sau khi Xong");
  if (d.asgs.some((a) => !a.formConfigId && !a.outsourced && res(a)?.direct)) reasons.push("Việc nhập trực tiếp (không biểu mẫu tính)");
  if (d.hasK09) reasons.push("Cấu hình dùng có điều kiện (K09)");
  if (reasons.length) return { mandatory: true, reasons, selected: true };
  const { postReviewRate } = await labSettings(db);
  const since = new Date((d.now ?? new Date()).getTime() - 7 * 86_400_000);
  const recent = await db.select({ id: report.id }).from(report).where(and(eq(report.approvedBy, d.approverId), eq(report.selfIssued, true), gte(report.issuedAt, since), inArray(report.postReview, ["cho", "dat", "co_van_de"])));
  if (!recent.length) return { mandatory: false, reasons: ["Tối thiểu 1 phiếu mỗi người mỗi tuần"], selected: true };
  const pick = (d.rng ?? Math.random)() * 100 < postReviewRate;
  return { mandatory: false, reasons: pick ? [`Chọn ngẫu nhiên ${postReviewRate} %`] : [], selected: pick };
}

export async function postReviewDue(db: Db, today = todayVN()) {
  const { postReviewDays } = await labSettings(db);
  return addWorkingDays(today, postReviewDays, await holidaysOf(db));
}

/** Ghi kết quả hậu kiểm: Đạt · Có vấn đề → mở sự không phù hợp (O06), rồi xử lý bằng bản thay thế như đã có */
export async function recordPostReview(db: Db, reportId: string, result: "dat" | "co_van_de", note: string, userId: string) {
  const rp = await db.query.report.findFirst({ where: eq(report.id, reportId) });
  if (!rp || rp.postReview !== "cho") throw new LabError("Phiếu không ở danh sách chờ hậu kiểm.");
  if (rp.approvedBy === userId) throw new LabError("Người tự phát hành không tự hậu kiểm phiếu của mình.");
  if (result === "co_van_de" && note.trim().length < 5) throw new LabError("Ghi vấn đề phát hiện (ít nhất 5 ký tự).");
  let ncNo: number | null = null;
  if (result === "co_van_de") {
    const last = (await db.select({ no: nonconformity.no }).from(nonconformity).orderBy(desc(nonconformity.no)).limit(1))[0]?.no ?? 0;
    ncNo = last + 1;
    await db.insert(nonconformity).values({ no: ncNo, title: `Hậu kiểm phát hiện vấn đề – phiếu ${rp.no}`, description: note.trim(), source: "bao_cao", related: { reportIds: [rp.id], sampleIds: [rp.sampleId] }, reportedBy: userId });
  }
  await db.update(report).set({ postReview: result, postReviewBy: userId, postReviewAt: new Date(), postReviewNote: note.trim() || null }).where(eq(report.id, reportId));
  return { no: rp.no, ncNo };
}

/** Chỉ số cho Giám đốc: tỷ lệ tự phát hành, hậu kiểm quá hạn, số phát hiện có vấn đề (theo người, theo tháng) */
export async function postReviewStats(db: Db, month: string, today = todayVN()) {
  const reps = await db.select({ r: report, name: user.name }).from(report).leftJoin(user, eq(user.id, report.approvedBy));
  const inMonth = reps.filter((x) => new Date(x.r.issuedAt.getTime() + 7 * 3600_000).toISOString().slice(0, 7) === month);
  const by = new Map<string, { name: string; total: number; self: number; overdue: number; problems: number }>();
  for (const x of inMonth) {
    const k = x.r.approvedBy;
    const v = by.get(k) ?? { name: x.name ?? "", total: 0, self: 0, overdue: 0, problems: 0 };
    v.total++;
    if (x.r.selfIssued) v.self++;
    if (x.r.postReview === "cho" && x.r.postReviewDue && x.r.postReviewDue < today) v.overdue++;
    if (x.r.postReview === "co_van_de") v.problems++;
    by.set(k, v);
  }
  return [...by.values()];
}

/* ===================== TẠM DỪNG / TIẾP TỤC (6.2) ===================== */
type PauseInput = { code: PauseCode; note?: string | null; watcherId: string | null; reviewOn?: string | null; equipmentId?: string | null };

/** Tạm dừng các việc ở bước ①②③ (hoặc thuê ngoài chưa có kết quả). Bắt buộc lý do và người theo dõi. */
export async function pauseAssignments(db: Db, ids: string[], p: PauseInput, userId: string, now = new Date()) {
  if (!ids.length) throw new LabError("Chọn việc cần tạm dừng.");
  if (!(p.code in PAUSE_REASONS)) throw new LabError("Chọn lý do tạm dừng.");
  const watcherId = p.code === "khac" ? p.watcherId ?? userId : p.watcherId;
  if (!watcherId && p.code !== "cho_dong_y_thu_lai") throw new LabError("Chọn người theo dõi.");
  if (p.code === "khac" && !p.note?.trim()) throw new LabError("Ghi rõ lý do tạm dừng.");
  if (p.reviewOn && !/^\d{4}-\d{2}-\d{2}$/.test(p.reviewOn)) throw new LabError("Ngày hẹn xem lại không hợp lệ.");
  const list = await db.select().from(assignment).where(inArray(assignment.id, ids));
  const ok = list.filter((a) => PAUSABLE.includes(a.status) && !a.pause);
  if (!ok.length) throw new LabError("Không có việc nào tạm dừng được (chỉ dừng việc chưa có kết quả và chưa dừng).");
  for (const a of ok) {
    const info: PauseInfo = { code: p.code, label: PAUSE_REASONS[p.code].label, note: p.note?.trim() || null, watcherId, since: now.toISOString(), reviewOn: p.reviewOn || null, byId: userId, equipmentId: p.equipmentId ?? null, running: a.status === "dang_chuan_bi" };
    await db.update(assignment).set({ pause: info }).where(eq(assignment.id, a.id));
  }
  for (const s of new Set(ok.map((a) => a.sampleId))) await refreshSampleStatus(db, s);
  return { paused: ok.map((a) => a.id), skipped: list.length - ok.length };
}

/** Tạm dừng cả mẫu / cả phiếu yêu cầu = mọi việc còn dừng được */
export async function pauseSample(db: Db, sampleId: string, p: PauseInput, userId: string, now = new Date()) {
  const ids = (await db.select({ id: assignment.id }).from(assignment).where(and(eq(assignment.sampleId, sampleId), inArray(assignment.status, PAUSABLE), isNull(assignment.pause)))).map((x) => x.id);
  return pauseAssignments(db, ids, p, userId, now);
}
export async function pauseRequest(db: Db, requestId: string, p: PauseInput, userId: string, now = new Date()) {
  const ids = (await db.select({ id: assignment.id }).from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).where(and(eq(sample.requestId, requestId), inArray(assignment.status, PAUSABLE), isNull(assignment.pause)))).map((x) => x.id);
  return pauseAssignments(db, ids, p, userId, now);
}

/**
 * Tiếp tục: việc về đúng bước trước khi dừng (bước không đổi khi dừng); hạn lùi = số ngày làm việc đã dừng (S08).
 * Dừng do "chờ đồng ý thử lại" chỉ người có quyền phân công (Trưởng phòng) gỡ được.
 */
export async function resumeAssignments(db: Db, ids: string[], userId: string, opts: { note?: string | null; canApproveRetest?: boolean; now?: Date } = {}) {
  const now = opts.now ?? new Date();
  const holidays = await holidaysOf(db);
  const list = (await db.select().from(assignment).where(inArray(assignment.id, ids))).filter((a) => a.pause);
  if (!list.length) throw new LabError("Không có việc nào đang tạm dừng.");
  const today = new Date(now.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
  const warnings: string[] = [];
  const done: { id: string; days: number }[] = [];
  for (const a of list) {
    const p = a.pause as PauseInfo;
    if (p.code === "cho_dong_y_thu_lai" && !opts.canApproveRetest) throw new LabError("Thử thêm lần vượt giới hạn cần Trưởng phòng (quyền phân công) đồng ý.");
    const sinceDay = new Date(new Date(p.since).getTime() + 7 * 3600_000).toISOString().slice(0, 10);
    const days = workingDaysBetween(sinceDay, today, holidays);
    const shift = (d: string | null) => (d && days ? addWorkingDays(d, days, holidays) : d);
    if (p.running) warnings.push(`Việc đang chuẩn bị khi dừng – thời gian ngâm/sấy vẫn chạy; kiểm tra có vượt giới hạn của phương pháp không (ghi sai lệch nếu có).`);
    await db.update(assignment).set({ pause: null, pausedDays: a.pausedDays + days, expectedOn: shift(a.expectedOn), dueOn: shift(a.dueOn) }).where(eq(assignment.id, a.id));
    done.push({ id: a.id, days });
  }
  const samples = [...new Set(list.map((a) => a.sampleId))];
  for (const s of samples) await refreshSampleStatus(db, s);
  const reqs = await db.select({ r: sample.requestId }).from(sample).where(inArray(sample.id, samples));
  for (const r of new Set(reqs.map((x) => x.r))) await refreshRequestDue(db, r);
  void userId;
  return { resumed: done, warnings: [...new Set(warnings)] };
}

/** Việc đang chờ một thiết bị: việc ①–③ của phép thử từng dùng thiết bị đó (theo các phiên thử đã ghi) */
export async function assignmentsWaitingFor(db: Db, equipmentId: string) {
  const sess = await db.select({ formCode: testSession.formCode, equipment: testSession.equipment }).from(testSession);
  const forms = [...new Set(sess.filter((x) => x.formCode && (x.equipment as { id: string }[]).some((e) => e.id === equipmentId)).map((x) => x.formCode!))];
  if (!forms.length) return [];
  return db.select().from(assignment).where(and(inArray(assignment.formCode, forms), inArray(assignment.status, ["cho_chuan_bi", "dang_chuan_bi", "den_han"]), isNull(assignment.pause)));
}
/** X03 – Máy hỏng: một thao tác dừng mọi việc đang chờ thiết bị đó */
export async function pauseByEquipment(db: Db, equipmentId: string, watcherId: string, note: string | null, userId: string, now = new Date()) {
  const list = await assignmentsWaitingFor(db, equipmentId);
  if (!list.length) return { paused: [], skipped: 0 };
  return pauseAssignments(db, list.map((a) => a.id), { code: "thiet_bi", note, watcherId, equipmentId }, userId, now);
}
/** Thiết bị dùng lại được: "Tiếp tục N việc đang chờ máy …?" */
export async function pausedForEquipment(db: Db, equipmentId: string) {
  return (await db.select().from(assignment).where(isNotNull(assignment.pause))).filter((a) => (a.pause as PauseInfo | null)?.equipmentId === equipmentId);
}
export async function resumeByEquipment(db: Db, equipmentId: string, userId: string, now = new Date()) {
  const list = await pausedForEquipment(db, equipmentId);
  if (!list.length) return { resumed: [], warnings: [] };
  return resumeAssignments(db, list.map((a) => a.id), userId, { now });
}

/**
 * M13 – Báo hỏng / Ngừng dùng thiết bị (X03, S14): đổi trạng thái thiết bị + tạm dừng MỘT LẦN mọi việc đang chờ máy đó
 * (lý do "Thiết bị hỏng", người theo dõi điền sẵn). Mẻ thử mới sẽ không chọn được máy này.
 */
export async function reportEquipmentDown(db: Db, equipmentId: string, d: { kind: "hong" | "tam_ngung"; note?: string | null; watcherId: string }, userId: string, now = new Date()) {
  const e = await db.query.equipment.findFirst({ where: eq(equipment.id, equipmentId) });
  if (!e) throw new LabError("Không tìm thấy thiết bị.");
  if (e.status !== "dang_dung") throw new LabError("Thiết bị đã ở trạng thái ngừng dùng.");
  await db.update(equipment).set({ status: d.kind, updatedAt: now }).where(eq(equipment.id, equipmentId));
  const label = d.kind === "hong" ? "Hỏng" : "Ngừng dùng";
  const r = await pauseByEquipment(db, equipmentId, d.watcherId, `${e.code} ${label.toLowerCase()}${d.note?.trim() ? `: ${d.note.trim()}` : ""}`, userId, now);
  return { equipment: e, before: e.status, paused: r.paused };
}
/** Dùng lại được (sửa xong / hiệu chuẩn lại): đổi trạng thái; tùy chọn tiếp tục các việc đang chờ (hạn lùi theo số ngày dừng) */
export async function equipmentBackInUse(db: Db, equipmentId: string, resume: boolean, userId: string, now = new Date()) {
  const e = await db.query.equipment.findFirst({ where: eq(equipment.id, equipmentId) });
  if (!e) throw new LabError("Không tìm thấy thiết bị.");
  if (e.status === "dang_dung") throw new LabError("Thiết bị đang dùng.");
  if (e.status === "thanh_ly") throw new LabError("Thiết bị đã thanh lý – không dùng lại.");
  await db.update(equipment).set({ status: "dang_dung", updatedAt: now }).where(eq(equipment.id, equipmentId));
  const r = resume ? await resumeByEquipment(db, equipmentId, userId, now) : { resumed: [], warnings: [] as string[] };
  return { equipment: e, before: e.status, ...r };
}

/** Việc dừng quá ngưỡng (mặc định 3 ngày làm việc) – nhắc người theo dõi và Trưởng phòng (đỏ) */
export async function longPaused(db: Db, today = todayVN()) {
  const { pauseRemindDays } = await labSettings(db);
  const holidays = await holidaysOf(db);
  const rows = await db.select({ a: assignment, code: sample.code, reqNo: request.no }).from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(request, eq(request.id, sample.requestId)).where(inArray(assignment.status, PAUSABLE));
  return rows.filter((x) => {
    const p = x.a.pause as PauseInfo | null;
    if (!p) return false;
    const since = new Date(new Date(p.since).getTime() + 7 * 3600_000).toISOString().slice(0, 10);
    return workingDaysBetween(since, today, holidays) > pauseRemindDays || (!!p.reviewOn && p.reviewOn <= today);
  });
}

/* ===================== BÁO SỚM THIẾU NGƯỜI KIỂM (6.9.2, K-03, O02) ===================== */
/**
 * Giao việc cho X: nếu X là người duy nhất có quyền kiểm (soát xét) mà X không có quyền Làm trọn → "việc này sẽ cần Giám đốc kiểm".
 */
export async function reviewerWarning(db: Db, technicianId: string, groupNo: number, today = todayVN()): Promise<string | null> {
  const users = await db.select({ id: user.id }).from(user);
  const reviewers: string[] = [];
  for (const u of users) if ((await getAccess(db, u.id)).permissions.has("ket_qua.soat_xet")) reviewers.push(u.id);
  if (reviewers.some((id) => id !== technicianId)) return null;
  if (await activeGrant(db, technicianId, groupNo, today)) return null;
  return "Không còn ai khác có quyền kiểm việc của người này – việc sẽ cần Giám đốc kiểm (hoặc cấp quyền “Làm trọn quy trình”, hoặc ủy quyền).";
}
