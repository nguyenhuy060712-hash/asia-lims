import { db } from "@/db/client";
import { audit, getCurrentUser } from "@/lib/dal";
import { todayVN } from "@/lib/catalog-core";
import { SAMPLE_STATUS } from "@/lib/lab-core";
import { searchSamples } from "@/lib/search-core";
import { toXlsx, xlsxResponse } from "@/lib/excel";

export async function GET(req: Request) {
  const u = await getCurrentUser();
  if (!u) return new Response("Chưa đăng nhập", { status: 401 });
  const p = new URL(req.url).searchParams;
  const f = { q: p.get("q") ?? undefined, from: p.get("from") ?? undefined, to: p.get("to") ?? undefined, nhom: p.get("nhom") ?? undefined, tt: p.get("tt") ?? undefined, kq: p.get("kq") ?? undefined };
  const rows = await searchSamples(db, f, 5000);
  const data = rows.flatMap((r) => (r.results.length ? r.results : [{ test: "", label: "", value: "", unit: "" }]).map((x) => [
    r.s.code ?? "", r.reqNo ?? "", r.cust, r.s.nameRaw, new Date(`${r.receivedOn}T00:00:00Z`), x.test, x.label, x.value, x.unit, r.pass == null ? "" : r.pass ? "Đạt" : "Không đạt", r.report?.no ?? "", SAMPLE_STATUS[r.s.status] ?? r.s.status,
  ]));
  const buf = await toXlsx("Tra cuu", ["Mã mẫu", "Số phiếu YC", "Khách hàng", "Tên mẫu", "Ngày nhận", "Chỉ tiêu", "Kết quả", "Giá trị", "Đơn vị", "Đạt (nội bộ)", "Phiếu KQ", "Trạng thái"], data);
  await audit(u, { action: "xuat_excel", entity: "tra_cuu", after: { dong: data.length, loc: f } });
  return xlsxResponse(buf, `tra-cuu-${todayVN()}.xlsx`);
}
