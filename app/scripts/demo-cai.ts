/**
 * Cài dữ liệu demo lên máy này: npm run demo:cai   (thêm -- --dat-lai để quay về dữ liệu demo ban đầu; dữ liệu cũ được đổi tên, không xóa)
 * Tự tạo .env.local nếu chưa có. Chỉ dùng thư mục ../.lims-data-demo và ../.lims-files-demo.
 */
import { createHash, randomBytes } from "node:crypto";
import { cpSync, existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { createDb } from "../src/db/create";
import { migrateDb } from "../src/db/migrate";

const DATA = "../.lims-data-demo", FILES = "../.lims-files-demo", URL = `pglite:${DATA}`;
if (!existsSync(".env.local")) {
  writeFileSync(".env.local", [`DATABASE_URL=${URL}`, `FILES_DIR=${FILES}`, "BACKUP_DIR=./backups", "BETTER_AUTH_URL=http://localhost:3000", `BETTER_AUTH_SECRET=${randomBytes(32).toString("base64url")}`, ""].join("\n"));
  console.log("✓ Đã tạo .env.local");
} else if (!readFileSync(".env.local", "utf8").includes(`DATABASE_URL=${URL}`)) {
  console.error("✗ Máy này đã có .env.local dùng dữ liệu khác – không ghi đè. Bộ demo chỉ cài trên máy mới.");
  process.exit(1);
}
if (existsSync(DATA)) {
  if (!process.argv.includes("--dat-lai")) { console.log("✓ Dữ liệu demo đã có, giữ nguyên."); process.exit(0); }
  const tag = new Date().toISOString().replace(/[:.]/g, "-");
  for (const d of [DATA, FILES]) if (existsSync(d)) renameSync(d, `${d}-cu-${tag}`);
  console.log(`✓ Dữ liệu cũ được giữ ở thư mục có đuôi -cu-${tag}`);
}
const pg = new PGlite(DATA);
await pg.exec(readFileSync("../demo/du-lieu-demo.sql", "utf8"));
await pg.close();
cpSync("../demo/tep", FILES, { recursive: true });
const db = createDb(URL);
await migrateDb(db, URL);
const reps = await db.query.report.findMany({ columns: { no: true, pdfPath: true, sha256: true } });
const bad = reps.filter((r) => { const f = path.join(FILES, r.pdfPath); return !existsSync(f) || createHash("sha256").update(readFileSync(f)).digest("hex") !== r.sha256; });
if (bad.length) { console.error(`✗ ${bad.length} phiếu PDF thiếu hoặc sai mã băm: ${bad.map((b) => b.no).join(", ")}`); process.exit(1); }
console.log(`✓ Đã nạp dữ liệu demo · ${reps.length} phiếu PDF khớp mã băm`);
process.exit(0);
