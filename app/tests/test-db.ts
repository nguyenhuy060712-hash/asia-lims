/**
 * CSDL cho kiểm thử: mặc định PGlite trong bộ nhớ (nhanh, không cần cài gì).
 * Đặt TEST_DATABASE_URL=postgres://user:pass@host:5432/postgres để chạy TOÀN BỘ kiểm thử trên PostgreSQL thật
 * (mỗi nhóm kiểm thử tạo một CSDL tạm lims_test_…, xóa khi chạy xong) – bắt buộc trước khi lên VPS (A13).
 */
import { Pool } from "pg";
import { createDb, type Db } from "../src/db/create";
import { migrateDb } from "../src/db/migrate";

export const TEST_PREFIX = "lims_test_";

export async function freshDb(): Promise<Db> {
  const base = process.env.TEST_DATABASE_URL;
  if (!base) {
    const db = createDb("pglite:memory");
    await migrateDb(db, "pglite:memory");
    return db;
  }
  const name = `${TEST_PREFIX}${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const admin = new Pool({ connectionString: base, max: 1 });
  await admin.query(`CREATE DATABASE ${name}`);
  await admin.end();
  const u = new URL(base);
  u.pathname = `/${name}`;
  const db = createDb(u.toString());
  await migrateDb(db, u.toString());
  return db;
}
