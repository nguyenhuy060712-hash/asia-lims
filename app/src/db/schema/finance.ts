import { relations } from "drizzle-orm";
import { date, index, integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { request } from "./lab";

const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());

/** Thu tiền theo phiếu yêu cầu (Tài liệu 03 mục 12 – tiền tối thiểu). Không sửa/xóa: ghi sai thì ghi bút toán điều chỉnh âm. */
export const payment = pgTable(
  "payment",
  {
    id: id(),
    requestId: text("request_id").notNull().references(() => request.id),
    amount: integer("amount").notNull(), // đồng; âm = điều chỉnh
    paidOn: date("paid_on", { mode: "string" }).notNull(),
    method: text("method").notNull().default("chuyen_khoan"), // chuyen_khoan | tien_mat | khac
    note: text("note"),
    createdBy: text("created_by").references(() => user.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("payment_request_idx").on(t.requestId)],
);

/** Sự không phù hợp (ISO/IEC 17025 mục 7.10) – báo từ mọi nơi, kể cả từ truy vết ảnh hưởng */
export const nonconformity = pgTable("nonconformity", {
  id: id(),
  no: integer("no").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  source: text("source").notNull().default("bao_cao"), // bao_cao | truy_vet | khieu_nai
  related: jsonb("related").notNull().default({}), // { reportIds, sampleIds, configId, equipmentId, fromDate }
  status: text("status").notNull().default("mo"), // mo | da_xu_ly
  decision: text("decision"), // khong_anh_huong | ban_thay_the | bao_khach | khac
  action: text("action"),
  reportedBy: text("reported_by").references(() => user.id),
  reportedAt: timestamp("reported_at").defaultNow().notNull(),
  decidedBy: text("decided_by").references(() => user.id),
  decidedAt: timestamp("decided_at"),
});

export const paymentRelations = relations(payment, ({ one }) => ({ request: one(request, { fields: [payment.requestId], references: [request.id] }) }));
