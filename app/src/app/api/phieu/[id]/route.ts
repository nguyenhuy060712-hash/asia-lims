import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { report } from "@/db/schema";
import { audit, getCurrentUser } from "@/lib/dal";
import { readStored } from "@/lib/files";

/** Tải PDF phiếu kết quả – chỉ người đã đăng nhập có quyền liên quan; ghi nhật ký mỗi lần tải */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const u = await getCurrentUser();
  if (!u) return new Response("Chưa đăng nhập", { status: 401 });
  const p = u.access.permissions;
  if (!(p.has("tiep_nhan.tao") || p.has("ket_qua.soat_xet") || p.has("ket_qua.duyet") || p.has("tai_chinh.cong_no"))) return new Response("Không có quyền", { status: 403 });
  const { id } = await ctx.params;
  const rp = await db.query.report.findFirst({ where: eq(report.id, id) });
  if (!rp) return new Response("Không tìm thấy", { status: 404 });
  const buf = await readStored(rp.pdfPath);
  await audit(u, { action: "tai_phieu", entity: "mau", entityId: rp.sampleId, after: { phieu: rp.no } });
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${rp.no}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
