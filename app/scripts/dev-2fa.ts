/**
 * TẮT / BẬT LẠI XÁC THỰC 2 LỚP – CHỈ MÁY PHÁT TRIỂN (để demo đăng nhập nhanh)
 *   npm run dev:2fa -- tat   → bỏ yêu cầu 2 lớp ở mọi vai trò + gỡ 2 lớp của các tài khoản demo.*
 *   npm run dev:2fa -- bat   → bật lại yêu cầu 2 lớp cho Quản trị, Giám đốc, Trưởng phòng (như mặc định)
 * TỰ TỪ CHỐI khi NODE_ENV=production hoặc CSDL không phải PGlite (máy chủ thật). Dừng `npm run dev` trước khi chạy.
 */
import "./env";
import { eq, inArray, like } from "drizzle-orm";
import { createDb } from "../src/db/create";
import { role, twoFactor, user } from "../src/db/schema";
import { DEFAULT_ROLES } from "../src/lib/permissions";

const url = process.env.DATABASE_URL;
if (process.env.NODE_ENV === "production" || (url && !url.startsWith("pglite:"))) {
  console.error("✗ Từ chối: chỉ dùng trên máy phát triển (PGlite).");
  process.exit(1);
}
const mode = process.argv[2];
if (mode !== "tat" && mode !== "bat") {
  console.error("Dùng: npm run dev:2fa -- tat | bat");
  process.exit(1);
}
const db = createDb(url);
if (mode === "tat") {
  await db.update(role).set({ requires2fa: false });
  const demo = await db.select({ id: user.id }).from(user).where(like(user.email, "demo.%@asia.local"));
  if (demo.length) {
    await db.delete(twoFactor).where(inArray(twoFactor.userId, demo.map((d) => d.id)));
    await db.update(user).set({ twoFactorEnabled: false }).where(inArray(user.id, demo.map((d) => d.id)));
  }
  console.log(`✓ Đã tắt yêu cầu 2 lớp (máy thử) và gỡ 2 lớp của ${demo.length} tài khoản demo.`);
} else {
  for (const r of DEFAULT_ROLES) await db.update(role).set({ requires2fa: r.requires2fa }).where(eq(role.code, r.code));
  console.log("✓ Đã bật lại yêu cầu 2 lớp cho các vai trò mặc định (Quản trị, Giám đốc, Trưởng phòng).");
}
process.exit(0);
