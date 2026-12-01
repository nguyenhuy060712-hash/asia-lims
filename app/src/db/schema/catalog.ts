import { relations } from "drizzle-orm";
import { boolean, date, index, integer, jsonb, pgTable, primaryKey, real, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./auth";

const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());
const created = () => timestamp("created_at").defaultNow().notNull();
const updated = () => timestamp("updated_at").defaultNow().$onUpdate(() => new Date()).notNull();

/* ===== Khách hàng & cài đặt khách (Tài liệu 03 mục 6.2) ===== */
export const customer = pgTable("customer", {
  id: id(),
  code: text("code").notNull().unique(), // mã viết tắt in trên số phiếu, ví dụ GREENCERT
  name: text("name").notNull(),
  taxCode: text("tax_code"),
  address: text("address").notNull().default(""),
  phone: text("phone"),
  resultEmail: text("result_email"),
  note: text("note"),
  active: boolean("active").notNull().default(true),
  // Cài đặt mặc định theo khách
  printConclusion: boolean("print_conclusion").notNull().default(false),
  decisionRule: text("decision_rule").notNull().default("gia_tri_cong_bo"), // so trên giá trị công bố | gia_tri_day_du
  defaultPurpose: text("default_purpose"),
  defaultPrintNote: text("default_print_note"),
  sampleRetentionDays: integer("sample_retention_days").notNull().default(30),
  createdAt: created(),
  updatedAt: updated(),
});

