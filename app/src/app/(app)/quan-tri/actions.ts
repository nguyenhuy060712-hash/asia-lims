"use server";

import { and, eq, isNull } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { delegation, role, rolePermission, user } from "@/db/schema";
import { auth } from "@/lib/auth";
import { audit, checkPermission } from "@/lib/dal";
import { isPermission } from "@/lib/permissions";
import { validateDelegation } from "@/lib/rbac-core";
import { roleUsage, withLockoutGuard } from "@/lib/admin-core";
import { createUserAccount, normalizeEmail, setUserPassword, setUserRoles, signOutEverywhere } from "@/lib/users-core";
import type { ActionResult } from "@/components/action-form";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const fail = (e: unknown): ActionResult => ({ error: e instanceof Error ? e.message : "Có lỗi xảy ra, thử lại." });

/* ===== Người dùng ===== */
export async function createUserAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("he_thong.nguoi_dung");
  if ("error" in c) return c;
  const input = { email: normalizeEmail(str(fd, "email")), name: str(fd, "name"), title: str(fd, "title"), password: String(fd.get("password") ?? ""), roleIds: fd.getAll("roles").map(String) };
  if (!input.name) return { error: "Nhập họ tên." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email)) return { error: "Email không hợp lệ." };
  let id: string;
  try {
    id = await createUserAccount(auth as never, db, input);
  } catch (e) {
    return fail(e);
  }
  await audit(c.user, { action: "tao_nguoi_dung", entity: "nguoi_dung", entityId: id, after: { email: input.email, name: input.name, title: input.title, roleIds: input.roleIds } });
  redirect(`/quan-tri/nguoi-dung/${id}?moi=1`);
}

export async function updateUserAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("he_thong.nguoi_dung");
  if ("error" in c) return c;
  const id = str(fd, "id");
  const before = await db.query.user.findFirst({ where: eq(user.id, id) });
  if (!before) return { error: "Không tìm thấy người dùng." };
  const roleIds = fd.getAll("roles").map(String);
  const name = str(fd, "name");
  if (!name) return { error: "Nhập họ tên." };
  try {
    await withLockoutGuard(db, async (tx) => {
      await tx.update(user).set({ name, title: str(fd, "title") }).where(eq(user.id, id));
      await setUserRoles(tx, id, roleIds);
    });
  } catch (e) {
    return fail(e);
  }
  await audit(c.user, { action: "sua_nguoi_dung", entity: "nguoi_dung", entityId: id, before: { name: before.name, title: before.title }, after: { name, title: str(fd, "title"), roleIds } });
  refresh();
  return { ok: "Đã lưu thay đổi." };
}

export async function setActiveAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("he_thong.nguoi_dung");
  if ("error" in c) return c;
  const id = str(fd, "id");
  const active = str(fd, "active") === "1";
  const reason = str(fd, "reason");
  if (id === c.user.id && !active) return { error: "Bạn không thể tự khóa tài khoản của mình." };
  if (!active && !reason) return { error: "Ghi lý do khóa tài khoản." };
  try {
    await withLockoutGuard(db, async (tx) => {
      await tx.update(user).set({ active }).where(eq(user.id, id));
    });
    // Đăng xuất khỏi mọi thiết bị – làm SAU giao dịch (PGlite chỉ có một kết nối)
    if (!active) await signOutEverywhere(auth as never, id);
  } catch (e) {
    return fail(e);
  }
  await audit(c.user, { action: active ? "mo_khoa_nguoi_dung" : "khoa_nguoi_dung", entity: "nguoi_dung", entityId: id, reason });
  refresh();
  return { ok: active ? "Đã mở khóa tài khoản." : "Đã khóa tài khoản và đăng xuất khỏi mọi thiết bị." };
}

export async function resetPasswordAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("he_thong.nguoi_dung");
  if ("error" in c) return c;
  const id = str(fd, "id");
  try {
    await setUserPassword(auth as never, id, String(fd.get("password") ?? ""));
  } catch (e) {
    return fail(e);
  }
  await audit(c.user, { action: "dat_lai_mat_khau", entity: "nguoi_dung", entityId: id });
  return { ok: "Đã đặt mật khẩu mới. Người dùng bị đăng xuất khỏi mọi thiết bị – hãy báo mật khẩu tạm trực tiếp cho họ." };
}

