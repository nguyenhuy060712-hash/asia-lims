"use server";
/**
 * THAO TÁC THEO VIỆC (Đợt 1 – Tài liệu 09 mục 6, 14): kiểm từng việc, tự kiểm & tự phát hành, bỏ kiểm, yêu cầu thử lại,
 * không thử được, tạm dừng/tiếp tục, phát hành từng phần, hậu kiểm, hạn riêng/ưu tiên, cấp quyền làm trọn, cấu hình A/B.
 * Quyền LUÔN kiểm ở máy chủ; mọi thay đổi ghi audit().
 */
import { eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db/client";
import { appMeta, assignment, request, rolePermission } from "@/db/schema";
import { audit, checkPermission } from "@/lib/dal";
import { storeFile } from "@/lib/files";
import { renderReportPdf } from "@/lib/pdf/report-pdf";
import { LAB_SETTING_DEFAULTS, LabError, PAUSE_REASONS, markNotTestable, requestRetest, setAssignmentDue, setRequestPriority, type PauseCode } from "@/lib/lab-core";
import { approverTitle, checkAssignments, issuePlan, issueReport, partialReasonText, uncheckAssignments } from "@/lib/report-core";
import { SELF_TICKS, grantFullProcess, pauseAssignments, recordPostReview, resumeAssignments, revokeFullProcess } from "@/lib/workflow-core";
import type { ActionResult } from "@/components/action-form";
import { saveUpload } from "@/lib/upload";
import { addNote } from "@/lib/activity-core";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const ids = (fd: FormData, k = "assignmentId") => [...new Set(fd.getAll(k).map(String).filter(Boolean))].slice(0, 300);
const lab = (e: unknown): ActionResult => {
  if (e instanceof LabError) return { error: e.message };
  throw e;
};
/** Lý do phát hành từng phần: chọn sẵn (M8) hoặc ô chữ cũ */
const partialOf = (fd: FormData) => (fd.get("reasonCode") ? partialReasonText(s(fd, "reasonCode"), s(fd, "reasonNote")) : s(fd, "partialReason") || s(fd, "reason"));
const ticksOf = (fd: FormData) => Object.keys(SELF_TICKS).filter((k) => fd.get(`tick_${k}`) === "on");
const baseUrl = () => process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
async function titleFor(access: { roles: { id: string; via: string }[] }) {
  const direct = access.roles.filter((r) => r.via === "truc_tiep").map((r) => r.id);
  const perms = direct.length ? await db.select().from(rolePermission).where(inArray(rolePermission.roleId, direct)) : [];
  return approverTitle(perms.some((p) => p.permission === "ket_qua.duyet"));
}

/** Kiểm các việc đã chọn (④ → ⑤) – người kiểm ≠ người thử việc đó */
export async function checkAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.soat_xet");
  if ("error" in c) return c;
  const list = ids(fd);
  if (!list.length) return { error: "Chọn việc cần kiểm." };
  try {
    const r = await checkAssignments(db, list, c.user.id, { ack: fd.get("ack") === "on" });
    for (const id of list) await audit(c.user, { action: "kiem_viec", entity: "chi_dinh_thu", entityId: id, after: { cach: "thuong", k09: fd.get("ack") === "on" } });
    refresh();
    return { ok: `Đã kiểm ${r.checked} việc.` };
  } catch (e) { return lab(e); }
}

/**
 * Tự kiểm và phát hành (M14, người có quyền "Làm trọn quy trình"): tick 3 ô, chờ tối thiểu, rồi phát hành luôn.
 * Còn việc chưa xong → phải có quyền Phát hành từng phần + lý do.
 */
