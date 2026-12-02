"use server";

import { and, eq, inArray, isNull } from "drizzle-orm";
import { refresh } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { db } from "@/db/client";
import { appMeta, report, rolePermission, sample } from "@/db/schema";
import { audit, checkPermission } from "@/lib/dal";
import { storeFile } from "@/lib/files";
import { renderReportPdf } from "@/lib/pdf/report-pdf";
import { LabError } from "@/lib/lab-core";
import { PROGRESS_KEY, acceptReview, approverTitle, issueMany, markReportSent, markReportsSent, reopenForReplacement, returnForRework } from "@/lib/report-core";
import { writeAudit } from "@/lib/rbac-core";
import type { ActionResult } from "@/components/action-form";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const lab = (e: unknown): ActionResult => {
  if (e instanceof LabError) return { error: e.message };
  throw e;
};

export async function acceptReviewAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.soat_xet");
  if ("error" in c) return c;
  const ids = fd.getAll("sampleId").map(String).slice(0, 200);
  if (!ids.length) return { error: "Chọn mẫu." };
  const ack = fd.get("ack") === "on";
  let ok = 0;
  const errs: string[] = [];
  for (const id of ids) {
    try {
      await acceptReview(db, id, c.user.id, ack);
      await audit(c.user, { action: "soat_xet", entity: "mau", entityId: id, after: { chapNhan: true, k09: ack } });
      ok++;
    } catch (e) {
      if (e instanceof LabError) errs.push(e.message); else throw e;
    }
  }
  refresh();
  if (!ok) return { error: errs[0] ?? "Không chấp nhận được." };
  return { ok: `Đã chấp nhận ${ok} mẫu – chuyển Giám đốc duyệt.${errs.length ? ` ${errs.length} mẫu chưa được: ${errs[0]}` : ""}` };
}

export async function returnAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.soat_xet");
  if ("error" in c) return c;
  const ids = fd.getAll("assignmentId").map(String);
  if (!ids.length) return { error: "Chọn chỉ tiêu cần trả lại." };
  try {
    await returnForRework(db, ids, s(fd, "note"), c.user.id);
    await audit(c.user, { action: "tra_lai_tnv", entity: "chi_dinh_thu", entityId: ids[0], after: { ids }, reason: s(fd, "note") });
  } catch (e) { return lab(e); }
  refresh();
  return { ok: "Đã trả lại thử nghiệm viên." };
}

async function titleFor(userId: string, access: { roles: { id: string; via: string }[] }) {
  const direct = access.roles.filter((r) => r.via === "truc_tiep").map((r) => r.id);
  const perms = direct.length ? await db.select().from(rolePermission).where(inArray(rolePermission.roleId, direct)) : [];
  void userId;
  return approverTitle(perms.some((p) => p.permission === "ket_qua.duyet"));
}


/**
 * Duyệt & phát hành hàng loạt (đủ hoặc bổ sung cuối). Mẫu còn việc chưa xong → dùng "Phát hành từng phần" (lý do).
 * Trên 5 phiếu: tạo PDF CHẠY NỀN, có tiến độ "Đang tạo 13/40 phiếu"; một phiếu lỗi không làm hỏng phiếu khác (R04).
 */
export async function approveAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.duyet");
  if ("error" in c) return c;
  const ids = fd.getAll("sampleId").map(String).slice(0, 200);
  if (!ids.length) return { error: "Chọn phiếu cần duyệt." };
  const title = await titleFor(c.user.id, c.user.access);
  const baseUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const approver = { id: c.user.id, name: c.user.name, title };
  const deps = { render: renderReportPdf, store: storeFile, baseUrl };
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const logAll = async (issued: { sampleId: string; no: string; sha256: string }[]) => {
    for (const r of issued) await writeAudit(db, { actorId: c.user.id, actorName: c.user.name, ip, action: "duyet_phat_hanh", entity: "mau", entityId: r.sampleId, after: { phieu: r.no, sha256: r.sha256, chucDanh: title } });
  };
  if (ids.length > 5) {
    const key = PROGRESS_KEY(c.user.id);
    const put = async (v: object) => { const value = JSON.stringify(v); await db.insert(appMeta).values({ key, value }).onConflictDoUpdate({ target: appMeta.key, set: { value } }); };
    await put({ done: 0, total: ids.length, ok: [], errors: [], at: new Date().toISOString() });
    after(async () => {
      const out = await issueMany(db, ids.map((sampleId) => ({ sampleId })), approver, deps, (p) => put({ ...p, at: new Date().toISOString() }));
      await logAll(out.issued);
    });
    return { ok: `Đang tạo ${ids.length} phiếu chạy nền – tải lại trang để xem tiến độ. Bạn làm việc khác được.` };
  }
  const out = await issueMany(db, ids.map((sampleId) => ({ sampleId })), approver, deps);
  await logAll(out.issued);
  refresh();
  if (!out.ok.length) return { error: out.errors[0] ?? "Không duyệt được." };
  return { ok: `Đã phát hành ${out.ok.length} phiếu: ${out.ok.slice(0, 5).join(", ")}${out.ok.length > 5 ? "…" : ""}.${out.errors.length ? ` ${out.errors.length} phiếu chưa duyệt được: ${out.errors[0]}` : ""}` };
}

