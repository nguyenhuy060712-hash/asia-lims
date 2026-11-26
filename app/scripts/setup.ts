/**
 * Chuẩn bị máy phát triển lần đầu: npm run setup
 * 1. Tạo .env.local từ .env.example (nếu chưa có), tự sinh khóa bí mật & mật khẩu quản trị ban đầu
 * 2. Cập nhật cấu trúc CSDL
 * 3. Tạo vai trò định nghĩa sẵn + tài khoản quản trị đầu tiên
 * Mật khẩu quản trị chỉ lưu trong .env.local (không đưa lên Git, không in ra màn hình).
 */
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const ENV = ".env.local";
if (!existsSync(ENV)) copyFileSync(".env.example", ENV);
let text = readFileSync(ENV, "utf8");
const fill = (key: string, value: string) => {
  const re = new RegExp(`^${key}=\\s*$`, "m");
  if (re.test(text)) text = text.replace(re, `${key}=${value}`);
};
fill("BETTER_AUTH_SECRET", randomBytes(32).toString("base64url"));
fill("SEED_ADMIN_PASSWORD", `Asia-${randomBytes(9).toString("base64url")}9`);
writeFileSync(ENV, text);
process.loadEnvFile(ENV);

const { createDb } = await import("../src/db/create");
const { migrateDb } = await import("../src/db/migrate");
const { bootstrapData } = await import("../src/lib/bootstrap");
const { createUserAccount } = await import("../src/lib/users-core");
const { authOptions } = await import("../src/lib/auth-options");
const { betterAuth } = await import("better-auth");
const { role } = await import("../src/db/schema");
const { eq } = await import("drizzle-orm");

const db = createDb(process.env.DATABASE_URL);
await migrateDb(db, process.env.DATABASE_URL);
console.log("✓ Cấu trúc CSDL đã cập nhật");

const b = await bootstrapData(db);
console.log(b.roles.length ? `✓ Đã tạo vai trò: ${b.roles.join(", ")}` : "✓ Vai trò đã có sẵn");
if (b.newPerms.length) console.log(`✓ Quyền mới đã gán cho vai trò mặc định: ${b.newPerms.join(", ")}`);
console.log(`✓ Danh mục: thêm ${b.catalog.groups} nhóm, ${b.catalog.params} chỉ tiêu, ${b.standards} văn bản, ${b.rooms} phòng`);

const email = process.env.SEED_ADMIN_EMAIL ?? "quantri@asia.local";
const auth = betterAuth(authOptions(db));
const existing = await db.query.user.findFirst({ where: (t, { eq: e }) => e(t.email, email) });
if (existing) {
  console.log(`✓ Tài khoản quản trị ${email} đã có`);
} else {
  const admin = await db.query.role.findFirst({ where: eq(role.code, "quan_tri") });
  await createUserAccount(auth as never, db, {
    email,
    name: process.env.SEED_ADMIN_NAME ?? "Quản trị hệ thống",
    title: "Quản trị hệ thống",
    password: process.env.SEED_ADMIN_PASSWORD!,
    roleIds: admin ? [admin.id] : [],
  });
  console.log(`✓ Đã tạo tài khoản quản trị ${email} – mật khẩu ban đầu nằm trong tệp ${ENV} (SEED_ADMIN_PASSWORD)`);
}
process.exit(0);
