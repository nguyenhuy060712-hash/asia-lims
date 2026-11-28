/**
 * Tạo bản Excel của bộ nghiệm thu từ Tài liệu 11 (để nhân viên ASIA in và điền Đạt/Không đạt, góp ý).
 * Mỗi bảng có dòng `<!-- excel: Tên trang tính -->` ngay trước sẽ thành một trang tính.
 * Chạy: npm run nghiem-thu:excel  → ghi `../Thiet ke phan mem/11 - Bo nghiem thu.xlsx`
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import writeExcelFile from "write-excel-file/node";

const DIR = fileURLToPath(new URL("../../Thiet ke phan mem/", import.meta.url));
const md = readFileSync(join(DIR, "11 - Bo nghiem thu va chay song song.md"), "utf8").split(/\r?\n/);

/** Bỏ ký hiệu Markdown đơn giản (**đậm**, `mã`) cho chữ trong ô */
const plain = (t: string) => t.replace(/\*\*(.+?)\*\*/g, "$1").replace(/`(.+?)`/g, "$1").trim();
const cells = (line: string) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(plain);

const sheets: { name: string; rows: string[][] }[] = [];
for (let i = 0; i < md.length; i++) {
  const m = md[i].match(/<!--\s*excel:\s*(.+?)\s*-->/);
  if (!m) continue;
  let j = i + 1;
  while (j < md.length && !md[j].trim().startsWith("|")) j++;
  const rows: string[][] = [];
  for (; j < md.length && md[j].trim().startsWith("|"); j++) if (!/^\|\s*-/.test(md[j].trim())) rows.push(cells(md[j]));
  sheets.push({ name: m[1].slice(0, 31), rows });
}
if (!sheets.length) throw new Error("Không thấy bảng nào có dấu <!-- excel: … -->");

/** Độ rộng cột: cột chữ dài gói dòng, tối đa 60 ký tự */
const WIDE = 60;
const list = sheets.map((s) => {
  const width = s.rows[0].map((_, c) => Math.min(WIDE, Math.max(8, ...s.rows.map((r) => (r[c] ?? "").length)) + 2));
  // Thêm vài dòng trống cho bảng mẫu (đối chiếu, sổ lỗi) để in ra điền tay
  const blank = s.rows.length <= 3 ? Array.from({ length: 25 }, () => s.rows[0].map(() => "")) : [];
  return {
    sheet: s.name,
    stickyRowsCount: 1,
    columns: width.map((w) => ({ width: w })),
    data: [
      s.rows[0].map((h) => ({ value: h, fontWeight: "bold" as const, backgroundColor: "#E8EEF6", wrap: true, alignVertical: "top" as const })),
      ...[...s.rows.slice(1), ...blank].map((r) => r.map((v) => ({ value: v || null, wrap: true, alignVertical: "top" as const }))),
    ],
  };
});

const out = join(DIR, "11 - Bo nghiem thu.xlsx");
const buf = await writeExcelFile(list as never).toBuffer();
writeFileSync(out, buf);
console.log(`✓ ${out}: ${sheets.map((s) => `${s.name} (${s.rows.length - 1} dòng)`).join(" · ")}`);
