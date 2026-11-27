import { db } from "@/db/client";
import { audit, getCurrentUser } from "@/lib/dal";
import { buildRecord, renderRecordPdf } from "@/lib/pdf/record-pdf";

/** In biên bản thử nghiệm (số liệu gốc) của một mẫu – người thử, soát xét, duyệt */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const u = await getCurrentUser();
  if (!u) return new Response("Chưa đăng nhập", { status: 401 });
  const p = u.access.permissions;
  if (!(p.has("thu_nghiem.nhap") || p.has("ket_qua.soat_xet") || p.has("ket_qua.duyet") || p.has("cau_hinh.xem"))) return new Response("Không có quyền", { status: 403 });
  const { id } = await ctx.params;
  const d = await buildRecord(db, id);
  if (!d) return new Response("Không tìm thấy mẫu", { status: 404 });
  const buf = await renderRecordPdf(d);
  await audit(u, { action: "in_bien_ban", entity: "mau", entityId: id });
  return new Response(new Uint8Array(buf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="bien-ban-${d.sampleCode}.pdf"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
