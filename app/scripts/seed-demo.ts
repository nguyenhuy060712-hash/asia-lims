/**
 * Tài khoản DEMO cho máy phát triển / buổi demo: npm run seed:demo
 * - Mỗi vai trò định nghĩa sẵn có 1 tài khoản demo.<ma_vai_tro>@asia.local
 * - Mật khẩu demo chung: Demo-asia-2026 (chỉ dùng thử, KHÔNG dùng cho dữ liệu thật)
 * - TỰ TỪ CHỐI chạy khi NODE_ENV=production hoặc CSDL không phải PGlite (máy chủ thật).
 */
import "./env";
import { betterAuth } from "better-auth";
import { createDb } from "../src/db/create";
import { migrateDb } from "../src/db/migrate";
import { authOptions } from "../src/lib/auth-options";
import { bootstrapData } from "../src/lib/bootstrap";
import { createUserAccount } from "../src/lib/users-core";
import { role, rolePermission } from "../src/db/schema";
import { ALL_PERMISSIONS } from "../src/lib/permissions";

export const DEMO_PASSWORD = "Demo-asia-2026";
const url = process.env.DATABASE_URL;
if (process.env.NODE_ENV === "production" || (url && !url.startsWith("pglite:"))) {
  console.error("✗ Từ chối: tài khoản demo chỉ dành cho máy phát triển (PGlite).");
  process.exit(1);
}

const NAMES: Record<string, [string, string]> = {
  quan_tri: ["Demo Quản trị", "Quản trị hệ thống"],
  giam_doc: ["Demo Giám đốc", "Giám đốc"],
  truong_phong: ["Demo Trưởng phòng", "Trưởng phòng thí nghiệm"],
  thu_nghiem_vien: ["Demo Thử nghiệm viên", "Thử nghiệm viên"],
  tiep_nhan: ["Demo Tiếp nhận", "Nhân viên tiếp nhận mẫu"],
  ke_toan: ["Demo Kế toán", "Kế toán"],
  ql_ky_thuat: ["Demo QL kỹ thuật", "Quản lý kỹ thuật"],
  chi_xem: ["Demo Chỉ xem", "Khách xem"],
  toan_quyen: ["Demo Toàn quyền", "Toàn quyền (chỉ máy thử)"],
};

const db = createDb(url);
await migrateDb(db, url);
await bootstrapData(db);
const auth = betterAuth(authOptions(db));
// Vai trò "Toàn quyền" – đủ mọi quyền, CHỈ để xem hết màn hình trên máy thử (bốn mắt vẫn áp dụng: không tự soát xét/duyệt việc mình làm)
let full = await db.query.role.findFirst({ where: (t, { eq }) => eq(t.code, "toan_quyen") });
if (!full) [full] = await db.insert(role).values({ code: "toan_quyen", name: "Toàn quyền (demo)", description: "Chỉ dùng trên máy thử – xem mọi màn hình", requires2fa: false }).returning();
await db.insert(rolePermission).values(ALL_PERMISSIONS.map((permission) => ({ roleId: full!.id, permission }))).onConflictDoNothing();
for (const r of await db.query.role.findMany()) {
  const email = `demo.${r.code}@asia.local`;
  if (await db.query.user.findFirst({ where: (t, { eq }) => eq(t.email, email) })) continue;
  const [name, title] = NAMES[r.code] ?? [`Demo ${r.name}`, r.name];
  await createUserAccount(auth as never, db, { email, name, title, password: DEMO_PASSWORD, roleIds: [r.id] });
  console.log(`✓ ${email}`);
}
console.log("Xong. Mật khẩu demo ghi ở đầu tệp scripts/seed-demo.ts");
process.exit(0);
