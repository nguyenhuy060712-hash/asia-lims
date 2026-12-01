import { relations } from "drizzle-orm";
import { boolean, index, jsonb, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";

const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());

/** Vai trò = tập quyền. Quản trị viên tự tạo/sửa (phân quyền động). */
export const role = pgTable("role", {
  id: id(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  /** Bắt buộc người có vai trò này bật xác thực 2 lớp */
  requires2fa: boolean("requires_2fa").notNull().default(false),
  /** Vai trò định nghĩa sẵn: sửa được quyền nhưng không xóa được */
  system: boolean("system").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const rolePermission = pgTable(
  "role_permission",
  {
    roleId: text("role_id").notNull().references(() => role.id, { onDelete: "cascade" }),
    permission: text("permission").notNull(),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.permission] })],
);

export const userRole = pgTable(
  "user_role",
  {
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    roleId: text("role_id").notNull().references(() => role.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.roleId] })],
);

/** Ủy quyền tạm thời: người A giao một vai trò cho người B trong khoảng thời gian */
export const delegation = pgTable(
  "delegation",
  {
    id: id(),
    fromUserId: text("from_user_id").notNull().references(() => user.id),
    toUserId: text("to_user_id").notNull().references(() => user.id),
    roleId: text("role_id").notNull().references(() => role.id),
    startsAt: timestamp("starts_at").notNull(),
    endsAt: timestamp("ends_at").notNull(),
    reason: text("reason").notNull(),
    createdBy: text("created_by").notNull().references(() => user.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    revokedAt: timestamp("revoked_at"),
  },
  (t) => [index("delegation_to_idx").on(t.toUserId)],
);

/** Nhật ký mọi thay đổi – không bao giờ sửa/xóa (chỉ ghi thêm) */
export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    at: timestamp("at").defaultNow().notNull(),
    actorId: text("actor_id"),
    actorName: text("actor_name"),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    before: jsonb("before"),
    after: jsonb("after"),
    reason: text("reason"),
    ip: text("ip"),
  },
  (t) => [index("audit_at_idx").on(t.at), index("audit_entity_idx").on(t.entity, t.entityId)],
);

export const roleRelations = relations(role, ({ many }) => ({
  permissions: many(rolePermission),
  users: many(userRole),
}));
export const rolePermissionRelations = relations(rolePermission, ({ one }) => ({
  role: one(role, { fields: [rolePermission.roleId], references: [role.id] }),
}));
export const userRoleRelations = relations(userRole, ({ one }) => ({
  user: one(user, { fields: [userRole.userId], references: [user.id] }),
  role: one(role, { fields: [userRole.roleId], references: [role.id] }),
}));
export const delegationRelations = relations(delegation, ({ one }) => ({
  from: one(user, { fields: [delegation.fromUserId], references: [user.id], relationName: "from" }),
  to: one(user, { fields: [delegation.toUserId], references: [user.id], relationName: "to" }),
  role: one(role, { fields: [delegation.roleId], references: [role.id] }),
}));

/** Bộ lọc đã lưu của từng người (Tài liệu 12 ② – học Odoo "Yêu thích"): danh sách nào, tên, chuỗi lọc trên đường dẫn */
export const savedFilter = pgTable(
  "saved_filter",
  {
    id: id(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    list: text("list").notNull(), // phieu | mau | chi_tieu …
    name: text("name").notNull(),
    query: text("query").notNull(), // q=…&loc=… (không có trang=)
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("saved_filter_user_idx").on(t.userId, t.list)],
);
