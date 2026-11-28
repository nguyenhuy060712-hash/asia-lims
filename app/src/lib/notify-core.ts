import { and, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, calibration, configVersion, equipment, fullProcessGrant, nonconformity, report, request, sample, verificationItem } from "@/db/schema";
import type { PauseInfo } from "./lab-core";
import { grantActive, longPaused } from "./workflow-core";
import { unreadMentions } from "./activity-core";
import type { Permission } from "./permissions";
import { addDays, calibrationState } from "./catalog-core";

export type Notice = { level: "bad" | "warn" | "info"; text: string; href: string; count: number };

/**
 * Mọi con số đơn giản của chuông trong MỘT truy vấn (Tài liệu 09 mục 16.3, D05): mỗi số là một truy vấn con đếm,
 * CSDL chạy một lượt thay vì hơn chục lượt.
 */
export async function noticeCounts(db: Db, userId: string, today: string) {
  const yesterday = addDays(today, -1);
  const week = new Date(Date.parse(addDays(today, -7) + "T00:00:00+07:00")).toISOString();
  const r = await db.execute(sql`select
    (select count(*) from ${assignment} where status = 'den_han' and review_note is not null and (technician_id = ${userId} or entered_by = ${userId})) as back,
    (select count(*) from ${assignment} where status = 'den_han' and outsourced = false and (technician_id = ${userId} or technician_id is null)) as due,
    (select count(*) from ${assignment} where status = 'da_nhap' and pause is null and (entered_by is null or entered_by <> ${userId})) as to_check,
    (select count(distinct sample_id) from ${assignment} where status = 'da_soat_xet') as ready,
    (select count(*) from ${nonconformity} where status = 'mo') as nc,
    (select count(*) from ${report} where post_review = 'cho' and approved_by <> ${userId} and post_review_due < ${today}) as post_late,
    (select count(*) from ${report} where post_review = 'cho' and approved_by <> ${userId} and (post_review_due is null or post_review_due >= ${today})) as post_wait,
    (select count(*) from ${configVersion} where status = 'cho_duyet') as cfg,
    (select count(*) from ${verificationItem} where level = 'r') as red,
    (select count(*) from ${sample} s join ${request} r on r.id = s.request_id where r.due_on <= ${yesterday} and s.status in ('da_tiep_nhan','dang_thuc_hien','cho_soat_xet','cho_duyet','phat_hanh_mot_phan')) as overdue,
    (select count(*) from ${report} where status = 'hieu_luc' and sent_at is null) as unsent,
    (select count(*) from ${report} where status = 'hieu_luc' and sent_at is null and issued_at < ${week}::timestamptz) as unsent7,
    (select count(*) from ${sample} where retain_until <= ${today} and disposed_at is null and status in ('da_phat_hanh','da_tra')) as retain`);
  const row = (r as unknown as { rows: Record<string, unknown>[] }).rows[0] ?? {};
  const n = (k: string) => Number(row[k] ?? 0);
  return { back: n("back"), due: n("due"), toCheck: n("to_check"), ready: n("ready"), nc: n("nc"), postLate: n("post_late"), postWait: n("post_wait"), cfg: n("cfg"), red: n("red"), overdue: n("overdue"), unsent: n("unsent"), unsent7: n("unsent7"), retain: n("retain") };
}

/**
 * Thông báo theo vai trò (Tài liệu 05 – chuông): tính từ dữ liệu, không lưu riêng.
 * Mỗi mục bấm vào đi thẳng tới chỗ cần xử lý.
 */