export async function selfIssueAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.duyet");
  if ("error" in c) return c;
  if (!c.user.access.permissions.has("ket_qua.soat_xet")) return { error: "Bạn chưa có quyền kiểm (soát xét)." };
  const sid = s(fd, "sampleId");
  const ticks = ticksOf(fd);
  try {
    const own = (await db.select().from(assignment).where(eq(assignment.sampleId, sid))).filter((a) => a.status === "da_nhap");
    if (own.length) {
      await checkAssignments(db, own.map((a) => a.id), c.user.id, { selfCheck: { ticks } });
      for (const a of own) await audit(c.user, { action: "tu_kiem", entity: "chi_dinh_thu", entityId: a.id, after: { oDaTick: ticks } });
    }
    const plan = await issuePlan(db, sid);
    if (plan.pending.length && !c.user.access.permissions.has("ket_qua.phat_hanh_tung_phan")) return { error: "Đã tự kiểm. Mẫu còn việc chưa xong – phát hành từng phần cần quyền “Phát hành phiếu từng phần”." };
    const r = await issueReport(db, sid, { id: c.user.id, name: c.user.name, title: await titleFor(c.user.access) }, { render: renderReportPdf, store: storeFile, baseUrl: baseUrl() }, { selfIssue: { ticks }, partialReason: partialOf(fd) || null, overallConclusion: fd.get("overall") === "on" });
    await audit(c.user, { action: r.selfIssued ? "tu_phat_hanh" : "duyet_phat_hanh", entity: "mau", entityId: sid, after: { phieu: r.no, loai: r.kind, sha256: r.sha256, hauKiem: r.postReview?.selected ? r.postReview.reasons : null } });
    refresh();
    return { ok: `Đã phát hành ${r.no}${r.selfIssued ? " (tự kiểm, tự phát hành" + (r.postReview?.selected ? " – phiếu vào danh sách hậu kiểm" : "") + ")" : ""}.` };
  } catch (e) { refresh(); return lab(e); }
}

/** Phát hành từng phần / bổ sung khi còn việc chưa xong (quyền riêng, lý do bắt buộc) */
export async function partialIssueAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.phat_hanh_tung_phan");
  if ("error" in c) return c;
  if (!c.user.access.permissions.has("ket_qua.duyet")) return { error: "Bạn chưa có quyền duyệt phát hành." };
  const sid = s(fd, "sampleId");
  try {
    const r = await issueReport(db, sid, { id: c.user.id, name: c.user.name, title: await titleFor(c.user.access) }, { render: renderReportPdf, store: storeFile, baseUrl: baseUrl() }, { partialReason: partialOf(fd), assignmentIds: ids(fd).length ? ids(fd) : undefined });
    await audit(c.user, { action: "phat_hanh_tung_phan", entity: "mau", entityId: sid, after: { phieu: r.no, loai: r.kind, sha256: r.sha256 }, reason: partialOf(fd) });
    refresh();
    return { ok: `Đã phát hành ${r.no} (${r.kind === "bo_sung" ? "bổ sung" : "từng phần"}).` };
  } catch (e) { return lab(e); }
}

/**
 * Hộp thoại phát hành (M8): một mẫu – đủ thì duyệt phát hành (kết luận chung tùy chọn); còn việc chưa xong thì phát hành
 * từng phần (quyền riêng + lý do chọn sẵn). Bốn mắt, chốt kỹ thuật kiểm trong issueReport.
 */
export async function issueDialogAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.duyet");
  if ("error" in c) return c;
  const sid = s(fd, "sampleId");
  try {
    const plan = await issuePlan(db, sid);
    const reason = plan.pending.length ? partialOf(fd) : null;
    if (plan.pending.length && !c.user.access.permissions.has("ket_qua.phat_hanh_tung_phan")) return { error: "Mẫu còn việc chưa xong – phát hành từng phần cần quyền “Phát hành phiếu từng phần” (mặc định Giám đốc). Hoặc chọn “Chờ đủ”." };
    const r = await issueReport(db, sid, { id: c.user.id, name: c.user.name, title: await titleFor(c.user.access) }, { render: renderReportPdf, store: storeFile, baseUrl: baseUrl() }, { partialReason: reason, overallConclusion: fd.get("overall") === "on" });
    await audit(c.user, { action: r.kind === "du" || !plan.pending.length ? "duyet_phat_hanh" : "phat_hanh_tung_phan", entity: "mau", entityId: sid, after: { phieu: r.no, loai: r.kind, sha256: r.sha256 }, reason });
    refresh();
    return { ok: `Đã phát hành ${r.no}${plan.pending.length ? " (từng phần – phần còn lại ra phiếu bổ sung)" : ""}.` };
  } catch (e) { return lab(e); }
}

