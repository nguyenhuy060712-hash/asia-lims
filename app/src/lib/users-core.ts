import { eq } from "drizzle-orm";
import type { Db } from "@/db/create";
import { user, userRole } from "@/db/schema";

/** Phần tối thiểu của Better Auth cần để tạo tài khoản / đặt mật khẩu */
type AuthLike = {
  $context: Promise<{
    internalAdapter: {
      createUser: (u: Record<string, unknown>) => Promise<{ id: string }>;
      linkAccount: (a: Record<string, unknown>) => Promise<unknown>;
      updatePassword: (userId: string, hash: string) => Promise<void>;
      findUserByEmail: (email: string) => Promise<unknown>;
      deleteUserSessions: (userId: string) => Promise<void>;
    };
    password: { hash: (p: string) => Promise<string>; config: { minPasswordLength: number } };
  }>;
};

export function normalizeEmail(e: string) {
  return e.trim().toLowerCase();
}

export function passwordProblem(pw: string, min = 10): string | null {
  if (pw.length < min) return `Mật khẩu phải có ít nhất ${min} ký tự.`;
  if (!/[a-zA-Z]/.test(pw) || !/\d/.test(pw)) return "Mật khẩu phải có cả chữ và số.";
  return null;
}

/** Quản trị viên tạo tài khoản (không có tự đăng ký) */
export async function createUserAccount(
  auth: AuthLike,
  db: Db,
  input: { email: string; name: string; title?: string; password: string; roleIds: string[] },
) {
  const ctx = await auth.$context;
  const email = normalizeEmail(input.email);
  const problem = passwordProblem(input.password, ctx.password.config.minPasswordLength);
  if (problem) throw new Error(problem);
  if (await ctx.internalAdapter.findUserByEmail(email)) throw new Error("Email này đã có tài khoản.");
  const u = await ctx.internalAdapter.createUser({ email, name: input.name.trim(), title: input.title?.trim() ?? "", active: true, emailVerified: true });
  await ctx.internalAdapter.linkAccount({ providerId: "credential", accountId: u.id, userId: u.id, password: await ctx.password.hash(input.password) });
  if (input.roleIds.length) await db.insert(userRole).values(input.roleIds.map((roleId) => ({ userId: u.id, roleId })));
  return u.id;
}

export async function setUserPassword(auth: AuthLike, userId: string, password: string) {
  const ctx = await auth.$context;
  const problem = passwordProblem(password, ctx.password.config.minPasswordLength);
  if (problem) throw new Error(problem);
  await ctx.internalAdapter.updatePassword(userId, await ctx.password.hash(password));
  await ctx.internalAdapter.deleteUserSessions(userId);
}

export async function setUserRoles(db: Db, userId: string, roleIds: string[]) {
  await db.delete(userRole).where(eq(userRole.userId, userId));
  if (roleIds.length) await db.insert(userRole).values(roleIds.map((roleId) => ({ userId, roleId })));
}

/** Khóa/mở tài khoản – không bao giờ xóa (giữ lịch sử, nhật ký) */
export async function setUserActive(auth: AuthLike, db: Db, userId: string, active: boolean) {
  await db.update(user).set({ active }).where(eq(user.id, userId));
  if (!active) await signOutEverywhere(auth, userId);
}

export async function signOutEverywhere(auth: AuthLike, userId: string) {
  await (await auth.$context).internalAdapter.deleteUserSessions(userId);
}