/** Trả kết quả cho khách: ghi nhận cách gửi (email/tải/in); chưa thu đủ tiền → cảnh báo, phải ghi lý do "Vẫn trả" (R07) */
export async function markSentAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  try {
    const r = await markReportSent(db, s(fd, "reportId"), s(fd, "via"), c.user.id, s(fd, "debtReason") || null);
    await audit(c.user, { action: "tra_ket_qua", entity: "mau", entityId: r.sampleId, after: { phieu: r.no, via: s(fd, "via"), conNo: r.debt || undefined }, reason: r.reason });
    refresh();
    return { ok: `Đã ghi nhận trả kết quả ${r.no}.${r.debt ? " (Vẫn trả khi chưa thu đủ tiền – đã ghi lý do.)" : ""}` };
  } catch (e) { return lab(e); }
}

/** M10 – Trả kết quả: nhiều phiếu một lần, cách trả, người nhận; còn nợ → ghi lý do (R07, S22) */
export async function sendReportsAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  try {
    const r = await markReportsSent(db, fd.getAll("reportId").map(String), { via: s(fd, "via"), userId: c.user.id, reasonIfDebt: s(fd, "debtReason") || null, recipient: s(fd, "recipient") || null });
    for (const x of r.sent) await audit(c.user, { action: "tra_ket_qua", entity: "mau", entityId: x.sampleId, after: { phieu: x.no, via: r.via, nguoiNhan: s(fd, "recipient") || undefined, conNo: x.debt || undefined }, reason: x.reason });
    refresh();
    return { ok: `Đã ghi nhận trả ${r.sent.length} phiếu: ${r.sent.map((x) => x.no).join(", ")}.${r.debt ? " (Vẫn trả khi chưa thu đủ tiền – đã ghi lý do.)" : ""}` };
  } catch (e) { return lab(e); }
}

/** Trả gộp nhiều phiếu yêu cầu (5 · Chờ trả – tick nhiều): mọi phiếu kết quả hiệu lực chưa trả của các phiếu đã chọn */
export async function sendManyAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const reqIds = [...new Set(fd.getAll("requestId").map(String))].slice(0, 100);
  if (!reqIds.length) return { error: "Chọn phiếu cần trả." };
  const reps = await db.select({ id: report.id }).from(report).innerJoin(sample, eq(sample.id, report.sampleId))
    .where(and(inArray(sample.requestId, reqIds), eq(report.status, "hieu_luc"), isNull(report.sentAt)));
  if (!reps.length) return { error: "Các phiếu đã chọn không còn phiếu kết quả nào chưa trả." };
  try {
    const r = await markReportsSent(db, reps.map((x) => x.id), { via: s(fd, "via"), userId: c.user.id, reasonIfDebt: s(fd, "debtReason") || null, recipient: s(fd, "recipient") || null });
    for (const x of r.sent) await audit(c.user, { action: "tra_ket_qua", entity: "mau", entityId: x.sampleId, after: { phieu: x.no, via: r.via, nguoiNhan: s(fd, "recipient") || undefined, conNo: x.debt || undefined, traGop: true }, reason: x.reason });
    refresh();
    return { ok: `Đã ghi nhận trả ${r.sent.length} phiếu kết quả của ${reqIds.length} phiếu yêu cầu.${r.debt ? ` Lưu ý: còn nợ ${r.debt.toLocaleString("vi-VN")} đ.` : ""}` };
  } catch (e) { return lab(e); }
}

export async function reopenAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.ban_thay_the");
  if ("error" in c) return c;
  const sid = s(fd, "sampleId");
  try {
    await reopenForReplacement(db, sid, s(fd, "reason"), fd.getAll("assignmentId").map(String), s(fd, "reportId") || null);
    await audit(c.user, { action: "mo_lai_ban_thay_the", entity: "mau", entityId: sid, reason: s(fd, "reason") });
  } catch (e) { return lab(e); }
  refresh();
  return { ok: "Đã mở lại – sau khi kiểm và duyệt sẽ phát hành bản thay thế (-R)." };
}

