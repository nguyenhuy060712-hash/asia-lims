import "server-only";
import writeExcelFile from "write-excel-file/node";

type CellV = string | number | Date | null | undefined;

/** Xuất bảng ra .xlsx: dòng tiêu đề in đậm, cố định dòng đầu, độ rộng cột theo nội dung */
export async function toXlsx(sheet: string, header: string[], rows: CellV[][], money: number[] = []): Promise<Buffer> {
  const data = [
    header.map((h) => ({ value: h, fontWeight: "bold" as const, backgroundColor: "#E8EEF6" })),
    ...rows.map((r) => r.map((v, i) => (v == null ? null : money.includes(i) && typeof v === "number" ? { value: v, format: "#,##0" } : v instanceof Date ? { value: v, format: "dd/mm/yyyy" } : { value: v }))),
  ];
  const columns = header.map((h, i) => ({ width: Math.min(60, Math.max(h.length, ...rows.slice(0, 200).map((r) => String(r[i] ?? "").length)) + 2) }));
  return writeExcelFile(data as never, { sheet: sheet.slice(0, 31), columns, stickyRowsCount: 1 }).toBuffer();
}

export function xlsxResponse(buf: Buffer, name: string) {
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "private, no-store",
    },
  });
}

/** Nhiều trang tính trong một tệp (báo cáo năm…) */
export async function toXlsxSheets(sheets: { name: string; header: string[]; rows: CellV[][]; money?: number[] }[]): Promise<Buffer> {
  const list = sheets.map((s) => ({
    sheet: s.name.slice(0, 31),
    stickyRowsCount: 1,
    columns: s.header.map((h, i) => ({ width: Math.min(60, Math.max(h.length, ...s.rows.slice(0, 200).map((r) => String(r[i] ?? "").length)) + 2) })),
    data: [
      s.header.map((h) => ({ value: h, fontWeight: "bold" as const, backgroundColor: "#E8EEF6" })),
      ...s.rows.map((r) => r.map((v, i) => (v == null ? null : s.money?.includes(i) && typeof v === "number" ? { value: v, format: "#,##0" } : v instanceof Date ? { value: v, format: "dd/mm/yyyy" } : { value: v }))),
    ],
  }));
  return writeExcelFile(list as never).toBuffer();
}
