import { db } from "@/db/client";
import { audit, getCurrentUser } from "@/lib/dal";
import { todayVN } from "@/lib/catalog-core";
import { annualReport, annualSheets } from "@/lib/annual-core";
import { toXlsxSheets, xlsxResponse } from "@/lib/excel";

/** Xuất Excel báo cáo năm gửi Sở Xây dựng */
export async function GET(req: Request) {
  const u = await getCurrentUser();
  if (!u) return new Response("Chưa đăng nhập", { status: 401 });
  if (!(u.access.permissions.has("ket_qua.duyet") || u.access.permissions.has("cau_hinh.sua_bang"))) return new Response("Không có quyền", { status: 403 });
  const today = todayVN();
  const y = Number(new URL(req.url).searchParams.get("nam")) || Number(today.slice(0, 4));
  if (y < 2020 || y > 2100) return new Response("Năm không hợp lệ", { status: 400 });
  const r = await annualReport(db, y, today);
  const buf = await toXlsxSheets(annualSheets(r));
  await audit(u, { action: "xuat_bao_cao_nam", entity: "he_thong", after: { nam: y } });
  return xlsxResponse(buf, `Bao-cao-hoat-dong-thi-nghiem-${y}.xlsx`);
}
