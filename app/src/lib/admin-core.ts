import { and, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db/create";
import { role, rolePermission, user, userRole } from "@/db/schema";
import type { Permission } from "./permissions";

/**
 * Chống "tự khóa cửa": luôn phải còn ít nhất 1 người dùng đang hoạt động
 * giữ quyền quản lý vai trò & người dùng (qua vai trò gán trực tiếp).
 */
export async function countActiveHolders(db: Db, p: Permission): Promise<number> {
  const roles = await db.select({ id: rolePermission.roleId }).from(rolePermission).where(eq(rolePermission.permission, p));
  if (!roles.length) return 0;
  const rows = await db
    .selectDistinct({ id: user.id })
    .from(userRole)
    .innerJoin(user, eq(user.id, userRole.userId))
    .where(and(inArray(userRole.roleId, roles.map((r) => r.id)), eq(user.active, true)));
  return rows.length;
}

export const CRITICAL: Permission[] = ["he_thong.vai_tro", "he_thong.nguoi_dung"];

/** Chạy thay đổi trong giao dịch, sau đó kiểm tra còn người quản trị; nếu không thì hủy toàn bộ */
export async function withLockoutGuard<T>(db: Db, fn: (tx: Db) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    const r = await fn(tx as unknown as Db);
    for (const p of CRITICAL) {
      if ((await countActiveHolders(tx as unknown as Db, p)) === 0) {
        throw new LockoutError();
      }
    }
    return r;
  }) as Promise<T>;
}

export class LockoutError extends Error {
  constructor() {
    super("Thao tác này sẽ khiến không còn ai quản trị được hệ thống. Hãy gán quyền quản trị cho người khác trước.");
  }
}

export async function roleUsage(db: Db, roleId: string) {
  const users = await db.select({ id: userRole.userId }).from(userRole).where(eq(userRole.roleId, roleId));
  return users.length;
}

export async function getRole(db: Db, id: string) {
  const r = await db.query.role.findFirst({ where: eq(role.id, id), with: { permissions: true } });
  return r ?? null;
}

/** Người dùng đang hoạt động có một quyền (ví dụ danh sách thử nghiệm viên để giao việc) */
export async function usersWithPermission(db: Db, p: Permission) {
  const roles = await db.select({ id: rolePermission.roleId }).from(rolePermission).where(eq(rolePermission.permission, p));
  if (!roles.length) return [];
  return db.selectDistinct({ id: user.id, name: user.name }).from(userRole).innerJoin(user, eq(user.id, userRole.userId))
    .where(and(inArray(userRole.roleId, roles.map((r) => r.id)), eq(user.active, true))).orderBy(user.name);
}