export const contact = pgTable("contact", {
  id: id(),
  customerId: text("customer_id").notNull().references(() => customer.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  position: text("position"),
  phone: text("phone"),
  email: text("email"),
  isDefault: boolean("is_default").notNull().default(false),
});

/* ===== Nhóm vật liệu & chỉ tiêu ===== */
export const materialGroup = pgTable("material_group", {
  id: id(),
  no: integer("no").notNull().unique(),
  name: text("name").notNull(),
  active: boolean("active").notNull().default(true),
});

export const subcontractor = pgTable("subcontractor", {
  id: id(),
  name: text("name").notNull(),
  capability: text("capability"),
  contactName: text("contact_name"),
  phone: text("phone"),
  email: text("email"),
  note: text("note"),
  active: boolean("active").notNull().default(true),
  createdAt: created(),
});

/** Chỉ tiêu thí nghiệm – mục bán cho khách (biểu mẫu tính gắn vào ở B3) */
export const testParameter = pgTable(
  "test_parameter",
  {
    id: id(),
    code: text("code").notNull().unique(), // mã nội bộ ổn định CT-07-02
    groupId: text("group_id").notNull().references(() => materialGroup.id),
    seq: integer("seq").notNull(),
    normCode: text("norm_code"), // mã định mức DA./TT./CQ.
    name: text("name").notNull(),
    unit: text("unit").notNull().default("Mẫu"), // đơn vị tính tiền
    standards: text("standards"),
    note: text("note"),
    turnaroundDays: integer("turnaround_days"), // thời gian thực hiện chuẩn (ngày làm việc)
    reportPrecision: real("report_precision"), // độ chính xác báo cáo, ví dụ 0.1
    outsourced: boolean("outsourced").notNull().default(false),
    subcontractorId: text("subcontractor_id").references(() => subcontractor.id),
    selfDeclared: boolean("self_declared").notNull().default(true), // có trong danh mục tự công bố năng lực
    active: boolean("active").notNull().default(true),
    createdAt: created(),
    updatedAt: updated(),
  },
  (t) => [index("param_group_idx").on(t.groupId, t.seq)],
);

/** Lịch sử đơn giá: giá áp dụng = bản có ngày hiệu lực gần nhất <= ngày xét */
export const testPrice = pgTable(
  "test_price",
  {
    id: id(),
    parameterId: text("parameter_id").notNull().references(() => testParameter.id, { onDelete: "cascade" }),
    price: integer("price").notNull(),
    effectiveFrom: date("effective_from", { mode: "string" }).notNull(),
    reason: text("reason"),
    createdBy: text("created_by").references(() => user.id),
    createdAt: created(),
  },
  (t) => [index("price_param_idx").on(t.parameterId, t.effectiveFrom)],
);

/** Giá đối thủ – chỉ để tham khảo nội bộ (quyền tai_chinh.gia_thi_truong) */
export const marketPrice = pgTable(
  "market_price",
  {
    parameterId: text("parameter_id").notNull().references(() => testParameter.id, { onDelete: "cascade" }),
    competitor: text("competitor").notNull(),
    price: integer("price").notNull(),
    source: text("source"),
  },
  (t) => [primaryKey({ columns: [t.parameterId, t.competitor] })],
);

/* ===== Phòng, thiết bị, hiệu chuẩn ===== */
export const room = pgTable("room", {
  id: id(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  tempMin: real("temp_min"),
  tempMax: real("temp_max"),
  humMin: real("hum_min"),
  humMax: real("hum_max"),
  active: boolean("active").notNull().default(true),
});

export const equipment = pgTable("equipment", {
  id: id(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  serial: text("serial"),
  maker: text("maker"),
  measuringRange: text("measuring_range"),
  roomId: text("room_id").references(() => room.id),
  status: text("status").notNull().default("dang_dung"), // dang_dung | tam_ngung | thanh_ly
  needsEnvLog: boolean("needs_env_log").notNull().default(false), // tủ sấy, bể ngâm… phải ghi nhiệt độ
  calibrationMonths: integer("calibration_months").notNull().default(12),
  note: text("note"),
  createdAt: created(),
  updatedAt: updated(),
});

export const calibration = pgTable(
  "calibration",
  {
    id: id(),
    equipmentId: text("equipment_id").notNull().references(() => equipment.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(), // hieu_chuan | kiem_dinh | kiem_tra_giua_ky
    performedOn: date("performed_on", { mode: "string" }).notNull(),
    dueOn: date("due_on", { mode: "string" }), // hạn lần tới (kiểm tra giữa kỳ có thể để trống)
    provider: text("provider"),
    certificateNo: text("certificate_no"),
    result: text("result").notNull().default("dat"), // dat | khong_dat
    note: text("note"),
    createdBy: text("created_by").references(() => user.id),
    createdAt: created(),
  },
  (t) => [index("calib_eq_idx").on(t.equipmentId, t.performedOn)],
);

/* ===== Tiêu chuẩn / văn bản theo dõi ===== */
export const standardDoc = pgTable(
  "standard_doc",
  {
    id: id(),
    code: text("code").notNull(), // TCVN 6355-2:2009
    title: text("title").notNull(),
    kind: text("kind").notNull().default("tcvn"), // tcvn | qcvn | nghi_dinh | thong_tu | iso | khac
    status: text("status").notNull().default("hieu_luc"), // hieu_luc | het_hieu_luc | du_thao | theo_doi
    replacedBy: text("replaced_by"),
    note: text("note"),
    lastCheckedOn: date("last_checked_on", { mode: "string" }),
    createdAt: created(),
    updatedAt: updated(),
  },
  (t) => [uniqueIndex("std_code_uq").on(t.code)],
);

/* ===== Chứng chỉ nhân viên (năng lực thử nghiệm viên) ===== */
export const staffCertificate = pgTable("staff_certificate", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  field: text("field").notNull(), // lĩnh vực / nhóm vật liệu được thử
  certificateNo: text("certificate_no"),
  issuer: text("issuer"),
  issuedOn: date("issued_on", { mode: "string" }),
  expiresOn: date("expires_on", { mode: "string" }),
  createdAt: created(),
});

/* ===== Thông tin vận hành (khóa – giá trị) ===== */
export const appMeta = pgTable("app_meta", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const customerRelations = relations(customer, ({ many }) => ({ contacts: many(contact) }));
export const contactRelations = relations(contact, ({ one }) => ({ customer: one(customer, { fields: [contact.customerId], references: [customer.id] }) }));
export const groupRelations = relations(materialGroup, ({ many }) => ({ parameters: many(testParameter) }));
export const parameterRelations = relations(testParameter, ({ one, many }) => ({
  group: one(materialGroup, { fields: [testParameter.groupId], references: [materialGroup.id] }),
  subcontractor: one(subcontractor, { fields: [testParameter.subcontractorId], references: [subcontractor.id] }),
  prices: many(testPrice),
  market: many(marketPrice),
}));
export const priceRelations = relations(testPrice, ({ one }) => ({ parameter: one(testParameter, { fields: [testPrice.parameterId], references: [testParameter.id] }) }));
export const marketRelations = relations(marketPrice, ({ one }) => ({ parameter: one(testParameter, { fields: [marketPrice.parameterId], references: [testParameter.id] }) }));
export const roomRelations = relations(room, ({ many }) => ({ equipment: many(equipment) }));
export const equipmentRelations = relations(equipment, ({ one, many }) => ({
  room: one(room, { fields: [equipment.roomId], references: [room.id] }),
  calibrations: many(calibration),
}));
export const calibrationRelations = relations(calibration, ({ one }) => ({ equipment: one(equipment, { fields: [calibration.equipmentId], references: [equipment.id] }) }));
export const certRelations = relations(staffCertificate, ({ one }) => ({ user: one(user, { fields: [staffCertificate.userId], references: [user.id] }) }));

/**
 * GÓI CHỈ TIÊU (Tài liệu 12 mục 3 ⑥ – học "mẫu báo giá" của Odoo 20): bộ chỉ tiêu hay dùng cho một nhóm vật liệu / tiêu chuẩn,
 * ví dụ "Gạch xây TCVN 6477 – đủ 4 chỉ tiêu". Tiếp nhận chọn 1 gói thay vì tick từng chỉ tiêu.
 */
export const testPackage = pgTable(
  "test_package",
  {
    id: id(),
    groupNo: integer("group_no").notNull(),
    name: text("name").notNull(),
    parameterCodes: jsonb("parameter_codes").notNull().default([]), // ["CT-07-01", "CT-07-02", …]
    active: boolean("active").notNull().default(true),
    createdBy: text("created_by").references(() => user.id),
    createdAt: created(),
  },
  (t) => [index("package_group_idx").on(t.groupNo)],
);
