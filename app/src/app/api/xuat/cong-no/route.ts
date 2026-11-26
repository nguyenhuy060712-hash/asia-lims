import { db } from "@/db/client";
import { audit, getCurrentUser } from "@/lib/dal";
import { todayVN } from "@/lib/catalog-core";
import { debtByCustomer } from "@/lib/money-core";
import { toXlsx, xlsxResponse } from "@/lib/excel";

export async function GET() {
  const u = await getCurrentUser();
  if (!u) return new Response("Chưa đăng nhập", { status: 401 });
  if (!u.access.permissions.has("tai_chinh.cong_no")) return new Response("Không có quyền", { status: 403 });
  const today = todayVN();
  const rows = await debtByCustomer(db, today);
  const data = rows.flatMap((c) => c.requests.map((r) => [c.code, c.name, r.no ?? "", new Date(`${r.receivedOn}T00:00:00Z`), r.age, r.due]));
  const buf = await toXlsx("Cong no", ["Mã khách", "Khách hàng", "Số phiếu yêu cầu", "Ngày nhận", "Tuổi nợ (ngày)", "Còn nợ (đ)"], data, [5]);
  await audit(u, { action: "xuat_excel", entity: "cong_no", after: { dong: data.length } });
  return xlsxResponse(buf, `cong-no-${today}.xlsx`);
}