export async function uncheckAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.soat_xet");
  if ("error" in c) return c;
  try {
    await uncheckAssignments(db, ids(fd), s(fd, "reason"), c.user.id);
    for (const id of ids(fd)) await audit(c.user, { action: "bo_kiem", entity: "chi_dinh_thu", entityId: id, reason: s(fd, "reason") });
  } catch (e) { return lab(e); }
  refresh();
  return { ok: "Đã bỏ kiểm – việc về “Có kết quả”." };
}

export async function retestRequestAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.soat_xet");
  if ("error" in c) return c;
  try {
    const r = await requestRetest(db, s(fd, "assignmentId"), s(fd, "reason"), c.user.id);
    await audit(c.user, { action: "yeu_cau_thu_lai", entity: "chi_dinh_thu", entityId: s(fd, "assignmentId"), after: { lanMoi: r.id, tamDung: r.paused }, reason: s(fd, "reason") });
    refresh();
    return { ok: `Đã tạo lần thử mới${r.paused ? " – đang tạm dừng (thiếu mẫu dự phòng hoặc vượt giới hạn số lần thử)" : ""}.` };
  } catch (e) { return lab(e); }
}

export async function notTestableAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.nhap");
  if ("error" in c) return c;
  try {
    const r = await markNotTestable(db, s(fd, "assignmentId"), s(fd, "reason"), c.user.id);
    await audit(c.user, { action: "khong_thu_duoc", entity: "chi_dinh_thu", entityId: s(fd, "assignmentId"), after: { lanMoi: r.id, tamDung: r.paused }, reason: s(fd, "reason") });
    refresh();
    return { ok: `Đã ghi “Không thử được”; tạo lần thử mới${r.paused ? " (tạm dừng – chờ mẫu/đồng ý)" : " bằng mẫu dự phòng"}.` };
  } catch (e) { return lab(e); }
}

/** Tạm dừng – chờ … (M9 tối thiểu) */
export async function pauseAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.tam_dung");
  if ("error" in c) return c;
  const code = s(fd, "code") as PauseCode;
  if (!(code in PAUSE_REASONS)) return { error: "Chọn lý do tạm dừng." };
  try {
    const r = await pauseAssignments(db, ids(fd), { code, note: s(fd, "note") || null, watcherId: s(fd, "watcherId") || null, reviewOn: s(fd, "reviewOn") || null }, c.user.id);
    for (const id of r.paused) await audit(c.user, { action: "tam_dung", entity: "chi_dinh_thu", entityId: id, after: { lyDo: PAUSE_REASONS[code].label, nguoiTheoDoi: s(fd, "watcherId"), henXemLai: s(fd, "reviewOn") || null }, reason: s(fd, "note") || null });
    // M9 – đính kèm (email khách, ảnh): lưu vào mẫu của việc đầu tiên, hiện trong nhật ký
    const f = fd.get("file");
    if (f instanceof File && f.size && r.paused[0]) {
      const a = await db.query.assignment.findFirst({ where: eq(assignment.id, r.paused[0]) });
      const fileId = await saveUpload(fd, "sample", a!.sampleId, c.user);
      if (fileId) await addNote(db, { entity: "sample", entityId: a!.sampleId, body: `Tạm dừng ${r.paused.length} việc – ${PAUSE_REASONS[code].label}${s(fd, "note") ? `: ${s(fd, "note")}` : ""}`, attachmentId: fileId, userId: c.user.id });
    }
    refresh();
    return { ok: `Đã tạm dừng ${r.paused.length} việc${r.skipped ? ` (${r.skipped} việc không dừng được: đã có kết quả hoặc đang dừng)` : ""}. Đồng hồ trễ hạn dừng lại.` };
  } catch (e) { return lab(e); }
}

