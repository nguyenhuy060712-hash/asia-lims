import { relations } from "drizzle-orm";
import { date, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./auth";

const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());

/**
 * CẤU HÌNH KỸ THUẬT CÓ PHIÊN BẢN (Tài liệu 03 mục 4, 5, 22).
 * kind: bieu_mau (biểu mẫu tính) | muc_yeu_cau | bang_tra
 * status: nhap → cho_duyet → phat_hanh (→ ngung khi có bản mới). Bản đã phát hành KHÔNG sửa – sửa = tạo bản mới.
 */
export const configVersion = pgTable(
  "config_version",
  {
    id: id(),
    kind: text("kind").notNull(),
    code: text("code").notNull(),
    version: integer("version").notNull(),
    name: text("name").notNull(),
    status: text("status").notNull().default("nhap"),
    content: jsonb("content").notNull(),
    hash: text("hash").notNull(),
    changeNote: text("change_note"),
    /** Kết quả chạy ca kiểm tra lúc trình duyệt: { total, passed, at } */
    caseReport: jsonb("case_report"),
    createdBy: text("created_by").references(() => user.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    submittedBy: text("submitted_by").references(() => user.id),
    submittedAt: timestamp("submitted_at"),
    approvedBy: text("approved_by").references(() => user.id),
    approvedAt: timestamp("approved_at"),
    reviewNote: text("review_note"),
    /** Hiệu lực từ ngày (A3): mẫu nhận TRƯỚC ngày này vẫn dùng phiên bản cũ */
    effectiveFrom: date("effective_from", { mode: "string" }),
  },
  (t) => [uniqueIndex("cfg_kind_code_ver_uq").on(t.kind, t.code, t.version), index("cfg_status_idx").on(t.status)],
);

/** Sổ xác minh căn cứ kỹ thuật V01… (Tài liệu 03 mục 22) */
export const verificationItem = pgTable("verification_item", {
  code: text("code").primaryKey(),
  title: text("title").notNull(),
  source: text("source").notNull().default(""),
  /** g = đã xác minh bản gốc · y = nguồn thứ cấp · r = chưa xác minh · k = quyết định nội bộ */
  level: text("level").notNull().default("r"),
  action: text("action").notNull().default(""),
  dueOn: date("due_on", { mode: "string" }),
  verifiedBy: text("verified_by").references(() => user.id),
  verifiedOn: date("verified_on", { mode: "string" }),
  evidence: text("evidence"),
  note: text("note"),
  updatedAt: timestamp("updated_at").defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const configVersionRelations = relations(configVersion, ({ one }) => ({
  creator: one(user, { fields: [configVersion.createdBy], references: [user.id], relationName: "cfg_creator" }),
  submitter: one(user, { fields: [configVersion.submittedBy], references: [user.id], relationName: "cfg_submitter" }),
  approver: one(user, { fields: [configVersion.approvedBy], references: [user.id], relationName: "cfg_approver" }),
}));
export const verificationRelations = relations(verificationItem, ({ one }) => ({
  verifier: one(user, { fields: [verificationItem.verifiedBy], references: [user.id] }),
}));
