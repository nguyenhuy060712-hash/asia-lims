"use server";
/**
 * NHẬT KÝ VÀ TRAO ĐỔI (Đợt 2 – 2.2): ghi chú nội bộ, nhắn (nhắc tên → chuông), đính tệp trên phiếu yêu cầu / mẫu.
 * Quyền kiểm ở máy chủ; mọi thay đổi ghi audit().
 */
import { refresh } from "next/cache";
import { db } from "@/db/client";
import { LAB_VIEW, audit, checkAnyPermission } from "@/lib/dal";
import { saveUpload } from "@/lib/upload";
import { LabError } from "@/lib/lab-core";
import { addNote } from "@/lib/activity-core";
import type { ActionResult } from "@/components/action-form";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
/** Ghi chú / Nhắn (có thể kèm tệp) */
export async function noteAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkAnyPermission(LAB_VIEW);
  if ("error" in c) return c;
  const entity = s(fd, "entity") === "sample" ? "sample" : "request";
  const entityId = s(fd, "entityId");
  try {
    const fileId = await saveUpload(fd, entity, entityId, c.user);
    const n = await addNote(db, { entity, entityId, kind: s(fd, "kind") === "nhan" ? "nhan" : "ghi_chu", body: s(fd, "body"), mentions: fd.getAll("mention").map(String), attachmentId: fileId, userId: c.user.id });
    await audit(c.user, { action: n.kind === "nhan" ? "nhan_tin" : "ghi_chu", entity: entity === "request" ? "phieu_yc" : "mau", entityId, after: { noiDung: n.body.slice(0, 200), nhacTen: (n.mentions as string[]).length || undefined } });
    refresh();
    return { ok: n.kind === "nhan" ? `Đã nhắn ${(n.mentions as string[]).length} người – họ thấy trong chuông.` : "Đã ghi." };
  } catch (e) {
    if (e instanceof LabError) return { error: e.message };
    throw e;
  }
}