export async function resumeAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.tam_dung");
  if ("error" in c) return c;
  try {
    const r = await resumeAssignments(db, ids(fd), c.user.id, { note: s(fd, "note") || null, canApproveRetest: c.user.access.permissions.has("thu_nghiem.phan_cong") });
    for (const x of r.resumed) await audit(c.user, { action: "tiep_tuc", entity: "chi_dinh_thu", entityId: x.id, after: { soNgayDung: x.days }, reason: s(fd, "note") || null });
    refresh();
    const days = Math.max(0, ...r.resumed.map((x) => x.days));
    return { ok: `Đã tiếp tục ${r.resumed.length} việc${days ? ` – hạn lùi ${days} ngày làm việc (báo khách nếu cần)` : ""}.${r.warnings.length ? " ⚠ " + r.warnings.join(" ") : ""}` };
  } catch (e) { return lab(e); }
}

/** N11 – hạn riêng từng việc; N10 – Gấp */
export async function dueAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  try {
    const r = await setAssignmentDue(db, s(fd, "assignmentId"), s(fd, "dueOn") || null, s(fd, "reason"));
    await audit(c.user, { action: "doi_han_viec", entity: "chi_dinh_thu", entityId: s(fd, "assignmentId"), before: { han: r.before }, after: { han: r.after }, reason: s(fd, "reason") });
  } catch (e) { return lab(e); }
  refresh();
  return { ok: "Đã đổi hạn của việc." };
}
export async function priorityAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const rid = s(fd, "requestId");
  const p = s(fd, "priority") === "gap" ? "gap" : "thuong";
  const r = await db.query.request.findFirst({ where: eq(request.id, rid) });
  if (!r) return { error: "Không tìm thấy phiếu." };
  await setRequestPriority(db, rid, p);
  await audit(c.user, { action: "uu_tien", entity: "phieu_yc", entityId: rid, before: { uuTien: r.priority }, after: { uuTien: p } });
  refresh();
  return { ok: p === "gap" ? "Đã gắn nhãn Gấp – ưu tiên trên mọi danh sách." : "Đã bỏ nhãn Gấp." };
}

/** Gắn / bỏ nhãn Gấp cho nhiều phiếu một lần (danh sách phiếu – tick nhiều) */
async function priorityMany(fd: FormData, p: "gap" | "thuong"): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const ids = [...new Set(fd.getAll("id").map(String).filter(Boolean))].slice(0, 100);
  if (!ids.length) return { error: "Chưa chọn phiếu nào." };
  const rows = await db.select({ id: request.id, no: request.no, priority: request.priority, status: request.status }).from(request).where(inArray(request.id, ids));
  const todo = rows.filter((r) => r.status === "da_tiep_nhan" && r.priority !== p);
  for (const r of todo) {
    await setRequestPriority(db, r.id, p);
    await audit(c.user, { action: "uu_tien", entity: "phieu_yc", entityId: r.id, before: { uuTien: r.priority }, after: { uuTien: p } });
  }
  refresh();
  const skipped = rows.length - todo.length;
  return { ok: `${p === "gap" ? "Đã gắn nhãn Gấp" : "Đã bỏ nhãn Gấp"} cho ${todo.length} phiếu.${skipped ? ` Bỏ qua ${skipped} phiếu (nháp, đã hủy hoặc đã như vậy).` : ""}` };
}
export async function urgentManyAction(_: ActionResult, fd: FormData) { return priorityMany(fd, "gap"); }
export async function normalManyAction(_: ActionResult, fd: FormData) { return priorityMany(fd, "thuong"); }

