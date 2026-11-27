import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db/client";
import { getCurrentUser } from "@/lib/dal";
import { filesRoot } from "@/lib/files";

/**
 * KIỂM TRA SỨC KHỎE (A13) – cho dịch vụ giám sát (Uptime Kuma, UptimeRobot…) và Docker.
 * Công khai: chỉ trả trạng thái chung. Chi tiết (CSDL, kho tệp, tuổi bản sao lưu, sao lưu ngoài) cho quản trị viên
 * đăng nhập hoặc khi gửi kèm tiêu đề x-health-token = HEALTH_TOKEN (đặt trong .env, không đưa vào chat).
 */
const hoursSince = (d: Date) => Math.round(((Date.now() - d.getTime()) / 3_600_000) * 10) / 10;

async function newestIn(dir: string, prefix: string) {
  try {
    const files = (await readdir(dir)).filter((f) => f.startsWith(prefix));
    let best: Date | null = null;
    for (const f of files) {
      const t = (await stat(path.join(/* turbopackIgnore: true */ dir, f))).mtime;
      if (!best || t > best) best = t;
    }
    return best;
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  await connection();
  const checks: Record<string, { ok: boolean; note?: string }> = {};
  try {
    await db.execute(sql`select 1`);
    checks.csdl = { ok: true };
  } catch {
    checks.csdl = { ok: false, note: "Không kết nối được CSDL" };
  }
  try {
    await mkdir(filesRoot(), { recursive: true });
    const probe = path.join(/* turbopackIgnore: true */ filesRoot(), `.suc-khoe-${process.pid}`);
    await writeFile(probe, "ok");
    await rm(probe);
    checks.kho_tep = { ok: true };
  } catch {
    checks.kho_tep = { ok: false, note: "Không ghi được kho tệp (FILES_DIR)" };
  }
  const bdir = process.env.BACKUP_DIR ?? "./backups";
  const last = await newestIn(bdir, "asia-lims-");
  checks.sao_luu = last ? { ok: hoursSince(last) < 30, note: `bản mới nhất ${hoursSince(last)} giờ trước` } : { ok: false, note: "Chưa thấy bản sao lưu nào" };
  const off = await newestIn(bdir, "offsite-ok");
  checks.sao_luu_ngoai = off ? { ok: hoursSince(off) < 30, note: `chép ra ngoài ${hoursSince(off)} giờ trước` } : { ok: false, note: "Chưa chép bản sao lưu ra ngoài VPS (docker/offsite-backup.sh)" };

  const critical = checks.csdl.ok && checks.kho_tep.ok;
  const token = process.env.HEALTH_TOKEN;
  let detail = !!token && req.headers.get("x-health-token") === token;
  if (!detail) {
    const u = await getCurrentUser().catch(() => null);
    detail = !!u?.access.permissions.has("he_thong.nguoi_dung");
  }
  const body = detail
    ? { trang_thai: critical ? (Object.values(checks).every((c) => c.ok) ? "tot" : "canh_bao") : "loi", luc: new Date().toISOString(), kiem_tra: checks }
    : { trang_thai: critical ? "tot" : "loi" };
  return Response.json(body, { status: critical ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
