import { and, eq, gt, inArray, isNull, lte } from "drizzle-orm";
import type { Db } from "@/db/create";
import { auditLog, delegation, role, rolePermission, userRole } from "@/db/schema";
import { isPermission, type Permission } from "./permissions";

export type RoleGrant = { id: string; code: string; name: string; via: "truc_tiep" | "uy_quyen"; until?: Date; fromName?: string };
export type Access = { roles: RoleGrant[]; permissions: Set<Permission>; requires2fa: boolean };

/**
 * Quyền hiệu lực của một người = quyền của các vai trò được gán trực tiếp
 * + quyền của các vai trò được ỦY QUYỀN đang còn hiệu lực tại thời điểm `now`.
 */
export async function getAccess(db: Db, userId: string, now = new Date()): Promise<Access> {
  const direct = await db
    .select({ id: role.id, code: role.code, name: role.name, requires2fa: role.requires2fa })
    .from(userRole)
    .innerJoin(role, eq(role.id, userRole.roleId))
    .where(eq(userRole.userId, userId));

  const delegated = await db.query.delegation.findMany({
    where: and(eq(delegation.toUserId, userId), lte(delegation.startsAt, now), gt(delegation.endsAt, now), isNull(delegation.revokedAt)),
    with: { role: true, from: { columns: { name: true } } },
  });

  const roles: RoleGrant[] = [
    ...direct.map((r) => ({ id: r.id, code: r.code, name: r.name, via: "truc_tiep" as const })),
    ...delegated.map((d) => ({ id: d.role.id, code: d.role.code, name: d.role.name, via: "uy_quyen" as const, until: d.endsAt, fromName: d.from.name })),
  ];
  const roleIds = [...new Set(roles.map((r) => r.id))];
  const perms = roleIds.length
    ? await db.select({ p: rolePermission.permission }).from(rolePermission).where(inArray(rolePermission.roleId, roleIds))
    : [];

  return {
    roles,
    permissions: new Set(perms.map((x) => x.p).filter(isPermission)),
    // Bắt buộc 2 lớp theo vai trò gán TRỰC TIẾP và cả vai trò được ủy quyền
    requires2fa: direct.some((r) => r.requires2fa) || delegated.some((d) => d.role.requires2fa),
  };
}

export function can(access: Pick<Access, "permissions">, p: Permission) {
  return access.permissions.has(p);
}

export type AuditInput = {
  actorId?: string | null;
  actorName?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
  reason?: string | null;
  ip?: string | null;
};

/** Ghi nhật ký – chỉ thêm, không sửa/xóa */
export async function writeAudit(db: Db, a: AuditInput) {
  await db.insert(auditLog).values({
    actorId: a.actorId ?? null,
    actorName: a.actorName ?? null,
    action: a.action,
    entity: a.entity,
    entityId: a.entityId ?? null,
    before: (a.before ?? null) as object | null,
    after: (a.after ?? null) as object | null,
    reason: a.reason ?? null,
    ip: a.ip ?? null,
  });
}

/** Kiểm tra hợp lệ một ủy quyền trước khi tạo */
export async function validateDelegation(
  db: Db,
  d: { fromUserId: string; toUserId: string; roleId: string; startsAt: Date; endsAt: Date; reason: string },
): Promise<string | null> {
  if (d.fromUserId === d.toUserId) return "Không thể ủy quyền cho chính mình.";
  if (!(d.endsAt > d.startsAt)) return "Ngày kết thúc phải sau ngày bắt đầu.";
  if (d.endsAt.getTime() - d.startsAt.getTime() > 1000 * 60 * 60 * 24 * 90) return "Ủy quyền tối đa 90 ngày.";
  if (!d.reason.trim()) return "Phải ghi lý do ủy quyền.";
  const holds = await db.query.userRole.findFirst({ where: and(eq(userRole.userId, d.fromUserId), eq(userRole.roleId, d.roleId)) });
  if (!holds) return "Người ủy quyền không giữ vai trò này.";
  return null;
}
