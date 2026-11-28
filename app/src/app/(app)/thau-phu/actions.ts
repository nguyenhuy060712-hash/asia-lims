"use server";

import { refresh } from "next/cache";
import { db } from "@/db/client";
import { audit, checkPermission } from "@/lib/dal";
import { storeFile } from "@/lib/files";
import { todayVN } from "@/lib/catalog-core";
import { LabError } from "@/lib/lab-core";
import { receiveFromSubcontractor, recordTransfer, sendToSubcontractor } from "@/lib/b13-core";
import type { ActionResult } from "@/components/action-form";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const lab = (e: unknown): ActionResult => { if (e instanceof LabError) return { error: e.message }; throw e; };

export async function sendSubAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.thue_ngoai");
  if ("error" in c) return c;
  const ids = fd.getAll("assignmentId").map(String);
  if (!ids.length) return { error: "Chọn chỉ tiêu cần gửi." };
  const sentOn = s(fd, "sentOn") || todayVN();
  if (!isDate(sentOn)) return { error: "Ngày gửi không hợp lệ." };
  try {
    const name = await sendToSubcontractor(db, ids, s(fd, "subcontractorId"), sentOn, c.user.id);
    await audit(c.user, { action: "gui_thau_phu", entity: "chi_dinh_thu", entityId: ids[0], after: { ids, thauPhu: name, sentOn } });
    refresh();
    return { ok: `Đã ghi gửi ${ids.length} chỉ tiêu cho ${name}.` };
  } catch (e) { return lab(e); }
}

const OK_MIME: Record<string, string> = { "application/pdf": ".pdf", "image/jpeg": ".jpg", "image/png": ".png" };
export async function receiveSubAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.thue_ngoai");
  if ("error" in c) return c;
  const receivedOn = s(fd, "receivedOn") || todayVN();
  if (!isDate(receivedOn)) return { error: "Ngày nhận không hợp lệ." };
  let filePath: string | undefined, fileSha256: string | undefined;
  const f = fd.get("file");
  if (f instanceof File && f.size) {
    if (f.size > 10 * 1024 * 1024) return { error: "Tệp quá 10 MB." };
    if (!OK_MIME[f.type]) return { error: "Chỉ nhận PDF, JPG, PNG." };
    const st = await storeFile(["thau-phu", s(fd, "assignmentId").slice(0, 8)], OK_MIME[f.type], Buffer.from(await f.arrayBuffer()));
    filePath = st.path; fileSha256 = st.sha256;
  }
  try {
    await receiveFromSubcontractor(db, s(fd, "assignmentId"), { result: s(fd, "result"), unit: s(fd, "unit"), reportNo: s(fd, "reportNo"), receivedOn, filePath, fileSha256 }, c.user.id);
    await audit(c.user, { action: "nhan_thau_phu", entity: "chi_dinh_thu", entityId: s(fd, "assignmentId"), after: { ketQua: s(fd, "result"), phieuGoc: s(fd, "reportNo"), fileSha256 } });
    refresh();
    return { ok: "Đã nhận kết quả thầu phụ – chuyển sang chờ kiểm." };
  } catch (e) { return lab(e); }
}

export async function transferAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("chat_luong.bao_khong_phu_hop");
  if ("error" in c) return c;
  try {
    await recordTransfer(db, s(fd, "sampleId"), { from: s(fd, "from"), to: s(fd, "to"), location: s(fd, "location") || null, note: s(fd, "note") || null }, c.user.id);
    await audit(c.user, { action: "giao_nhan_mau", entity: "mau", entityId: s(fd, "sampleId"), after: { tu: s(fd, "from"), den: s(fd, "to"), viTri: s(fd, "location") } });
    refresh();
    return { ok: "Đã ghi giao nhận mẫu." };
  } catch (e) { return lab(e); }
}
