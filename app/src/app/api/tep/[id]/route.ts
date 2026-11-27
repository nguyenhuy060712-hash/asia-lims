import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { attachment } from "@/db/schema";
import { LAB_VIEW, getCurrentUser } from "@/lib/dal";
import { readStored } from "@/lib/files";

/** Tải / xem tệp đính kèm của phiếu yêu cầu, mẫu, mẻ thử – chỉ người có quyền phần thí nghiệm */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const u = await getCurrentUser();
  if (!u) return new Response("Chưa đăng nhập", { status: 401 });
  if (!LAB_VIEW.some((p) => u.access.permissions.has(p))) return new Response("Không có quyền", { status: 403 });
  const { id } = await ctx.params;
  const f = await db.query.attachment.findFirst({ where: eq(attachment.id, id) });
  if (!f) return new Response("Không tìm thấy", { status: 404 });
  const buf = await readStored(f.path);
  const inline = f.mime.startsWith("image/") || f.mime === "application/pdf";
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": inline ? f.mime : "application/octet-stream",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(f.name)}`,
      "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
    },
  });
}
