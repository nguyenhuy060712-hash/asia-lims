"use server";
import { refresh } from "next/cache";
import { db } from "@/db/client";
import { audit, getCurrentUser } from "@/lib/dal";
import { FilterError, deleteFilter, saveFilter } from "@/lib/list-core";
import type { ActionResult } from "@/components/action-form";

/** Lưu bộ lọc đang xem thành bộ lọc riêng (mọi người dùng đã đăng nhập – chỉ ảnh hưởng chính họ) */
export async function saveFilterAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const u = await getCurrentUser();
  if (!u) return { error: "Phiên đăng nhập đã hết. Hãy đăng nhập lại." };
  try {
    const { row, renamed } = await saveFilter(db, { userId: u.id, list: String(fd.get("list") ?? ""), name: String(fd.get("name") ?? ""), query: String(fd.get("query") ?? "") });
    await audit(u, { action: renamed ? "doi_ten_bo_loc" : "luu_bo_loc", entity: "bo_loc", entityId: row.id, after: { danhSach: row.list, ten: row.name, loc: row.query } });
    refresh();
    return { ok: renamed ? `Đã đổi tên bộ lọc thành “${row.name}”.` : `Đã lưu bộ lọc “${row.name}”.` };
  } catch (e) {
    if (e instanceof FilterError) return { error: e.message };
    throw e;
  }
}

export async function deleteFilterAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const u = await getCurrentUser();
  if (!u) return { error: "Phiên đăng nhập đã hết. Hãy đăng nhập lại." };
  const row = await deleteFilter(db, u.id, String(fd.get("id") ?? ""));
  if (!row) return { error: "Không tìm thấy bộ lọc." };
  await audit(u, { action: "xoa_bo_loc", entity: "bo_loc", entityId: row.id, before: { danhSach: row.list, ten: row.name, loc: row.query } });
  refresh();
  return { ok: "Đã xóa bộ lọc." };
}
