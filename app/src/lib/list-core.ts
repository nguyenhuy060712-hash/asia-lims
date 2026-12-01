/**
 * KHUNG DANH SÁCH CHUNG – phần dữ liệu (Tài liệu 12 mục 3 ②, học Odoo):
 * mục menu = danh sách + bộ lọc sẵn; mỗi người lưu được bộ lọc riêng (tên + chuỗi lọc trên đường dẫn).
 */
import { and, asc, eq } from "drizzle-orm";
import type { Db } from "@/db/create";
import { savedFilter } from "@/db/schema";

export const SAVED_MAX = 20;
/** Các danh sách có bộ lọc lưu được (thêm dần theo từng đợt) */
export const LISTS = { phieu: "/tiep-nhan", cho_thu: "/cho-thu", cho_kiem: "/cho-kiem", chi_tieu: "/chi-tieu" } as const;
export type ListKey = keyof typeof LISTS;
export const isList = (x: string): x is ListKey => x in LISTS;

/** Chuỗi lọc gọn: chỉ giữ khóa cho phép, bỏ ô trống và số trang; xếp theo tên khóa để so trùng */
export function cleanQuery(sp: Record<string, string | undefined>, keys: readonly string[]): string {
  const p = new URLSearchParams();
  for (const k of [...keys].sort()) { const v = sp[k]?.trim(); if (v) p.set(k, v.slice(0, 120)); }
  return p.toString();
}

export async function listSaved(db: Db, userId: string, list: ListKey) {
  return db.select().from(savedFilter).where(and(eq(savedFilter.userId, userId), eq(savedFilter.list, list))).orderBy(asc(savedFilter.createdAt));
}

export class FilterError extends Error {}

/** Lưu bộ lọc: trùng chuỗi lọc thì đổi tên bản cũ (không tạo bản thứ hai) */
export async function saveFilter(db: Db, o: { userId: string; list: string; name: string; query: string }) {
  if (!isList(o.list)) throw new FilterError("Danh sách không hợp lệ.");
  const name = o.name.trim().slice(0, 40);
  const query = o.query.replace(/^\?/, "").slice(0, 500);
  if (!name) throw new FilterError("Đặt tên cho bộ lọc (ví dụ: Gạch – còn nợ).");
  if (!query) throw new FilterError("Chưa có gì để lưu – hãy chọn bộ lọc hoặc gõ từ khóa trước.");
  const mine = await listSaved(db, o.userId, o.list);
  const same = mine.find((x) => x.query === query);
  if (same) {
    const [row] = await db.update(savedFilter).set({ name }).where(eq(savedFilter.id, same.id)).returning();
    return { row, renamed: true };
  }
  if (mine.length >= SAVED_MAX) throw new FilterError(`Mỗi danh sách lưu tối đa ${SAVED_MAX} bộ lọc – xóa bớt bộ lọc cũ.`);
  const [row] = await db.insert(savedFilter).values({ userId: o.userId, list: o.list, name, query }).returning();
  return { row, renamed: false };
}

/** Xóa bộ lọc của chính mình (bộ lọc là tùy chọn cá nhân, không phải dữ liệu nghiệp vụ) */
export async function deleteFilter(db: Db, userId: string, id: string) {
  const [row] = await db.delete(savedFilter).where(and(eq(savedFilter.id, id), eq(savedFilter.userId, userId))).returning();
  return row ?? null;
}
