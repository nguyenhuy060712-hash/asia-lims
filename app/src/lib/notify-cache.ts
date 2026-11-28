import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment } from "@/db/schema";
import { todayVN } from "./catalog-core";
import { noticesFor, type Notice } from "./notify-core";
import type { Permission } from "./permissions";

/**
 * Lưu đệm ngắn (30 giây, theo người) cho chuông và số trên menu – mỗi lần chuyển trang không phải đếm lại (Tài liệu 09 mục 16.3).
 * Thao tác của chính người đó hiện ngay trên trang (trang luôn đọc mới); chỉ con số trên thanh trên có thể trễ tối đa 30 giây.
 */
const TTL = 30_000;
const memo = new Map<string, { at: number; v: unknown }>();
async function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.v as T;
  const v = await fn();
  memo.set(key, { at: Date.now(), v });
  if (memo.size > 500) for (const [k, x] of memo) if (Date.now() - x.at >= TTL) memo.delete(k);
  return v;
}

export function cachedNotices(userId: string, perms: Set<Permission>): Promise<Notice[]> {
  return cached(`n:${userId}`, () => noticesFor(db, userId, perms, todayVN()));
}

/** Số trên mục "Việc của tôi" = việc cần làm ngay: việc tới hạn của tôi/chưa giao + việc chờ tôi kiểm (một truy vấn) */
export function nowCount(userId: string, perms: Set<Permission>): Promise<number> {
  const test = perms.has("thu_nghiem.nhap"), check = perms.has("ket_qua.soat_xet");
  if (!test && !check) return Promise.resolve(0);
  return cached(`c:${userId}`, async () => {
    const r = await db.execute(sql`select
      (select count(*) from ${assignment} where ${test} and status = 'den_han' and pause is null and outsourced = false and (technician_id = ${userId} or technician_id is null)) as due,
      (select count(*) from ${assignment} where ${check} and status = 'da_nhap' and pause is null and (entered_by is null or entered_by <> ${userId})) as chk`);
    const row = (r as unknown as { rows: { due: unknown; chk: unknown }[] }).rows[0];
    return Number(row?.due ?? 0) + Number(row?.chk ?? 0);
  });
}
