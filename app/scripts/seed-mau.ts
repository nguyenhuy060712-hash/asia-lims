/**
 * DỮ LIỆU TRÌNH DIỄN: npm run seed:mau – THÊM các tình huống mẫu vào CSDL máy thử (giữ nguyên dữ liệu đã có; chạy lại không nhân đôi).
 * Cần tài khoản demo trước (npm run seed:demo), tắt phần mềm trong lúc chạy, nên npm run backup trước.
 * TỰ TỪ CHỐI khi NODE_ENV=production hoặc CSDL không phải PGlite (máy chủ thật).
 */
import "./env";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import path from "node:path";
import { createDb } from "../src/db/create";
import { migrateDb } from "../src/db/migrate";
import { seedDemoCases, type DemoPeople } from "./demo-cases";

const url = process.env.DATABASE_URL;
if (process.env.NODE_ENV === "production" || !url?.startsWith("pglite:")) {
  console.error("✗ Từ chối: dữ liệu trình diễn chỉ dành cho máy thử (PGlite).");
  process.exit(1);
}
// Phần tạo PDF có dòng `import "server-only"` (chỉ có nghĩa trong Next.js) → thay bằng mô-đun rỗng khi chạy ngoài Next
registerHooks({ resolve: (s, c, next) => (s === "server-only" ? { url: "data:text/javascript,", shortCircuit: true, format: "module" } : next(s, c)) });

const db = createDb(url);
await migrateDb(db, url);
const { renderReportPdf } = await import("../src/lib/pdf/report-pdf");
const root = path.resolve(process.env.FILES_DIR ?? "../.lims-files");
const ROLES: Record<keyof DemoPeople, string> = { tn: "tiep_nhan", tnv: "thu_nghiem_vien", tp: "truong_phong", gd: "giam_doc", qlkt: "ql_ky_thuat", kt: "ke_toan" };
const people = {} as DemoPeople;
for (const [k, code] of Object.entries(ROLES) as [keyof DemoPeople, string][]) {
  const u = await db.query.user.findFirst({ where: (t, { eq }) => eq(t.email, `demo.${code}@asia.local`) });
  if (!u) { console.error(`✗ Thiếu tài khoản demo.${code}@asia.local – chạy npm run seed:demo trước.`); process.exit(1); }
  people[k] = { id: u.id, name: u.name };
}
const out = await seedDemoCases(db, people, {
  render: renderReportPdf,
  baseUrl: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  store: async (sub, ext, buf) => {
    const sha256 = createHash("sha256").update(buf).digest("hex");
    const dir = path.join(root, ...sub.map((s) => s.replace(/[^A-Za-z0-9._-]/g, "_")));
    await mkdir(dir, { recursive: true });
    const file = path.join(dir, `${Date.now()}-${sha256.slice(0, 12)}${ext}`);
    await writeFile(file, buf);
    return { path: file, sha256 };
  },
}, console.log);
console.log(out.skipped ? "Đã có dữ liệu trình diễn – không thêm gì." : `Xong: ${Object.keys(out.cases).length} tình huống, ${out.requests} phiếu yêu cầu mẫu.`);
process.exit(0);
