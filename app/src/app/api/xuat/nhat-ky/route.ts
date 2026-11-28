import { and, desc, eq, gte, ilike, inArray, lt, or, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { auditLog } from "@/db/schema";
import { audit, getCurrentUser } from "@/lib/dal";
import { todayVN } from "@/lib/catalog-core";
import { ENTITY_LABELS, actionLabel, entityLabel } from "@/lib/audit-labels";
import { toXlsx, xlsxResponse } from "@/lib/excel";

/**
 * D09 – Xuất nhật ký cho đánh giá viên (ISO/IEC 17025): Excel theo khoảng ngày, đối tượng, từ khóa.
 * Chỉ người có quyền xem nhật ký; bản thân việc xuất cũng được ghi nhật ký. Tối đa 50.000 dòng mỗi lần.
 */
export async function GET(req: Request) {
  const u = await getCurrentUser();
  if (!u) return new Response("Chưa đăng nhập", { status: 401 });
  if (!u.access.permissions.has("he_thong.nhat_ky")) return new Response("Không có quyền", { status: 403 });
  const p = new URL(req.url).searchParams;
  const q = p.get("q")?.trim() ?? "", from = p.get("from") ?? "", to = p.get("to") ?? "", dt = p.get("dt") ?? "";
  const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
  const conds: SQL[] = [];
  if (q) conds.push(or(ilike(auditLog.action, `%${q}%`), ilike(auditLog.actorName, `%${q}%`), eq(auditLog.entityId, q))!);
  if (isDate(from)) conds.push(gte(auditLog.at, new Date(`${from}T00:00:00+07:00`)));
  if (isDate(to)) conds.push(lt(auditLog.at, new Date(new Date(`${to}T00:00:00+07:00`).getTime() + 86_400_000)));
  if (dt && ENTITY_LABELS[dt]) conds.push(inArray(auditLog.entity, Object.keys(ENTITY_LABELS).filter((k) => ENTITY_LABELS[k] === ENTITY_LABELS[dt])));
  const rows = await db.select().from(auditLog).where(conds.length ? and(...conds) : undefined).orderBy(desc(auditLog.at)).limit(50_000);
  const t = (d: Date) => d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  const data = rows.map((r) => [t(r.at), r.actorName ?? "", actionLabel(r.action), entityLabel(r.entity), r.entityId ?? "", r.reason ?? "", r.before == null ? "" : JSON.stringify(r.before), r.after == null ? "" : JSON.stringify(r.after), r.ip ?? ""]);
  const buf = await toXlsx("Nhat ky", ["Thời điểm", "Người thực hiện", "Hành động", "Đối tượng", "Mã đối tượng", "Lý do", "Trước", "Sau", "IP"], data);
  await audit(u, { action: "xuat_nhat_ky", entity: "nhat_ky", after: { dong: data.length, tu: from || null, den: to || null, doiTuong: dt || null, q: q || null } });
  return xlsxResponse(buf, `nhat-ky-${from || "dau"}-${to || todayVN()}.xlsx`);
}