/** Hậu kiểm (M15) */
export async function postReviewAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("chat_luong.hau_kiem");
  if ("error" in c) return c;
  const result = s(fd, "result") === "co_van_de" ? "co_van_de" : "dat";
  try {
    const r = await recordPostReview(db, s(fd, "reportId"), result, s(fd, "note"), c.user.id);
    await audit(c.user, { action: "hau_kiem", entity: "phieu_kq", entityId: s(fd, "reportId"), after: { phieu: r.no, ketQua: result, khongPhuHop: r.ncNo }, reason: s(fd, "note") || null });
    refresh();
    return { ok: result === "dat" ? `Hậu kiểm ${r.no}: Đạt.` : `Đã mở sự không phù hợp số ${r.ncNo} cho ${r.no} – xử lý bằng bản thay thế nếu cần.` };
  } catch (e) { return lab(e); }
}

/** M16 – Cấp / thu hồi quyền "Làm trọn quy trình" (Giám đốc) */
export async function grantAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.cap_lam_tron");
  if ("error" in c) return c;
  const groups = fd.get("allGroups") === "on" ? null : fd.getAll("groupNo").map(Number).filter((n) => Number.isInteger(n) && n > 0);
  if (groups && !groups.length) return { error: "Chọn nhóm vật liệu hoặc tick “Mọi nhóm”." };
  try {
    const g = await grantFullProcess(db, { userId: s(fd, "userId"), groupNos: groups, fromOn: s(fd, "fromOn"), toOn: s(fd, "toOn") || null, reason: s(fd, "reason") }, c.user.id);
    await audit(c.user, { action: "cap_lam_tron", entity: "nguoi_dung", entityId: s(fd, "userId"), after: { nhom: g.groupNos ?? "mọi nhóm", tu: g.fromOn, den: g.toOn }, reason: g.reason });
  } catch (e) { return lab(e); }
  refresh();
  return { ok: "Đã cấp quyền “Làm trọn quy trình”." };
}
export async function revokeGrantAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.cap_lam_tron");
  if ("error" in c) return c;
  try {
    const g = await revokeFullProcess(db, s(fd, "grantId"), s(fd, "reason"), c.user.id);
    await audit(c.user, { action: "thu_hoi_lam_tron", entity: "nguoi_dung", entityId: g.userId, before: { nhom: g.groupNos ?? "mọi nhóm", den: g.toOn }, reason: s(fd, "reason") });
  } catch (e) { return lab(e); }
  refresh();
  return { ok: "Đã thu hồi – từ giờ không tự kiểm được nữa; phiếu đã phát hành giữ nguyên." };
}

/** Cấu hình chung phần thí nghiệm: cách kiểm A/B chỉ người có quyền riêng (Giám đốc) đổi */
export async function labSettingsAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.duyet");
  if ("error" in c) return c;
  const vals: Record<string, string> = {};
  const lim: Record<string, [number, number]> = { nguong_nhac_tam_dung: [1, 30], gioi_han_thu_lai: [1, 10], cho_tu_kiem_phut: [0, 60], ty_le_hau_kiem: [0, 100], han_hau_kiem: [1, 30] };
  for (const [k, [mn, mx]] of Object.entries(lim)) {
    const n = Number(s(fd, k).replace(",", "."));
    if (!Number.isFinite(n) || n < mn || n > mx) return { error: `Giá trị “${k}” phải từ ${mn} đến ${mx}.` };
    vals[k] = String(n);
  }
  if (c.user.access.permissions.has("ket_qua.cach_kiem")) vals.cach_kiem = s(fd, "cach_kiem") === "B" ? "B" : "A";
  const before = await db.select().from(appMeta).where(inArray(appMeta.key, Object.keys(LAB_SETTING_DEFAULTS)));
  for (const [key, value] of Object.entries(vals)) await db.insert(appMeta).values({ key, value }).onConflictDoUpdate({ target: appMeta.key, set: { value } });
  await audit(c.user, { action: "cau_hinh_thi_nghiem", entity: "he_thong", before: Object.fromEntries(before.map((b) => [b.key, b.value])), after: vals });
  refresh();
  return { ok: "Đã lưu. Việc đã kiểm trước khi đổi cách kiểm giữ nguyên." };
}

