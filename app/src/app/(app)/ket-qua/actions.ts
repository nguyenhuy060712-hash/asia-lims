"use server";

import { eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db/client";
import { report, rolePermission, sample } from "@/db/schema";
import { audit, checkPermission } from "@/lib/dal";
import { storeFile } from "@/lib/files";
import { renderReportPdf } from "@/lib/pdf/report-pdf";
import { LabError, refreshSampleStatus } from "@/lib/lab-core";
import { acceptReview, approverTitle, issueReport, markReportSent, reopenForReplacement, returnForRework } from "@/lib/report-core";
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

export async function approveAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.duyet");
  if ("error" in c) return c;
  const ids = fd.getAll("sampleId").map(String).slice(0, 100);
  if (!ids.length) return { error: "Chọn phiếu cần duyệt." };
  const title = await titleFor(c.user.id, c.user.access);
  const baseUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const done: string[] = [];
  const errs: string[] = [];
  for (const id of ids) {
    try {
      const r = await issueReport(db, id, { id: c.user.id, name: c.user.name, title }, { render: renderReportPdf, store: storeFile, baseUrl });
      await audit(c.user, { action: "duyet_phat_hanh", entity: "mau", entityId: id, after: { phieu: r.no, sha256: r.sha256, chucDanh: title } });
      done.push(r.no);
    } catch (e) {
      if (e instanceof LabError) errs.push(e.message); else throw e;
    }
  }
  refresh();
  if (!done.length) return { error: errs[0] ?? "Không duyệt được." };
  return { ok: `Đã phát hành ${done.length} phiếu: ${done.slice(0, 5).join(", ")}${done.length > 5 ? "…" : ""}.${errs.length ? ` ${errs.length} phiếu chưa duyệt được: ${errs[0]}` : ""}` };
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

export async function reopenAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.ban_thay_the");
  if ("error" in c) return c;
  const sid = s(fd, "sampleId");
  try {
    await reopenForReplacement(db, sid, s(fd, "reason"), fd.getAll("assignmentId").map(String));
    await audit(c.user, { action: "mo_lai_ban_thay_the", entity: "mau", entityId: sid, reason: s(fd, "reason") });
  } catch (e) { return lab(e); }
  refresh();
  return { ok: "Đã mở lại – sau khi soát xét và duyệt sẽ phát hành bản thay thế (-R)." };
}

/** Mẫu lưu: vị trí, hủy mẫu khi hết hạn */
export async function retainAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const sm = await db.query.sample.findFirst({ where: eq(sample.id, s(fd, "sampleId")) });
  if (!sm) return { error: "Không tìm thấy mẫu." };
  if (s(fd, "op") === "dispose") {
    if (sm.disposedAt) return { error: "Mẫu đã hủy." };
    if (sm.retainUntil && sm.retainUntil > new Date().toISOString().slice(0, 10) && fd.get("early") !== "on") return { error: "Chưa hết hạn lưu – tick “Hủy trước hạn” nếu khách đồng ý." };
    await db.update(sample).set({ disposedAt: new Date(), disposedBy: c.user.id }).where(eq(sample.id, sm.id));
    await audit(c.user, { action: "huy_mau_luu", entity: "mau", entityId: sm.id, reason: fd.get("early") === "on" ? "Hủy trước hạn" : null });
  } else {
    await db.update(sample).set({ retainLocation: s(fd, "location") || null }).where(eq(sample.id, sm.id));
    await audit(c.user, { action: "vi_tri_mau_luu", entity: "mau", entityId: sm.id, after: { viTri: s(fd, "location") } });
  }
  refresh();
  return { ok: "Đã cập nhật mẫu lưu." };
}
