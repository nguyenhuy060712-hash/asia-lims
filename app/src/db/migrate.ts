import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { isPglite, type Db } from "./create";

export async function migrateDb(db: Db, url: string | undefined, folder = "./drizzle") {
  if (isPglite(url)) await migratePglite(db, { migrationsFolder: folder });
  else await migratePg(db as unknown as NodePgDatabase, { migrationsFolder: folder });
}
