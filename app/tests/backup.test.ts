import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { dumpPglite } from "../src/db/backup";
import * as schema from "../src/db/schema";
import { ensureDefaultRoles } from "../src/lib/seed-core";
import type { Db } from "../src/db/create";

describe("Sao lưu & khôi phục", () => {
  it("xuất SQL đầy đủ và khôi phục được sang CSDL mới", async () => {
    const pg = new PGlite();
    const db = drizzle({ client: pg, schema }) as unknown as Db;
    await migrate(db, { migrationsFolder: "./drizzle" });
    await ensureDefaultRoles(db);
    const sql = await dumpPglite(pg);
    expect(sql).toContain("CREATE TABLE");
    expect(sql).toContain("audit_log");

    // Khôi phục vào một CSDL trống
    const fresh = new PGlite();
    await fresh.exec(sql);
    const r = await fresh.query<{ n: number }>("select count(*)::int as n from public.role");
    expect(r.rows[0].n).toBe(8);
  }, 120_000);
});
