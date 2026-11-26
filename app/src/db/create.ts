import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type Db = ReturnType<typeof drizzlePglite<typeof schema>>;

export function isPglite(url: string | undefined) {
  return !url || url.startsWith("pglite:");
}

/** Tạo kết nối Drizzle. Dùng chung cho ứng dụng, script và kiểm thử (memory:// cho kiểm thử). */
export function createDb(url: string | undefined): Db {
  if (isPglite(url)) {
    const dir = (url ?? "pglite:../.lims-data").slice("pglite:".length) || "../.lims-data";
    if (dir !== "memory") mkdirSync(dirname(dir), { recursive: true });
    const client = new PGlite(dir === "memory" ? undefined : dir);
    return drizzlePglite({ client, schema });
  }
  const pool = new Pool({ connectionString: url, max: 10 });
  // Hai trình điều khiển có cùng API truy vấn; ép kiểu để phần còn lại của ứng dụng dùng một kiểu duy nhất.
  return drizzlePg({ client: pool, schema }) as unknown as Db;
}
