"use server";
/** Đợt nhận (M11): tạo đợt nhiều phiếu, thêm nhóm, nhận mẫu tất cả, thu tiền gộp. Quyền kiểm ở máy chủ; mọi thay đổi ghi audit(). */
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { audit, checkPermission } from "@/lib/dal";
import { LabError, todayVN } from "@/lib/lab-core";
import { capabilityReview } from "@/lib/b13-core";
import { addNote } from "@/lib/activity-core";
import { addGroupToBatch, batchPayment, confirmBatch, createIntakeBatch } from "@/lib/intake-core";
import type { ActionResult } from "@/components/action-form";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const lab = (e: unknown): ActionResult => {
  if (e instanceof LabError) return { error: e.message };
  throw e;
};

export async function createBatchAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  let id: string;
  try {
    const groupNos = fd.getAll("groupNo").map(Number);
    const r = await createIntakeBatch(db, { customerId: s(fd, "customerId"), project: s(fd, "project"), groupNos, receivedOn: s(fd, "receivedOn"), channel: s(fd, "channel"), purpose: s(fd, "purpose") || null }, c.user.id);
    await audit(c.user, { action: "tao_dot_nhan", entity: "dot_nhan", entityId: r.batch.id, after: { ma: r.batch.code, congTrinh: r.batch.project, soPhieu: r.requestIds.length, nhom: groupNos } });
    for (const rid of r.requestIds) await audit(c.user, { action: "tao_phieu_yc", entity: "phieu_yc", entityId: rid, after: { dotNhan: r.batch.code } });
    id = r.batch.id;
  } catch (e) { return lab(e); }
  redirect(`/tiep-nhan/dot/${id}`);
}

export async function addGroupAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const groupNo = Number(s(fd, "groupNo"));
  if (!Number.isInteger(groupNo) || groupNo < 1) return { error: "Chọn nhóm vật liệu." };
  try {
    const rid = await addGroupToBatch(db, s(fd, "batchId"), groupNo, c.user.id);
    await audit(c.user, { action: "tao_phieu_yc", entity: "phieu_yc", entityId: rid, after: { dotNhan: s(fd, "batchId"), nhom: groupNo } });
  } catch (e) { return lab(e); }
  refresh();
  return { ok: "Đã thêm nhóm – khai mẫu và chỉ tiêu ở phiếu mới." };
}

/** Nhận mẫu tất cả: phiếu có vấn đề năng lực chưa ghi cách xử lý thì để lại (mở phiếu đó để ghi), phiếu khác vẫn nhận */
export async function confirmBatchAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const today = todayVN();
  try {
    const r = await confirmBatch(db, s(fd, "batchId"), c.user.id, {
      allowShort: fd.get("allowShort") === "on",
      precheck: async (req) => ((await capabilityReview(db, req.id, today)).some((i) => i.level === "canh_bao") && !req.capabilityNote ? "Có vấn đề về năng lực – mở phiếu này để ghi cách xử lý đã thống nhất với khách rồi nhận." : null),
    });
    for (const x of r.ok) {
      await audit(c.user, { action: "xac_nhan_tiep_nhan", entity: "phieu_yc", entityId: x.id, after: { no: x.no, dotNhan: s(fd, "batchId") }, reason: fd.get("allowShort") === "on" ? "Nhận thiếu mẫu – khách đồng ý" : null });
      if (x.warnings.length) await addNote(db, { entity: "request", entityId: x.id, body: `⚠ Cảnh báo lúc nhận mẫu: ${x.warnings.join(" · ")}`, userId: c.user.id });
    }
    refresh();
    if (!r.ok.length) return { error: `Chưa nhận được phiếu nào: ${r.errors.map((e) => `nhóm ${e.groupNo} – ${e.message}`).join(" | ")}` };
    return { ok: `Đã nhận ${r.ok.length} phiếu: ${r.ok.map((x) => x.no).join(", ")}. In tem tất cả ở nút “In tem cả đợt”.${r.errors.length ? ` ⚠ ${r.errors.length} phiếu chưa nhận: ${r.errors.map((e) => `nhóm ${e.groupNo} – ${e.message}`).join(" | ")}` : ""}` };
  } catch (e) { return lab(e); }
}

export async function batchPaymentAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tai_chinh.cong_no");
  if ("error" in c) return c;
  const raw = s(fd, "amount").replace(/[.\s,đ]/g, "");
  if (!/^\d+$/.test(raw)) return { error: "Số tiền không hợp lệ (ví dụ 3.200.000)." };
  try {
    const r = await batchPayment(db, s(fd, "batchId"), { amount: Number(raw), paidOn: s(fd, "paidOn"), method: s(fd, "method"), note: s(fd, "note") || null }, c.user.id);
    for (const p of r.parts) await audit(c.user, { action: "thu_tien", entity: "phieu_yc", entityId: p.requestId, after: { amount: p.amount, paidOn: r.paidOn, method: r.method, dotNhan: r.code } });
    refresh();
    return { ok: `Đã ghi thu ${Number(raw).toLocaleString("vi-VN")} đ, chia vào ${r.parts.length} phiếu: ${r.parts.map((p) => `${p.no} ${p.amount.toLocaleString("vi-VN")} đ`).join(" · ")}.` };
  } catch (e) { return lab(e); }
}
