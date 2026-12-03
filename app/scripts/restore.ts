/**
 * KHÔI PHỤC / DIỄN TẬP KHÔI PHỤC (Tài liệu 03 mục 15.1 – diễn tập mỗi quý, dựng lại < 4 giờ)
 *
 *   npm run restore -- <tệp sao lưu> [--vao <DATABASE_URL đích>]
 *
 * - Không có --vao: DIỄN TẬP – khôi phục vào CSDL tạm trong bộ nhớ (chỉ với tệp .sql), kiểm tra số bản ghi
 *   và mã băm từng PDF phiếu kết quả trong FILES_DIR, rồi xóa CSDL tạm. Không đụng dữ liệu thật.
 * - Có --vao: khôi phục thật vào CSDL đích RỖNG (từ chối nếu đích đã có bảng).
 *   .sql → PGlite (pglite:<thư mục>) ; .dump → PostgreSQL bằng pg_restore.
 */
import "./env";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { resolveStored } from "../src/lib/file-path";

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const ti = args.indexOf("--vao");
const target = ti >= 0 ? args[ti + 1] : null;
if (!file || !existsSync(file)) {
  console.error("Cách dùng: npm run restore -- <tệp .sql|.dump> [--vao <DATABASE_URL đích>]");
  process.exit(1);
}

async function checkPglite(pg: PGlite) {
  const count = async (t: string) => Number(((await pg.query<{ n: string }>(`select count(*)::text as n from public."${t}"`)).rows[0]?.n) ?? 0);
  const tables = ["user", "role", "customer", "test_parameter", "config_version", "request", "sample", "assignment", "report", "payment", "audit_log"];
  console.log("Số bản ghi sau khôi phục:");
  for (const t of tables) console.log(`  ${t.padEnd(16)} ${await count(t).catch(() => "–")}`);
  // Kiểm tra toàn vẹn PDF: tệp còn đủ và mã băm khớp với CSDL
  const reps = (await pg.query<{ no: string; pdf_path: string; sha256: string }>(`select no, pdf_path, sha256 from public.report`)).rows;
  let ok = 0, missing = 0, changed = 0;
  const root = path.resolve(process.env.FILES_DIR ?? "../.lims-files");
  for (const r of reps) {
    const pdf = resolveStored(root, r.pdf_path); // đường dẫn ghi ở máy cũ vẫn tìm đúng kho hiện tại
    if (!existsSync(pdf)) { missing++; continue; }
    const h = createHash("sha256").update(readFileSync(pdf)).digest("hex");
    if (h === r.sha256) ok++; else { changed++; console.error(`  ✗ ${r.no}: mã băm PDF KHÔNG khớp`); }
  }
  console.log(`PDF phiếu kết quả: ${ok} khớp · ${missing} thiếu tệp · ${changed} bị thay đổi (tổng ${reps.length})`);
  return missing === 0 && changed === 0;
}

const t0 = Date.now();
if (!target) {
  if (!file.endsWith(".sql")) {
    console.error("Diễn tập trong bộ nhớ chỉ dùng tệp .sql. Với .dump (PostgreSQL) hãy khôi phục vào một CSDL trống: --vao postgres://…");
    process.exit(1);
  }
  const pg = new PGlite();
  await pg.exec(readFileSync(file, "utf8"));
  await pg.exec("set search_path to public");
  const good = await checkPglite(pg);
  await pg.close();
  console.log(`${good ? "✓" : "✗"} Diễn tập khôi phục ${good ? "đạt" : "CÓ VẤN ĐỀ"} – ${((Date.now() - t0) / 1000).toFixed(1)} giây.`);
  process.exit(good ? 0 : 2);
}

if (target.startsWith("pglite:")) {
  const dir = target.slice("pglite:".length);
  if (existsSync(dir)) {
    console.error(`Thư mục đích ${dir} đã tồn tại – chọn thư mục mới (không ghi đè dữ liệu đang có).`);
    process.exit(1);
  }
  const pg = new PGlite(dir);
  await pg.exec(readFileSync(file, "utf8"));
  await pg.exec("set search_path to public");
  const good = await checkPglite(pg);
  await pg.close();
  console.log(`✓ Đã khôi phục vào ${target}. Đổi DATABASE_URL trong .env.local sang địa chỉ này rồi khởi động lại.${good ? "" : " (Lưu ý: có PDF thiếu/không khớp – xem trên)"}`);
} else {
  const check = spawnSync("psql", [target, "-tAc", "select count(*) from information_schema.tables where table_schema='public'"], { encoding: "utf8" });
  if (check.status !== 0) { console.error("Không kết nối được CSDL đích."); process.exit(1); }
  if (Number(check.stdout.trim()) > 0) { console.error("CSDL đích đã có bảng – chỉ khôi phục vào CSDL trống."); process.exit(1); }
  const r = file.endsWith(".dump")
    ? spawnSync("pg_restore", ["--no-owner", "--no-privileges", "-d", target, file], { stdio: "inherit" })
    : spawnSync("psql", [target, "-v", "ON_ERROR_STOP=1", "-f", file], { stdio: "inherit" });
  if (r.status !== 0) { console.error("✗ Khôi phục thất bại."); process.exit(1); }
  console.log(`✓ Đã khôi phục vào CSDL đích – ${((Date.now() - t0) / 1000).toFixed(1)} giây.`);
}
process.exit(0);
