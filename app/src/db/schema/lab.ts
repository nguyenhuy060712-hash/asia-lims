import { relations } from "drizzle-orm";
import { boolean, date, index, integer, jsonb, pgTable, real, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { contact, customer, equipment, room, testParameter } from "./catalog";
import { configVersion } from "./config";

const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());
const created = () => timestamp("created_at").defaultNow().notNull();

/** Bộ đếm đánh số tự động (Tài liệu 03 mục 8) – khóa theo loại + năm, không nhảy số khi hủy */
export const counter = pgTable("counter", {
  key: text("key").primaryKey(),
  value: integer("value").notNull().default(0),
});

/* ===== ĐỢT NHẬN (Tài liệu 09 mục 6.12): nhiều phiếu yêu cầu cùng khách/cùng lần gửi, một mã đợt ===== */
export const intakeBatch = pgTable(
  "intake_batch",
  {
    id: id(),
    code: text("code").notNull(), // DN26-0001
    customerId: text("customer_id").notNull().references(() => customer.id),
    project: text("project"), // công trình
    note: text("note"),
    createdBy: text("created_by").references(() => user.id),
    createdAt: created(),
  },
  (t) => [uniqueIndex("intake_batch_code_uq").on(t.code)],
);

/* ===== PHIẾU YÊU CẦU ===== */
export const request = pgTable(
  "request",
  {
    id: id(),
    no: text("no"), // 18901.26/VLXD.ASIA-GREENCERT – cấp khi xác nhận tiếp nhận
    customerId: text("customer_id").notNull().references(() => customer.id),
    contactId: text("contact_id").references(() => contact.id),
    channel: text("channel").notNull().default("email"), // email | phan_mem | truc_tiep | grab
    customerRef: text("customer_ref"),
    deliveryRecord: text("delivery_record"), // biên bản giao mẫu
    purpose: text("purpose"),
    certNo: text("cert_no"),
    contractNo: text("contract_no"), // số hợp đồng / đơn đặt hàng (in trên phiếu)
    sampledBy: text("sampled_by"), // người/đơn vị lấy mẫu – mặc định "Khách hàng lấy và gửi mẫu"
    retainSample: boolean("retain_sample").notNull().default(true), // có lưu mẫu sau thử
    printConclusion: boolean("print_conclusion").notNull().default(false),
    decisionRule: text("decision_rule").notNull().default("gia_tri_cong_bo"),
    printNote: text("print_note"),
    groupNo: integer("group_no").notNull(),
    receivedOn: date("received_on", { mode: "string" }).notNull(),
    dueOn: date("due_on", { mode: "string" }),
    status: text("status").notNull().default("nhap"), // nhap | da_tiep_nhan | huy
    priority: text("priority").notNull().default("thuong"), // thuong | gap (Tài liệu 09 mục 7.3)
    note: text("note"),
    cancelReason: text("cancel_reason"),
    capabilityNote: text("capability_note"), // xem xét năng lực khi nhận (ISO/IEC 17025 mục 7.1)
    batchId: text("batch_id"), // đợt nhận (intake_batch.id) – null nếu nhận lẻ
    createdBy: text("created_by").references(() => user.id),
    createdAt: created(),
    confirmedBy: text("confirmed_by").references(() => user.id),
    confirmedAt: timestamp("confirmed_at"),
  },
  (t) => [uniqueIndex("request_no_uq").on(t.no), index("request_customer_idx").on(t.customerId), index("request_status_idx").on(t.status), index("request_batch_idx").on(t.batchId)],
);

