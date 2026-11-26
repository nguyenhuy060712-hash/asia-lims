/**
 * Sao lưu CSDL: npm run backup
 * - PGlite (máy phát triển): xuất SQL bằng pg_dump của PGlite (dừng `npm run dev` trước khi chạy)
 * - PostgreSQL (VPS): gọi pg_dump định dạng custom (có sẵn trong ảnh Docker)
 * Tệp lưu ở BACKUP_DIR, tên có dấu thời gian. Giữ 30 bản gần nhất.
 * Việc chép bản sao ra nơi lưu trữ ngoài VPS: xem docker/README.md.
 */
import "./env";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { dumpPglite } from "../src/db/backup";

const url = process.env.DATABASE_URL;
const dir = process.env.BACKUP_DIR ?? "./backups";
mkdirSync(dir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");

if (!url || url.startsWith("pglite:")) {
  const dataDir = (url ?? "pglite:../.lims-data").slice("pglite:".length);
  const pg = new PGlite(dataDir);
  const sql = await dumpPglite(pg);
  await pg.close();
  const out = join(dir, `asia-lims-${stamp}.sql`);
  writeFileSync(out, sql);
  console.log(`✓ Đã sao lưu: ${out} (${(sql.length / 1024).toFixed(0)} KB)`);
} else {
  const out = join(dir, `asia-lims-${stamp}.dump`);
  const r = spawnSync("pg_dump", ["--format=custom", `--file=${out}`, url], { stdio: "inherit" });
  if (r.status !== 0) {
    console.error("✗ pg_dump thất bại");
    process.exit(1);
  }
  console.log(`✓ Đã sao lưu: ${out}`);
}

// Tệp đính kèm & PDF phiếu kết quả: tên tệp không bao giờ đổi → sao chép phần mới vào backups/files
const filesDir = process.env.FILES_DIR ?? "../.lims-files";
if (existsSync(filesDir)) {
  cpSync(filesDir, join(dir, "files"), { recursive: true, force: false, errorOnExist: false });
  console.log(`✓ Đã đồng bộ tệp đính kèm/PDF vào ${join(dir, "files")}`);
}

const files = readdirSync(dir).filter((f) => f.startsWith("asia-lims-")).sort();
for (const f of files.slice(0, Math.max(0, files.length - 30))) rmSync(join(dir, f));
process.exit(0);
