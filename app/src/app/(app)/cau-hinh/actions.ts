"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { configVersion, verificationItem } from "@/db/schema";
import { audit, checkPermission } from "@/lib/dal";
import { todayVN } from "@/lib/catalog-core";
import { ConfigFlowError, approveConfig, contextFor, draftFrom, returnConfig, sanitizeRequirementSet, submitConfig } from "@/lib/config-core";
import { runForm, type RunOut } from "@/engine/run";
import type { FormSpec, RequirementSet } from "@/engine/types";
import type { ActionResult } from "@/components/action-form";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const flowErr = (e: unknown): ActionResult => {
  if (e instanceof ConfigFlowError) return { error: e.message };
  throw e;
};

/** Sửa bảng mức yêu cầu: bản đang dùng → tạo bản nháp mới; bản nháp → sửa trực tiếp */
export async function saveRequirementAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("cau_hinh.sua_bang");
  if ("error" in c) return c;
  const id = s(fd, "id");
  const row = await db.query.configVersion.findFirst({ where: eq(configVersion.id, id) });
  if (!row || row.kind !== "muc_yeu_cau") return { error: "Không tìm thấy bộ mức yêu cầu." };
  if (row.status === "cho_duyet") return { error: "Bản này đang chờ duyệt – không sửa được." };
  const changeNote = s(fd, "changeNote");
  if (!changeNote) return { error: "Ghi lý do / căn cứ thay đổi (ví dụ: theo QCVN 16:2026 Bảng …)." };
  let parsed: unknown;
  try { parsed = JSON.parse(s(fd, "content")); } catch { return { error: "Dữ liệu không hợp lệ." }; }
  const r = sanitizeRequirementSet(row.content as RequirementSet, parsed);
  if (r.error) return { error: r.error };
  try {
    const d = await draftFrom(db, id, c.user.id, r.value, changeNote);
    await audit(c.user, { action: "sua_cau_hinh", entity: "cau_hinh", entityId: d.id, before: row.content, after: r.value, reason: changeNote });
    if (d.created) redirect(`/cau-hinh/${d.id}`);
  } catch (e) { return flowErr(e); }
  refresh();
  return { ok: "Đã lưu bản nháp. Chạy ca kiểm tra rồi trình duyệt." };
}

export async function newDraftAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("cau_hinh.sua_bang");
  if ("error" in c) return c;
  let target = "";
  try {
    const d = await draftFrom(db, s(fd, "id"), c.user.id, undefined, s(fd, "changeNote") || undefined);
    await audit(c.user, { action: "sua_cau_hinh", entity: "cau_hinh", entityId: d.id, after: { taoBanNhap: d.version } });
    target = d.id;
  } catch (e) { return flowErr(e); }
  redirect(`/cau-hinh/${target}`);
}

export async function submitConfigAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("cau_hinh.sua_bang");
  if ("error" in c) return c;
  const id = s(fd, "id");
  try {
    const r = await submitConfig(db, id, c.user.id);
    await audit(c.user, { action: "trinh_cau_hinh", entity: "cau_hinh", entityId: id, after: r.report });
  } catch (e) { return flowErr(e); }
  refresh();
  return { ok: "Đã trình Giám đốc duyệt." };
}

export async function approveConfigAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("cau_hinh.duyet");
  if ("error" in c) return c;
  const id = s(fd, "id");
  try {
    const r = await approveConfig(db, id, c.user.id, s(fd, "note") || null, s(fd, "effectiveFrom") || null);
    await audit(c.user, { action: "duyet_cau_hinh", entity: "cau_hinh", entityId: id, before: { status: r.before.status }, after: { status: r.pending ? "cho_hieu_luc" : "phat_hanh", hieuLucTu: r.effectiveFrom, thayThe: r.replaced }, reason: s(fd, "note") || null });
    refresh();
    return { ok: r.pending ? `Đã duyệt – hiệu lực từ ${r.effectiveFrom.split("-").reverse().join("/")}; đến ngày đó phiên bản đang dùng vẫn giữ nguyên.` : "Đã duyệt – phiên bản này bắt đầu được dùng từ hôm nay." };
  } catch (e) { return flowErr(e); }
}

export async function returnConfigAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("cau_hinh.duyet");
  if ("error" in c) return c;
  const id = s(fd, "id");
  try {
    await returnConfig(db, id, s(fd, "note"));
    await audit(c.user, { action: "tra_lai_cau_hinh", entity: "cau_hinh", entityId: id, reason: s(fd, "note") });
  } catch (e) { return flowErr(e); }
  refresh();
  return { ok: "Đã trả lại người soạn." };
}

/** Thử tính với số liệu tự nhập – không lưu gì */
export async function trialRunAction(id: string, sample: Record<string, number | string | null>, inputs: Record<string, (number | null)[] | number | string | null>): Promise<RunOut | { error: string }> {
  const c = await checkPermission("cau_hinh.xem");
  if ("error" in c) return c;
  const row = await db.query.configVersion.findFirst({ where: eq(configVersion.id, id) });
  if (!row || row.kind !== "bieu_mau") return { error: "Không tìm thấy biểu mẫu." };
  const spec = row.content as FormSpec;
  const ctx = await contextFor(db, spec);
  return runForm(spec, { sample, inputs }, { requirements: ctx.requirements, tables: ctx.tables });
}

/** Sổ xác minh: QLKT ghi mức xác minh + bằng chứng; mục "quyết định nội bộ" do Giám đốc xác nhận */
export async function saveVerificationAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const base = await checkPermission("cau_hinh.xem");
  if ("error" in base) return base;
  const code = s(fd, "code");
  const row = await db.query.verificationItem.findFirst({ where: eq(verificationItem.code, code) });
  if (!row) return { error: "Không tìm thấy mục xác minh." };
  const level = s(fd, "level");
  if (!["g", "y", "r", "k"].includes(level)) return { error: "Mức xác minh không hợp lệ." };
  const evidence = s(fd, "evidence") || null;
  const note = s(fd, "note") || null;
  const needDirector = level === "k" || row.level === "k";
  const c = await checkPermission(needDirector ? "cau_hinh.duyet" : "cau_hinh.sua_bang");
  if ("error" in c) return needDirector ? { error: "Mục quyết định nội bộ do Giám đốc xác nhận." } : c;
  if (level === "g" && !evidence) return { error: "Ghi bằng chứng đã đối chiếu (tên bản tiêu chuẩn, điều/mục, nơi lưu) để chuyển sang 🟢." };
  const confirm = level === "g" || (level === "k" && fd.get("confirm") === "on");
  const data = {
    level, evidence, note,
    source: s(fd, "source") || row.source,
    verifiedBy: confirm ? c.user.id : null,
    verifiedOn: confirm ? todayVN() : null,
  };
  await db.update(verificationItem).set(data).where(eq(verificationItem.code, code));
  await audit(c.user, { action: "xac_minh", entity: "xac_minh", entityId: code, before: row, after: data });
  refresh();
  return { ok: `Đã cập nhật ${code}.` };
}
