import { PGlite } from "@electric-sql/pglite";
import { pgDump } from "@electric-sql/pglite-tools/pg_dump";

/**
 * Xuất toàn bộ CSDL PGlite thành tệp SQL (pg_dump chuẩn).
 * Tệp này khôi phục được vào PGlite hoặc PostgreSQL thật trên VPS (psql -f tệp.sql).
 */
export async function dumpPglite(pg: PGlite): Promise<string> {
  const file = await pgDump({ pg, args: ["--no-owner", "--no-privileges"] });
  return await file.text();
}
