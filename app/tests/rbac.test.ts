import { beforeAll, describe, expect, it } from "vitest";
import { betterAuth } from "better-auth";
import { eq } from "drizzle-orm";
import { createDb, type Db } from "../src/db/create";
import { migrateDb } from "../src/db/migrate";
import { delegation, role, user } from "../src/db/schema";
import { authOptions } from "../src/lib/auth-options";
import { ensureDefaultRoles } from "../src/lib/seed-core";
import { createUserAccount, passwordProblem, setUserRoles } from "../src/lib/users-core";
import { getAccess, validateDelegation, writeAudit } from "../src/lib/rbac-core";
import { countActiveHolders, LockoutError, withLockoutGuard } from "../src/lib/admin-core";
import { DEFAULT_ROLES, isPermission } from "../src/lib/permissions";

let db: Db;
const makeAuth = (d: Db) => betterAuth({ ...authOptions(d), baseURL: "http://localhost", secret: "x".repeat(40) });
let auth: ReturnType<typeof makeAuth>;
const roleId: Record<string, string> = {};
let admin = "", gd = "", tnv = "";

beforeAll(async () => {
  db = createDb("pglite:memory");
  await migrateDb(db, "pglite:memory");
  await ensureDefaultRoles(db);
  for (const r of await db.query.role.findMany()) roleId[r.code] = r.id;
  auth = makeAuth(db);
  admin = await createUserAccount(auth as never, db, { email: "QT@asia.local ", name: "Quản trị", password: "matkhau12345", roleIds: [roleId.quan_tri] });
  gd = await createUserAccount(auth as never, db, { email: "gd@asia.local", name: "Giám đốc", password: "matkhau12345", roleIds: [roleId.giam_doc] });
  tnv = await createUserAccount(auth as never, db, { email: "tnv@asia.local", name: "Thử nghiệm viên", password: "matkhau12345", roleIds: [roleId.thu_nghiem_vien] });
}, 60_000);

describe("Danh mục quyền & vai trò mặc định", () => {
  it("vai trò mặc định chỉ dùng quyền có trong danh mục", () => {
    for (const r of DEFAULT_ROLES) for (const p of r.permissions) expect(isPermission(p), `${r.code}:${p}`).toBe(true);
  });
  it("tạo đủ 8 vai trò, chạy lại không tạo trùng", async () => {
    expect(Object.keys(roleId)).toHaveLength(8);
    expect(await ensureDefaultRoles(db)).toEqual([]);
  });
});

describe("Tài khoản", () => {
  it("email được chuẩn hóa chữ thường", async () => {
    const u = await db.query.user.findFirst({ where: eq(user.id, admin) });
    expect(u?.email).toBe("qt@asia.local");
  });
  it("không tạo trùng email", async () => {
    await expect(createUserAccount(auth as never, db, { email: "qt@asia.local", name: "X", password: "matkhau12345", roleIds: [] })).rejects.toThrow(/đã có/);
  });
  it("mật khẩu yếu bị từ chối", () => {
    expect(passwordProblem("ngan1")).toMatch(/10 ký tự/);
    expect(passwordProblem("chiCoChuKhongSo")).toMatch(/chữ và số/);
    expect(passwordProblem("hople123456")).toBeNull();
  });
  it("đăng nhập được bằng mật khẩu đã đặt", async () => {
    const r = await auth.api.signInEmail({ body: { email: "tnv@asia.local", password: "matkhau12345" } });
    expect(r.user.id).toBe(tnv);
  });
  it("tài khoản bị khóa không đăng nhập được", async () => {
    await db.update(user).set({ active: false }).where(eq(user.id, tnv));
    await expect(auth.api.signInEmail({ body: { email: "tnv@asia.local", password: "matkhau12345" } })).rejects.toBeTruthy();
    await db.update(user).set({ active: true }).where(eq(user.id, tnv));
  });
});

describe("Quyền hiệu lực", () => {
  it("thử nghiệm viên được nhập số liệu nhưng không được duyệt", async () => {
    const a = await getAccess(db, tnv);
    expect(a.permissions.has("thu_nghiem.nhap")).toBe(true);
    expect(a.permissions.has("ket_qua.duyet")).toBe(false);
    expect(a.requires2fa).toBe(false);
  });
  it("giám đốc bắt buộc 2 lớp", async () => {
    expect((await getAccess(db, gd)).requires2fa).toBe(true);
  });
  it("sửa quyền của vai trò có hiệu lực ngay", async () => {
    const { rolePermission } = await import("../src/db/schema");
    await db.insert(rolePermission).values({ roleId: roleId.thu_nghiem_vien, permission: "cau_hinh.xem" });
    expect((await getAccess(db, tnv)).permissions.has("cau_hinh.xem")).toBe(true);
  });
});

