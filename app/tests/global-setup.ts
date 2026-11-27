import { Pool } from "pg";
import { TEST_PREFIX } from "./test-db";

/** Chạy trên PostgreSQL thật: xóa các CSDL tạm của kiểm thử khi xong */
export default function setup() {
  return async () => {
    const base = process.env.TEST_DATABASE_URL;
    if (!base) return;
    const admin = new Pool({ connectionString: base, max: 1 });
    const { rows } = await admin.query<{ datname: string }>("SELECT datname FROM pg_database WHERE datname LIKE $1", [`${TEST_PREFIX}%`]);
    for (const r of rows) await admin.query(`DROP DATABASE IF EXISTS ${r.datname} WITH (FORCE)`);
    await admin.end();
  };
}
