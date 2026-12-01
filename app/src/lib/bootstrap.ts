import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Db } from "@/db/create";
import { ensureDefaultRoles } from "./seed-core";
import { seedVerification } from "./config-core";
import { importConfigFiles } from "./config-import";
import { convertPrepToWaiting, convertToTaskModel } from "./migrate-tasks";
import { importCatalog, seedRooms, seedStandards, syncNewPermissions, todayVN, type CatalogJson } from "./catalog-core";

/**
 * Chuẩn bị dữ liệu nền (chạy lại an toàn nhiều lần, không ghi đè chỉnh sửa):
 * vai trò mặc định, quyền mới, phòng mặc định, văn bản theo dõi, danh mục chỉ tiêu & đơn giá,
 * sổ xác minh, cấu hình kỹ thuật (nạp thành bản nháp – phải trình & duyệt mới dùng).
 */
export async function bootstrapData(db: Db, catalogPath = join(process.cwd(), "data", "danh-muc-chi-tieu.json"), configRoot = join(process.cwd(), "cau-hinh")) {
  const roles = await ensureDefaultRoles(db);
  const newPerms = await syncNewPermissions(db);
  const rooms = await seedRooms(db);
  const today = todayVN();
  const standards = await seedStandards(db, today);
  const catalog = await importCatalog(db, JSON.parse(readFileSync(catalogPath, "utf8")) as CatalogJson, today);
  // Chỉ tiêu bổ sung (có trong Excel thử nghiệm nhưng chưa có trong bảng đơn giá) – cùng thư mục, giá để trống
  const extraPath = join(dirname(catalogPath), "chi-tieu-bo-sung.json");
  if (existsSync(extraPath)) catalog.params += (await importCatalog(db, JSON.parse(readFileSync(extraPath, "utf8")) as CatalogJson, today)).params;
  const verification = await seedVerification(db);
  const configs = await importConfigFiles(db, configRoot);
  // Một lần: chuyển dữ liệu cũ sang mô hình "theo việc" (kiểm đếm trước/sau, lệch thì hoàn tác)
  const converted = await convertToTaskModel(db);
  // Một lần (Tài liệu 12 – Đợt 1): bỏ bước chuẩn bị riêng → Chờ thử
  const prepConverted = await convertPrepToWaiting(db);
  return { roles, newPerms, rooms, standards, catalog, verification, configs, converted, prepConverted };
}
