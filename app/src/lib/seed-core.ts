import { eq } from "drizzle-orm";
import type { Db } from "@/db/create";
import { role, rolePermission } from "@/db/schema";
import { DEFAULT_ROLES } from "./permissions";

/**
 * Tạo các vai trò định nghĩa sẵn nếu CHƯA có.
 * Vai trò đã tồn tại thì giữ nguyên (tôn trọng chỉnh sửa của quản trị viên).
 */
export async function ensureDefaultRoles(db: Db) {
  const created: string[] = [];
  for (const r of DEFAULT_ROLES) {
    const existing = await db.query.role.findFirst({ where: eq(role.code, r.code) });
    if (existing) continue;
    const [row] = await db
      .insert(role)
      .values({ code: r.code, name: r.name, description: r.description, requires2fa: r.requires2fa, system: true })
      .returning({ id: role.id });
    await db.insert(rolePermission).values(r.permissions.map((permission) => ({ roleId: row.id, permission })));
    created.push(r.code);
  }
  return created;
}
