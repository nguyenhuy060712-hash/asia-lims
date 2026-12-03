/**
 * Xuất sổ tay hướng dẫn (Tài liệu 14) ra PDF: npm run so-tay
 * Nguồn: ../Thiet ke phan mem/so-tay/so-tay.html + img/. Dùng Microsoft Edge có sẵn trên Windows (chạy ngầm, hồ sơ tạm riêng).
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const edge = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((p) => existsSync(p));
if (!edge) { console.error("✗ Không thấy Microsoft Edge."); process.exit(1); }
const dir = path.resolve("../Thiet ke phan mem");
const tmp = mkdtempSync(path.join(tmpdir(), "so-tay-")), pdf = path.join(tmp, "so-tay.pdf");
spawnSync(edge, ["--headless=new", "--disable-gpu", `--user-data-dir=${path.join(tmp, "ho-so")}`, "--no-pdf-header-footer", `--print-to-pdf=${pdf}`, pathToFileURL(path.join(dir, "so-tay", "so-tay.html")).href], { stdio: "ignore", timeout: 90_000 });
if (!existsSync(pdf)) { console.error("✗ Chưa tạo được PDF."); process.exit(1); }
for (const to of [path.join(dir, "14 - So tay huong dan su dung.pdf"), path.resolve("public/so-tay-asia-lims.pdf")]) { copyFileSync(pdf, to); console.log("✓", to, `(${Math.round(statSync(to).size / 1024)} KB)`); }
try { rmSync(tmp, { recursive: true, force: true }); } catch { /* Edge có thể còn giữ tệp tạm */ }