/* ===== Vai trò ===== */
export async function saveRoleAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("he_thong.vai_tro");
  if ("error" in c) return c;
  const id = str(fd, "id");
  const name = str(fd, "name");
  const code = str(fd, "code").toLowerCase().replace(/[^a-z0-9_]/g, "_");
  const perms = fd.getAll("perms").map(String).filter(isPermission);
  const data = { name, description: str(fd, "description"), requires2fa: fd.get("requires2fa") === "on" };
  if (!name) return { error: "Nhập tên vai trò." };
  let roleId = id;
  let before: unknown = null;
  try {
    await withLockoutGuard(db, async (tx) => {
      if (id) {
        const old = await tx.query.role.findFirst({ where: eq(role.id, id), with: { permissions: true } });
        if (!old) throw new Error("Không tìm thấy vai trò.");
        before = { ...data, name: old.name, description: old.description, requires2fa: old.requires2fa, perms: old.permissions.map((p) => p.permission) };
        await tx.update(role).set(data).where(eq(role.id, id));
        await tx.delete(rolePermission).where(eq(rolePermission.roleId, id));
      } else {
        if (!code) throw new Error("Nhập mã vai trò.");
        if (await tx.query.role.findFirst({ where: eq(role.code, code) })) throw new Error("Mã vai trò đã tồn tại.");
        const [r] = await tx.insert(role).values({ ...data, code }).returning({ id: role.id });
        roleId = r.id;
      }
      if (perms.length) await tx.insert(rolePermission).values(perms.map((permission) => ({ roleId, permission })));
    });
  } catch (e) {
    return fail(e);
  }
  await audit(c.user, { action: id ? "sua_vai_tro" : "tao_vai_tro", entity: "vai_tro", entityId: roleId, before, after: { ...data, perms } });
  if (!id) redirect(`/quan-tri/vai-tro/${roleId}?moi=1`);
  refresh();
  return { ok: "Đã lưu vai trò. Quyền mới có hiệu lực ngay." };
}

export async function deleteRoleAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("he_thong.vai_tro");
  if ("error" in c) return c;
  const id = str(fd, "id");
  const r = await db.query.role.findFirst({ where: eq(role.id, id) });
  if (!r) return { error: "Không tìm thấy vai trò." };
  if (r.system) return { error: "Vai trò định nghĩa sẵn không xóa được (có thể bỏ bớt quyền)." };
  if (await roleUsage(db, id)) return { error: "Vai trò đang được gán cho người dùng. Bỏ gán trước khi xóa." };
  if (await db.query.delegation.findFirst({ where: eq(delegation.roleId, id) })) return { error: "Vai trò đã từng được ủy quyền nên được giữ lại để tra cứu lịch sử." };
  await db.delete(role).where(eq(role.id, id));
  await audit(c.user, { action: "xoa_vai_tro", entity: "vai_tro", entityId: id, before: { code: r.code, name: r.name } });
  redirect("/quan-tri/vai-tro");
}

/* ===== Ủy quyền ===== */
export async function createDelegationAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("he_thong.uy_quyen");
  if ("error" in c) return c;
  const d = {
    fromUserId: str(fd, "from"),
    toUserId: str(fd, "to"),
    roleId: str(fd, "role"),
    startsAt: new Date(str(fd, "start")),
    endsAt: new Date(str(fd, "end")),
    reason: str(fd, "reason"),
  };
  if (isNaN(d.startsAt.getTime()) || isNaN(d.endsAt.getTime())) return { error: "Chọn thời gian bắt đầu và kết thúc." };
  const problem = await validateDelegation(db, d);
  if (problem) return { error: problem };
  const [row] = await db.insert(delegation).values({ ...d, createdBy: c.user.id }).returning({ id: delegation.id });
  await audit(c.user, { action: "tao_uy_quyen", entity: "uy_quyen", entityId: row.id, after: d, reason: d.reason });
  refresh();
  return { ok: "Đã tạo ủy quyền." };
}

export async function revokeDelegationAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("he_thong.uy_quyen");
  if ("error" in c) return c;
  const id = str(fd, "id");
  await db.update(delegation).set({ revokedAt: new Date() }).where(and(eq(delegation.id, id), isNull(delegation.revokedAt)));
  await audit(c.user, { action: "thu_hoi_uy_quyen", entity: "uy_quyen", entityId: id });
  refresh();
  return { ok: "Đã thu hồi ủy quyền." };
}
