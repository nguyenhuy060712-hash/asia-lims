import { db } from "@/db/client";
import { audit, getCurrentUser } from "@/lib/dal";
import { LabError } from "@/lib/lab-core";
import { approverTitle, previewSnapshot } from "@/lib/report-core";
import { renderReportPdf } from "@/lib/pdf/report-pdf";

/**
 * Xem trước PDF phiếu kết quả của một mẫu (M7, M8, M14) – đúng nội dung sẽ in, số phiếu "XEM TRƯỚC", không lưu, không đổi trạng thái.
 * Chỉ người có quyền kiểm hoặc duyệt. ?ly-do=… (phát hành từng phần) · ?ket-luan=1 (in kết luận chung).
 */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const u = await getCurrentUser();
  if (!u) return new Response("Chưa đăng nhập", { status: 401 });
  if (!(u.access.permissions.has("ket_qua.soat_xet") || u.access.permissions.has("ket_qua.duyet"))) return new Response("Không có quyền", { status: 403 });
  const { id } = await ctx.params;
  const q = new URL(req.url).searchParams;
  try {
    const snap = await previewSnapshot(
      db, id,
      { id: u.id, name: u.name, title: approverTitle(u.access.permissions.has("ket_qua.duyet")) },
      { partialReason: q.get("ly-do"), overallConclusion: q.get("ket-luan") === "1" },
    );
    const buf = await renderReportPdf(snap);
    await audit(u, { action: "xem_truoc_phieu", entity: "mau", entityId: id });
    return new Response(new Uint8Array(buf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="xem-truoc.pdf"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (e) {
    if (e instanceof LabError) return new Response(e.message, { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    throw e;
  }
}