export async function noticesFor(db: Db, userId: string, perms: Set<Permission>, today: string): Promise<Notice[]> {
  const out: Notice[] = [];
  const add = (n: Notice) => { if (n.count > 0) out.push(n); };
  const c = await noticeCounts(db, userId, today);
  if (perms.has("thu_nghiem.nhap")) {
    add({ level: "bad", text: "chỉ tiêu bị trả lại cần nhập/thử lại", href: "/viec", count: c.back });
    add({ level: "info", text: "chỉ tiêu đến hạn thử", href: "/viec", count: c.due });
  }
  // Được nhắc tên trong nhật ký phiếu/mẫu (mục 13) – bấm vào mở đúng hồ sơ
  const men = await unreadMentions(db, userId);
  if (men.length) add({ level: "warn", text: `tin nhắn nhắc tên bạn (mới nhất: ${men[0].who})`, href: men[0].href, count: men.length });
  // Kiểm theo việc; không tự báo cho mình việc chính mình vừa thử (O09)
  if (perms.has("ket_qua.soat_xet")) add({ level: "warn", text: "việc chờ kiểm", href: "/soat-xet", count: c.toCheck });
  if (perms.has("ket_qua.duyet")) {
    add({ level: "warn", text: "mẫu có việc chờ phát hành", href: "/duyet", count: c.ready });
    // O07/O08: người hết quyền làm trọn còn việc tự thử chờ kiểm → cần người khác kiểm
    const grants = await db.select().from(fullProcessGrant);
    const lost = [...new Set(grants.filter((g) => !grantActive(g, today) && !grants.some((h) => h.userId === g.userId && grantActive(h, today))).map((g) => g.userId))];
    if (lost.length) add({ level: "bad", text: "việc chờ kiểm của người đã hết quyền “Làm trọn quy trình” – cần người khác kiểm", href: "/soat-xet", count: (await db.select({ id: assignment.id }).from(assignment).where(and(eq(assignment.status, "da_nhap"), inArray(assignment.enteredBy, lost)))).length });
    add({ level: "bad", text: "sự không phù hợp chờ quyết định", href: "/chat-luong/khong-phu-hop", count: c.nc });
  }
  if (perms.has("chat_luong.hau_kiem")) {
    add({ level: "bad", text: "phiếu hậu kiểm quá hạn", href: "/chat-luong/hau-kiem", count: c.postLate });
    add({ level: "warn", text: "phiếu tự phát hành chờ hậu kiểm", href: "/chat-luong/hau-kiem", count: c.postWait });
  }
  // Tạm dừng quá ngưỡng / đến ngày hẹn xem lại: nhắc người theo dõi và Trưởng phòng (đỏ)
  const lp = await longPaused(db, today);
  const lpMine = lp.filter((x) => (x.a.pause as PauseInfo).watcherId === userId || perms.has("thu_nghiem.phan_cong"));
  add({ level: "bad", text: "việc tạm dừng quá lâu / đến hẹn xem lại", href: "/bang-cong-viec", count: lpMine.length });
  if (perms.has("cau_hinh.duyet")) add({ level: "warn", text: "cấu hình chờ duyệt", href: "/cau-hinh", count: c.cfg });
  if (perms.has("cau_hinh.sua_bang")) add({ level: "warn", text: "căn cứ kỹ thuật chưa xác minh 🔴", href: "/cau-hinh/xac-minh", count: c.red });
  if (perms.has("tiep_nhan.tao")) {
    add({ level: "bad", text: "mẫu quá hạn trả kết quả", href: "/tra-cuu?tt=dang_thuc_hien", count: c.overdue });
    add({ level: "info", text: "phiếu đã phát hành chưa trả khách", href: "/tra-cuu?tt=da_phat_hanh", count: c.unsent });
    // R10: khách không đến nhận sau 7 ngày → nhắc
    add({ level: "warn", text: "phiếu phát hành quá 7 ngày chưa trả – báo khách", href: "/tra-cuu?tt=da_phat_hanh", count: c.unsent7 });
    add({ level: "info", text: "mẫu lưu đến hạn hủy", href: "/mau-luu", count: c.retain });
  }
  if (perms.has("danh_muc.thiet_bi")) {
    const eqs = await db.select({ id: equipment.id }).from(equipment).where(eq(equipment.status, "dang_dung"));
    const cals = eqs.length ? await db.select().from(calibration).where(inArray(calibration.equipmentId, eqs.map((e) => e.id))) : [];
    const n = eqs.filter((e) => { const s = calibrationState(cals.filter((c) => c.equipmentId === e.id), today).state; return s === "sap_het_han" || s === "het_han" || s === "chua_co"; }).length;
    add({ level: "warn", text: "thiết bị sắp/đã hết hạn hiệu chuẩn", href: "/danh-muc/thiet-bi", count: n });
  }
  return out;
}
