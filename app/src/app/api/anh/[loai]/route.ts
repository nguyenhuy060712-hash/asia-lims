import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { appMeta } from "@/db/schema";
import { getCurrentUser } from "@/lib/dal";
import { readStored } from "@/lib/files";
import { LOGO_KEY, signatureKey } from "@/lib/report-core";

/** Xem ảnh logo công ty (mọi người đã đăng nhập) hoặc ảnh chữ ký của CHÍNH MÌNH */
export async function GET(_req: Request, ctx: { params: Promise<{ loai: string }> }) {
  const u = await getCurrentUser();
  if (!u) return new Response("Chưa đăng nhập", { status: 401 });
  const { loai } = await ctx.params;
  const key = loai === "logo" ? LOGO_KEY : loai === "chu-ky" ? signatureKey(u.id) : null;
  if (!key) return new Response("Không tìm thấy", { status: 404 });
  const row = await db.query.appMeta.findFirst({ where: eq(appMeta.key, key) });
  if (!row) return new Response("Chưa có ảnh", { status: 404 });
  const buf = await readStored(row.value);
  return new Response(new Uint8Array(buf), {
    headers: { "Content-Type": row.value.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
