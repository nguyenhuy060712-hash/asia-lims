import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Db } from "@/db/create";
import { ensureDefaultRoles } from "./seed-core";
import { importCatalog, seedRooms, seedStandards, syncNewPermissions, todayVN, type CatalogJson } from "./catalog-core";

/**
 * Chuẩn bị dữ liệu nền (chạy lại an toàn nhiều lần, không ghi đè chỉnh sửa):
 * vai trò mặc định, quyền mới, phòng mặc định, văn bản theo dõi, danh mục chỉ tiêu & đơn giá.
 */
export async function bootstrapData(db: Db, catalogPath = join(process.cwd(), "data", "danh-muc-chi-tieu.json")) {
  const roles = await ensureDefaultRoles(db);
  const newPerms = await syncNewPermissions(db);
  const rooms = await seedRooms(db);
  const today = todayVN();
  const standards = await seedStandards(db, today);
  const catalog = await importCatalog(db, JSON.parse(readFileSync(catalogPath, "utf8")) as CatalogJson, today);
  return { roles, newPerms, rooms, standards, catalog };
}