/** Dòng chỉ tiêu & giá trên phiếu – giá áp dụng sửa được (có lý do) */
export const requestLine = pgTable(
  "request_line",
  {
    id: id(),
    requestId: text("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
    parameterId: text("parameter_id").notNull().references(() => testParameter.id),
    qty: integer("qty").notNull().default(1),
    catalogPrice: integer("catalog_price"),
    appliedPrice: integer("applied_price"),
    priceReason: text("price_reason"),
    // Tài liệu 12 mục 2.3: Tiếp nhận tự sửa giá; lệch quá giới hạn → chờ Giám đốc duyệt trước khi Nhận mẫu
    pricePending: boolean("price_pending").notNull().default(false),
    priceApprovedBy: text("price_approved_by").references(() => user.id),
    outsourced: boolean("outsourced").notNull().default(false),
  },
  (t) => [uniqueIndex("rline_req_param_uq").on(t.requestId, t.parameterId)],
);

/* ===== MẪU ===== */
export const sample = pgTable(
  "sample",
  {
    id: id(),
    code: text("code"), // M26-004512 – cấp khi xác nhận
    requestId: text("request_id").notNull().references(() => request.id, { onDelete: "cascade" }),
    seq: integer("seq").notNull(),
    nameRaw: text("name_raw").notNull(), // tên mẫu nguyên văn khách khai
    attrs: jsonb("attrs").notNull().default({}), // mác, cỡ hạt, cấp BT…
    origin: text("origin"),
    samplingPlace: text("sampling_place"),
    sealNo: text("seal_no"),
    receivedQty: real("received_qty"),
    requiredQty: real("required_qty"),
    condition: text("condition"),
    // TÍNH RA từ các việc (refreshSampleStatus) – không nhập tay, trừ nhap/huy:
    // nhap | da_tiep_nhan | dang_thuc_hien | cho_soat_xet | cho_duyet (chờ phát hành) | tam_dung | phat_hanh_mot_phan | da_phat_hanh | da_tra | huy
    status: text("status").notNull().default("nhap"),
    retainUntil: date("retain_until", { mode: "string" }),
    retainLocation: text("retain_location"),
    reopenReason: text("reopen_reason"), // lý do mở lại để phát hành bản thay thế
    reopenReportId: text("reopen_report_id"), // phiếu kết quả đang được làm bản thay thế
    cancelReason: text("cancel_reason"), // hủy mẫu sau tiếp nhận (A5)
    disposedAt: timestamp("disposed_at"),
    disposedBy: text("disposed_by").references(() => user.id),
    createdAt: created(),
  },
  (t) => [uniqueIndex("sample_code_uq").on(t.code), index("sample_request_idx").on(t.requestId), index("sample_status_idx").on(t.status)],
);

/* ===== CHỈ ĐỊNH THỬ (một chỉ tiêu của một mẫu, một lần thử) ===== */
export const assignment = pgTable(
  "assignment",
  {
    id: id(),
    sampleId: text("sample_id").notNull().references(() => sample.id, { onDelete: "cascade" }),
    parameterId: text("parameter_id").notNull().references(() => testParameter.id),
    formConfigId: text("form_config_id").references(() => configVersion.id), // phiên bản biểu mẫu chốt lúc tiếp nhận
    requirementConfigId: text("requirement_config_id").references(() => configVersion.id),
    formCode: text("form_code"),
    attempt: integer("attempt").notNull().default(1),
    allocation: text("allocation"), // "1–5" viên số / "5 kg"
    technicianId: text("technician_id").references(() => user.id),
    outsourced: boolean("outsourced").notNull().default(false),
    // VIỆC – 6 bước (Tài liệu 09 mục 6.1): ① cho_chuan_bi · ② dang_chuan_bi · ③ den_han (tới hạn thử) · ④ da_nhap (có kết quả)
    // · ⑤ da_soat_xet (đã kiểm) · ⑥ da_phat_hanh. Ngoài ra: thu_lai (lần thử không dùng) · cho_gui/da_gui (thuê ngoài) · huy
    status: text("status").notNull().default("cho_chuan_bi"),
    /** Tạm dừng – chờ … (nhãn phụ, không đổi bước): {code, label, note, watcherId, since, reviewOn, byId, equipmentId} */
    pause: jsonb("pause"),
    pausedDays: integer("paused_days").notNull().default(0), // tổng ngày làm việc đã dừng (hạn lùi theo)
    expectedOn: date("expected_on", { mode: "string" }), // ngày dự kiến xong (mục 7.1)
    dueOn: date("due_on", { mode: "string" }), // hạn riêng do Tiếp nhận hứa với khách (mục 7.2)
    dueReason: text("due_reason"),
    priority: text("priority").notNull().default("thuong"), // thuong | gap
    lockedBy: text("locked_by").references(() => user.id), // khóa mềm: đang có người nhập
    lockedAt: timestamp("locked_at"),
    unusedReason: text("unused_reason"), // lần thử "không dùng": không thử được / người kiểm yêu cầu thử lại
    reviewKind: text("review_kind"), // thuong | tu_kiem (người có quyền Làm trọn quy trình tự kiểm)
    selfCheck: jsonb("self_check"), // {ticks: string[], at}
    reportId: text("report_id"), // phiếu kết quả chứa việc này (khi ⑥)
    stages: jsonb("stages").notNull().default([]), // [{name, hours, startedAt, doneAt}]
    deviations: jsonb("deviations").notNull().default([]), // sai lệch phương pháp [{text, by, at, print}]
    inputs: jsonb("inputs"), // số đo gốc
    result: jsonb("result"), // kết quả tính (RunOut rút gọn)
    sessionId: text("session_id"),
    enteredBy: text("entered_by").references(() => user.id),
    enteredAt: timestamp("entered_at"),
    reviewedBy: text("reviewed_by").references(() => user.id),
    reviewedAt: timestamp("reviewed_at"),
    reviewNote: text("review_note"),
    cancelReason: text("cancel_reason"), // hủy chỉ tiêu sau tiếp nhận (A5)
    addedNote: text("added_note"), // chỉ tiêu bổ sung sau tiếp nhận: lý do / theo yêu cầu ai
    createdAt: created(),
  },
  (t) => [index("asg_sample_idx").on(t.sampleId), index("asg_status_idx").on(t.status), index("asg_form_idx").on(t.formCode)],
);

/* ===== PHIÊN THỬ (mẻ) ===== */
export const testSession = pgTable(
  "test_session",
  {
    id: id(),
    code: text("code").notNull(), // PT26-00321
    formCode: text("form_code"),
    parameterId: text("parameter_id").references(() => testParameter.id),
    technicianId: text("technician_id").notNull().references(() => user.id),
    mode: text("mode").notNull().default("truc_tiep"), // truc_tiep | giay
    equipment: jsonb("equipment").notNull().default([]), // [{id, code, name, dueOn, state}] – ảnh chụp lúc dùng
    roomId: text("room_id").references(() => room.id),
    temperature: real("temperature"),
    humidity: real("humidity"),
    paperPhoto: text("paper_photo"), // đường dẫn tệp ảnh phiếu giấy
    status: text("status").notNull().default("mo"), // mo | xong
    startedAt: timestamp("started_at").defaultNow().notNull(),
    finishedAt: timestamp("finished_at"),
  },
  (t) => [uniqueIndex("session_code_uq").on(t.code)],
);

/** Điều kiện môi trường theo phòng (S08) */
export const envLog = pgTable(
  "env_log",
  {
    id: id(),
    roomId: text("room_id").notNull().references(() => room.id),
    equipmentId: text("equipment_id").references(() => equipment.id),
    at: timestamp("at").defaultNow().notNull(),
    temperature: real("temperature").notNull(),
    humidity: real("humidity"),
    userId: text("user_id").references(() => user.id),
  },
  (t) => [index("env_room_at_idx").on(t.roomId, t.at)],
);

/** Tệp đính kèm (ảnh phiếu giấy, email khách, biên bản giao mẫu…) */
export const attachment = pgTable("attachment", {
  id: id(),
  entity: text("entity").notNull(), // request | session | sample
  entityId: text("entity_id").notNull(),
  name: text("name").notNull(),
  mime: text("mime").notNull(),
  size: integer("size").notNull(),
  path: text("path").notNull(),
  sha256: text("sha256").notNull(),
  uploadedBy: text("uploaded_by").references(() => user.id),
  createdAt: created(),
});

export const intakeBatchRelations = relations(intakeBatch, ({ one, many }) => ({
  customer: one(customer, { fields: [intakeBatch.customerId], references: [customer.id] }),
  requests: many(request),
}));
export const requestRelations = relations(request, ({ one, many }) => ({
  batch: one(intakeBatch, { fields: [request.batchId], references: [intakeBatch.id] }),
  customer: one(customer, { fields: [request.customerId], references: [customer.id] }),
  contact: one(contact, { fields: [request.contactId], references: [contact.id] }),
  lines: many(requestLine),
  samples: many(sample),
}));
export const requestLineRelations = relations(requestLine, ({ one }) => ({
  request: one(request, { fields: [requestLine.requestId], references: [request.id] }),
  parameter: one(testParameter, { fields: [requestLine.parameterId], references: [testParameter.id] }),
}));
export const sampleRelations = relations(sample, ({ one, many }) => ({
  request: one(request, { fields: [sample.requestId], references: [request.id] }),
  assignments: many(assignment),
}));
export const assignmentRelations = relations(assignment, ({ one }) => ({
  sample: one(sample, { fields: [assignment.sampleId], references: [sample.id] }),
  parameter: one(testParameter, { fields: [assignment.parameterId], references: [testParameter.id] }),
  technician: one(user, { fields: [assignment.technicianId], references: [user.id] }),
}));
export const testSessionRelations = relations(testSession, ({ one }) => ({
  technician: one(user, { fields: [testSession.technicianId], references: [user.id] }),
  room: one(room, { fields: [testSession.roomId], references: [room.id] }),
}));

/* ===== PHIẾU KẾT QUẢ (Tài liệu 03 mục 10, 11) ===== */
export const report = pgTable(
  "report",
  {
    id: id(),
    no: text("no").notNull(), // KQ26-004512, bổ sung KQ26-004512-B1, bản thay thế KQ26-004512-R1 / -B1-R1
    sampleId: text("sample_id").notNull().references(() => sample.id),
    kind: text("kind").notNull().default("du"), // du | tung_phan | bo_sung (Tài liệu 09 mục 6.6)
    rootId: text("root_id"), // phiếu gốc của chuỗi (phiếu bổ sung trỏ về phiếu đầu tiên của mẫu)
    supplementNo: integer("supplement_no").notNull().default(0), // B1, B2…
    assignmentIds: jsonb("assignment_ids").notNull().default([]), // các việc in trên phiếu
    partialReason: text("partial_reason"),
    selfIssued: boolean("self_issued").notNull().default(false), // tự kiểm & tự phát hành (Làm trọn quy trình)
    selfCheck: jsonb("self_check"), // {ticks, at}
    // Hậu kiểm (mục 6.9.5): null = không cần · cho · dat · co_van_de
    postReview: text("post_review"),
    postReviewMandatory: boolean("post_review_mandatory").notNull().default(false),
    postReviewReasons: jsonb("post_review_reasons").notNull().default([]),
    postReviewDue: date("post_review_due", { mode: "string" }),
    postReviewBy: text("post_review_by").references(() => user.id),
    postReviewAt: timestamp("post_review_at"),
    postReviewNote: text("post_review_note"),
    revision: integer("revision").notNull().default(0),
    replacesId: text("replaces_id"),
    replaceReason: text("replace_reason"),
    status: text("status").notNull().default("hieu_luc"), // hieu_luc | bi_thay_the
    replacedById: text("replaced_by_id"),
    approvedBy: text("approved_by").notNull().references(() => user.id),
    approverTitle: text("approver_title").notNull(), // "GIÁM ĐỐC" hoặc "KT. GIÁM ĐỐC"
    issuedAt: timestamp("issued_at").defaultNow().notNull(),
    snapshot: jsonb("snapshot").notNull(), // toàn bộ dữ liệu in – phiếu không đổi dù dữ liệu gốc đổi
    pdfPath: text("pdf_path").notNull(),
    sha256: text("sha256").notNull(),
    verifyToken: text("verify_token").notNull(),
    sentAt: timestamp("sent_at"),
    sentVia: text("sent_via"),
    sentBy: text("sent_by").references(() => user.id),
    sentTo: text("sent_to"), // người nhận khi trả kết quả (M10)
  },
  (t) => [uniqueIndex("report_no_uq").on(t.no), uniqueIndex("report_token_uq").on(t.verifyToken), index("report_sample_idx").on(t.sampleId)],
);
export const reportRelations = relations(report, ({ one }) => ({
  sample: one(sample, { fields: [report.sampleId], references: [sample.id] }),
  approver: one(user, { fields: [report.approvedBy], references: [user.id] }),
}));

/* ===== NHẬT KÝ VÀ TRAO ĐỔI trên phiếu yêu cầu / mẫu (Tài liệu 09 mục 11.3) – chỉ thêm, không sửa/xóa ===== */
export const activityNote = pgTable(
  "activity_note",
  {
    id: id(),
    entity: text("entity").notNull(), // request | sample
    entityId: text("entity_id").notNull(),
    kind: text("kind").notNull().default("ghi_chu"), // ghi_chu (nội bộ) | nhan (nhắc tên người – họ nhận trong chuông)
    body: text("body").notNull(),
    mentions: jsonb("mentions").notNull().default([]), // [userId]
    attachmentId: text("attachment_id"),
    userId: text("user_id").notNull().references(() => user.id),
    createdAt: created(),
  },
  (t) => [index("note_entity_idx").on(t.entity, t.entityId)],
);
/** Người được nhắc tên – đã xem lúc nào (chuông đếm các dòng chưa xem) */
export const noteMention = pgTable(
  "note_mention",
  {
    id: id(),
    noteId: text("note_id").notNull().references(() => activityNote.id),
    userId: text("user_id").notNull().references(() => user.id),
    readAt: timestamp("read_at"),
  },
  (t) => [index("mention_user_idx").on(t.userId)],
);

/* ===== QUYỀN "LÀM TRỌN QUY TRÌNH" (Tài liệu 09 mục 6.9.3) – Giám đốc cấp cho từng người ===== */
export const fullProcessGrant = pgTable(
  "full_process_grant",
  {
    id: id(),
    userId: text("user_id").notNull().references(() => user.id),
    groupNos: jsonb("group_nos"), // null = mọi nhóm vật liệu; [7, 8] = chỉ các nhóm này
    fromOn: date("from_on", { mode: "string" }).notNull(),
    toOn: date("to_on", { mode: "string" }), // null = không thời hạn
    reason: text("reason").notNull(),
    grantedBy: text("granted_by").notNull().references(() => user.id),
    createdAt: created(),
    revokedAt: timestamp("revoked_at"),
    revokedBy: text("revoked_by").references(() => user.id),
    revokeReason: text("revoke_reason"),
  },
  (t) => [index("fpg_user_idx").on(t.userId)],
);

/* ===== GỬI THẦU PHỤ (S24) ===== */
export const subcontract = pgTable(
  "subcontract",
  {
    id: id(),
    assignmentId: text("assignment_id").notNull().references(() => assignment.id),
    subcontractorId: text("subcontractor_id").notNull(),
    sentOn: date("sent_on", { mode: "string" }).notNull(),
    sentBy: text("sent_by").references(() => user.id),
    receivedOn: date("received_on", { mode: "string" }),
    reportNo: text("report_no"), // số phiếu kết quả của thầu phụ
    resultText: text("result_text"),
    filePath: text("file_path"),
    fileSha256: text("file_sha256"),
    receivedBy: text("received_by").references(() => user.id),
  },
  (t) => [index("subcontract_asg_idx").on(t.assignmentId)],
);

/* ===== GIAO NHẬN MẪU (chuỗi quản lý mẫu) ===== */
export const sampleTransfer = pgTable(
  "sample_transfer",
  {
    id: id(),
    sampleId: text("sample_id").notNull().references(() => sample.id),
    fromWho: text("from_who").notNull(),
    toWho: text("to_who").notNull(),
    location: text("location"),
    note: text("note"),
    at: timestamp("at").defaultNow().notNull(),
    recordedBy: text("recorded_by").references(() => user.id),
  },
  (t) => [index("transfer_sample_idx").on(t.sampleId)],
);

/* ===== LỊCH SỬ SỐ LIỆU GỐC (ISO 17025 mục 7.5.2 – sửa phải truy được bản gốc, người sửa, lý do) ===== */
export const dataRevision = pgTable(
  "data_revision",
  {
    id: id(),
    assignmentId: text("assignment_id").notNull().references(() => assignment.id),
    // hoan_tat: chốt "Xong mẫu" · sua: mở sửa sau khi đã chốt (K10, bắt buộc lý do) · tra_lai: soát xét trả lại
    kind: text("kind").notNull(),
    inputs: jsonb("inputs"), // số đo tại thời điểm ghi (với "sua"/"tra_lai": số TRƯỚC khi sửa)
    results: jsonb("results"), // [{label, published, unit}] rút gọn
    reason: text("reason"),
    userId: text("user_id").references(() => user.id),
    at: timestamp("at").defaultNow().notNull(),
  },
  (t) => [index("revision_asg_idx").on(t.assignmentId)],
);
