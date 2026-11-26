import "server-only";
import { createDb, type Db } from "./create";

/**
 * Kết nối CSDL dùng chung cho toàn ứng dụng – chỉ mở khi có truy vấn đầu tiên
 * (tránh mở CSDL lúc dựng ứng dụng, khi nhiều tiến trình chạy song song).
 * - DATABASE_URL bắt đầu bằng "pglite:" hoặc để trống: PostgreSQL nhúng cho máy phát triển.
 * - Còn lại: PostgreSQL thật (VPS).
 */
const g = globalThis as unknown as { __asiaDb?: Db };

function real(): Db {
  g.__asiaDb ??= createDb(process.env.DATABASE_URL);
  return g.__asiaDb;
}

export const db: Db = new Proxy({} as Db, {
  get(_t, prop) {
    const target = real() as unknown as Record<string | symbol, unknown>;
    const v = target[prop];
    return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(target) : v;
  },
});
