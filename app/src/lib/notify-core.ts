import { and, eq, inArray, isNotNull, isNull, lte, ne, or } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, calibration, configVersion, equipment, fullProcessGrant, nonconformity, report, request, sample, verificationItem } from "@/db/schema";
import type { PauseInfo } from "./lab-core";
import { grantActive, longPaused } from "./workflow-core";
import { unreadMentions } from "./activity-core";
import type { Permission } from "./permissions";
import { addDays, calibrationState } from "./catalog-core";

export type Notice = { level: "bad" | "warn" | "info"; text: string; href: string; count: number };

/**
 * Thông báo theo vai trò (Tài liệu 05 – chuông): tính từ dữ liệu, không lưu riêng.
 * Mỗi mục bấm vào đi thẳng tới chỗ cần xử lý.
 */
export async function noticesFor(db: Db, userId: string, perms: Set<Permission>, today: string): Promise<Notice[]> {
  const out: Notice[] = [];
  const add = (n: Notice) => { if (n.count > 0) out.push(n); };
  if (perms.has("thu_nghiem.nhap")) {
    const back = await db.select({ id: assignment.id }).from(assignment).where(and(eq(assignment.status, "den_han"), isNotNull(assignment.reviewNote), or(eq(assignment.technicianId, userId), eq(assignment.enteredBy, userId))));
    add({ level: "bad", text: "chỉ tiêu bị trả lại cần nhập/thử lại", href: "/viec", count: back.length });
    const due = await db.select({ id: assignment.id }).from(assignment).where(and(eq(assignment.status, "den_han"), eq(assignment.outsourced, false), or(eq(assignment.technicianId, userId), isNull(assignment.technicianId))));
    add({ level: "info", text: "chỉ tiêu đến hạn thử", href: "/viec", count: due.length });
  }
  // Được nhắc tên trong nhật ký phiếu/mẫu (mục 13) – bấm vào mở đúng hồ sơ
  const men = await unreadMentions(db, userId);
  if (men.length) add({ level: "warn", text: `tin nhắn nhắc tên bạn (mới nhất: ${men[0].who})`, href: men[0].href, count: men.length });
  // Kiểm theo việc; không tự báo cho mình việc chính mình vừa thử (O09)
  if (perms.has("ket_qua.soat_xet")) add({ level: "warn", text: "việc chờ kiểm", href: "/soat-xet", count: (await db.select({ id: assignment.id }).from(assignment).where(and(eq(assignment.status, "da_nhap"), isNull(assignment.pause), or(isNull(assignment.enteredBy), ne(assignment.enteredBy, userId))))).length });
  if (perms.has("ket_qua.duyet")) {
    const ready = await db.selectDistinct({ id: assignment.sampleId }).from(assignment).where(eq(assignment.status, "da_soat_xet"));
    add({ level: "warn", text: "mẫu có việc chờ phát hành", href: "/duyet", count: ready.length });
    // O07/O08: người hết quyền làm trọn còn việc tự thử chờ kiểm → cần người khác kiểm
    const grants = await db.select().from(fullProcessGrant);
    const lost = [...new Set(grants.filter((g) => !grantActive(g, today) && !grants.some((h) => h.userId === g.userId && grantActive(h, today))).map((g) => g.userId))];
    if (lost.length) add({ level: "bad", text: "việc chờ kiểm của người đã hết quyền “Làm trọn quy trình” – cần người khác kiểm", href: "/soat-xet", count: (await db.select({ id: assignment.id }).from(assignment).where(and(eq(assignment.status, "da_nhap"), inArray(assignment.enteredBy, lost)))).length });
    add({ level: "bad", text: "sự không phù hợp chờ quyết định", href: "/chat-luong/khong-phu-hop", count: (await db.select({ id: nonconformity.id }).from(nonconformity).where(eq(nonconformity.status, "mo"))).length });
  }
  if (perms.has("chat_luong.hau_kiem")) {
    const post = await db.select({ due: report.postReviewDue, by: report.approvedBy }).from(report).where(eq(report.postReview, "cho"));
    const mine = post.filter((x) => x.by !== userId);
    add({ level: "bad", text: "phiếu hậu kiểm quá hạn", href: "/chat-luong/hau-kiem", count: mine.filter((x) => x.due && x.due < today).length });
    add({ level: "warn", text: "phiếu tự phát hành chờ hậu kiểm", href: "/chat-luong/hau-kiem", count: mine.filter((x) => !x.due || x.due >= today).length });
  }
  // Tạm dừng quá ngưỡng / đến ngày hẹn xem lại: nhắc người theo dõi và Trưởng phòng (đỏ)
  const lp = await longPaused(db, today);
  const lpMine = lp.filter((x) => (x.a.pause as PauseInfo).watcherId === userId || perms.has("thu_nghiem.phan_cong"));
  add({ level: "bad", text: "việc tạm dừng quá lâu / đến hẹn xem lại", href: "/mau?tt=tam_dung", count: lpMine.length });
  if (perms.has("cau_hinh.duyet")) add({ level: "warn", text: "cấu hình chờ duyệt", href: "/cau-hinh", count: (await db.select({ id: configVersion.id }).from(configVersion).where(eq(configVersion.status, "cho_duyet"))).length });
  if (perms.has("cau_hinh.sua_bang")) add({ level: "warn", text: "căn cứ kỹ thuật chưa xác minh 🔴", href: "/cau-hinh/xac-minh", count: (await db.select({ c: verificationItem.code }).from(verificationItem).where(eq(verificationItem.level, "r"))).length });
  if (perms.has("tiep_nhan.tao")) {
    const overdue = await db.select({ id: sample.id }).from(sample).innerJoin(request, eq(request.id, sample.requestId)).where(and(lte(request.dueOn, addDays(today, -1)), inArray(sample.status, ["da_tiep_nhan", "dang_thuc_hien", "cho_soat_xet", "cho_duyet", "phat_hanh_mot_phan"])));
    add({ level: "bad", text: "mẫu quá hạn trả kết quả", href: "/tra-cuu?tt=dang_thuc_hien", count: overdue.length });
    const unsent = await db.select({ issuedAt: report.issuedAt }).from(report).where(and(eq(report.status, "hieu_luc"), isNull(report.sentAt)));
    add({ level: "info", text: "phiếu đã phát hành chưa trả khách", href: "/tra-cuu?tt=da_phat_hanh", count: unsent.length });
    // R10: khách không đến nhận sau 7 ngày → nhắc
    add({ level: "warn", text: "phiếu phát hành quá 7 ngày chưa trả – báo khách", href: "/tra-cuu?tt=da_phat_hanh", count: unsent.filter((x) => x.issuedAt.getTime() < Date.parse(addDays(today, -7) + "T00:00:00+07:00")).length });
    const retain = await db.select({ id: sample.id }).from(sample).where(and(lte(sample.retainUntil, today), isNull(sample.disposedAt), inArray(sample.status, ["da_phat_hanh", "da_tra"])));
    add({ level: "info", text: "mẫu lưu đến hạn hủy", href: "/mau-luu", count: retain.length });
  }
  if (perms.has("danh_muc.thiet_bi")) {
    const eqs = await db.select({ id: equipment.id }).from(equipment).where(eq(equipment.status, "dang_dung"));
    const cals = eqs.length ? await db.select().from(calibration).where(inArray(calibration.equipmentId, eqs.map((e) => e.id))) : [];
    const n = eqs.filter((e) => { const s = calibrationState(cals.filter((c) => c.equipmentId === e.id), today).state; return s === "sap_het_han" || s === "het_han" || s === "chua_co"; }).length;
    add({ level: "warn", text: "thiết bị sắp/đã hết hạn hiệu chuẩn", href: "/danh-muc/thiet-bi", count: n });
  }
  return out;
}