describe("Ủy quyền", () => {
  const now = new Date();
  const later = new Date(now.getTime() + 3 * 86400000);
  it("kiểm tra hợp lệ", async () => {
    expect(await validateDelegation(db, { fromUserId: gd, toUserId: gd, roleId: roleId.giam_doc, startsAt: now, endsAt: later, reason: "x" })).toMatch(/chính mình/);
    expect(await validateDelegation(db, { fromUserId: gd, toUserId: tnv, roleId: roleId.giam_doc, startsAt: later, endsAt: now, reason: "x" })).toMatch(/sau ngày bắt đầu/);
    expect(await validateDelegation(db, { fromUserId: tnv, toUserId: gd, roleId: roleId.giam_doc, startsAt: now, endsAt: later, reason: "x" })).toMatch(/không giữ/);
    expect(await validateDelegation(db, { fromUserId: gd, toUserId: tnv, roleId: roleId.giam_doc, startsAt: now, endsAt: later, reason: " " })).toMatch(/lý do/);
    expect(await validateDelegation(db, { fromUserId: gd, toUserId: tnv, roleId: roleId.giam_doc, startsAt: now, endsAt: later, reason: "Công tác" })).toBeNull();
  });
  it("người nhận có quyền trong thời hạn, mất quyền khi hết hạn hoặc bị thu hồi", async () => {
    const start = new Date(now.getTime() - 3600_000);
    const [d] = await db.insert(delegation).values({ fromUserId: gd, toUserId: tnv, roleId: roleId.giam_doc, startsAt: start, endsAt: later, reason: "Công tác", createdBy: admin }).returning();
    const during = await getAccess(db, tnv, now);
    expect(during.permissions.has("ket_qua.duyet")).toBe(true);
    expect(during.requires2fa).toBe(true);
    expect(during.roles.some((r) => r.via === "uy_quyen" && r.fromName === "Giám đốc")).toBe(true);
    expect((await getAccess(db, tnv, new Date(later.getTime() + 1000))).permissions.has("ket_qua.duyet")).toBe(false);
    await db.update(delegation).set({ revokedAt: new Date() }).where(eq(delegation.id, d.id));
    expect((await getAccess(db, tnv, now)).permissions.has("ket_qua.duyet")).toBe(false);
  });
});

describe("Chống tự khóa cửa", () => {
  it("không cho bỏ vai trò quản trị của người quản trị cuối cùng", async () => {
    expect(await countActiveHolders(db, "he_thong.vai_tro")).toBe(1);
    await expect(withLockoutGuard(db, (tx) => setUserRoles(tx, admin, [roleId.chi_xem]))).rejects.toBeInstanceOf(LockoutError);
    expect((await getAccess(db, admin)).permissions.has("he_thong.vai_tro")).toBe(true); // đã hoàn tác
  });
  it("không cho khóa người quản trị cuối cùng", async () => {
    await expect(withLockoutGuard(db, async (tx) => { await tx.update(user).set({ active: false }).where(eq(user.id, admin)); })).rejects.toBeInstanceOf(LockoutError);
  });
  it("không cho gỡ quyền quản trị khỏi vai trò khi chỉ vai trò đó có quyền", async () => {
    const { rolePermission } = await import("../src/db/schema");
    const { and } = await import("drizzle-orm");
    await expect(withLockoutGuard(db, async (tx) => { await tx.delete(rolePermission).where(and(eq(rolePermission.roleId, roleId.quan_tri), eq(rolePermission.permission, "he_thong.vai_tro"))); })).rejects.toBeInstanceOf(LockoutError);
  });
});

describe("Nhật ký", () => {
  it("ghi được sự kiện", async () => {
    await writeAudit(db, { actorId: admin, actorName: "Quản trị", action: "sua_vai_tro", entity: "vai_tro", entityId: roleId.chi_xem, before: { a: 1 }, after: { a: 2 } });
    const { auditLog } = await import("../src/db/schema");
    const rows = await db.select().from(auditLog).where(eq(auditLog.entityId, roleId.chi_xem));
    expect(rows.at(-1)?.after).toEqual({ a: 2 });
  });
  it("đăng nhập được ghi nhật ký (kể cả thất bại)", async () => {
    await auth.api.signInEmail({ body: { email: "gd@asia.local", password: "sai-mat-khau-1" } }).catch(() => {});
    const { auditLog } = await import("../src/db/schema");
    const rows = await db.select().from(auditLog);
    expect(rows.some((r) => r.action === "dang_nhap")).toBe(true);
    expect(rows.some((r) => r.action === "dang_nhap_that_bai")).toBe(true);
  });
});

void role;
