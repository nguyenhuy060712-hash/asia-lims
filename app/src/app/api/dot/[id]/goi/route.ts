import { db } from "@/db/client";
import { audit, getCurrentUser } from "@/lib/dal";
import { readStored } from "@/lib/files";
import { batchOverview } from "@/lib/intake-core";
import { zipStore } from "@/lib/zip";

/**
 * Một gói PDF cho cả đợt nhận (trả kết quả gộp): tệp ZIP chứa nguyên bản từng phiếu kết quả còn hiệu lực
 * (giữ nguyên tệp → mã băm/QR từng phiếu vẫn xác thực được). ?tat-ca=1: gồm cả phiếu đã trả.
 */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const u = await getCurrentUser();
  if (!u) return new Response("Chưa đăng nhập", { status: 401 });
  if (!u.access.permissions.has("tiep_nhan.tao")) return new Response("Không có quyền", { status: 403 });
  const { id } = await ctx.params;
  const ov = await batchOverview(db, id);
  if (!ov) return new Response("Không tìm thấy", { status: 404 });
  const all = new URL(req.url).searchParams.get("tat-ca") === "1";
  const list = ov.reps.filter((r) => r.status === "hieu_luc" && (all || !r.sentAt));
  if (!list.length) return new Response("Không có phiếu nào để tải", { status: 404 });
  const files = await Promise.all(list.map(async (r) => ({ name: `${r.no}.pdf`, data: new Uint8Array(await readStored(r.pdfPath)) })));
  const zip = zipStore(files);
  await audit(u, { action: "tai_goi_dot", entity: "dot_nhan", entityId: id, after: { ma: ov.b.code, phieu: list.map((r) => r.no) } });
  return new Response(new Uint8Array(zip), { headers: { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${ov.b.code}.zip"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
