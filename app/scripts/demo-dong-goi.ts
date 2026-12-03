/**
 * Đóng gói dữ liệu demo vào ../demo để cài trên máy khác: npm run demo:dong-goi (tắt phần mềm trước).
 * Bỏ bí mật đăng nhập: phiên đang mở, mã xác thực, mật khẩu tài khoản quản trị thật, địa chỉ IP. Đường dẫn PDF đổi thành tương đối.
 */
import "./env";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { dumpPglite } from "../src/db/backup";
import { resolveStored } from "../src/lib/file-path";

const url = process.env.DATABASE_URL;
if (!url?.startsWith("pglite:")) { console.error("✗ Chỉ đóng gói từ CSDL máy thử (PGlite)."); process.exit(1); }
const root = path.resolve(process.env.FILES_DIR ?? "../.lims-files"), out = path.resolve("../demo");
const src = new PGlite(url.slice(7));
const sql = await dumpPglite(src);
await src.close();
const pg = new PGlite(); // sửa trên bản sao trong bộ nhớ – không đụng dữ liệu đang dùng
await pg.exec(sql);
await pg.exec("set search_path to public");
await pg.exec(`delete from session; delete from verification; delete from two_factor; update "user" set two_factor_enabled = false;
  update account set password = null where user_id in (select id from "user" where email not like 'demo.%@asia.local');
  update account set access_token = null, refresh_token = null, id_token = null; update audit_log set ip = null;`);
const reps = (await pg.query<{ id: string; pdf_path: string }>("select id, pdf_path from report")).rows;
rmSync(path.join(out, "tep"), { recursive: true, force: true });
for (const r of reps) {
  const abs = resolveStored(root, r.pdf_path), rel = path.relative(root, abs).replaceAll("\\", "/");
  mkdirSync(path.dirname(path.join(out, "tep", rel)), { recursive: true });
  cpSync(abs, path.join(out, "tep", rel));
  await pg.query("update report set pdf_path = $1 where id = $2", [rel, r.id]);
}
const clean = await dumpPglite(pg);
if (/[A-Z]:\\+(Users|Khach)|@gmail\.com/i.test(clean)) { console.error("✗ Dữ liệu còn đường dẫn máy hoặc email cá nhân – dừng."); process.exit(1); }
writeFileSync(path.join(out, "du-lieu-demo.sql"), clean);
console.log(`✓ demo/du-lieu-demo.sql (${Math.round(clean.length / 1024)} KB) · ${reps.length} phiếu PDF`);
process.exit(0);
