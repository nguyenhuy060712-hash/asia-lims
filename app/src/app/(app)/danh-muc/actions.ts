"use server";

import { and, eq } from "drizzle-orm";
import { parseVN } from "@/lib/vn-number";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { calibration, contact, customer, equipment, room, staffCertificate, standardDoc, subcontractor, testParameter, testPrice } from "@/db/schema";
import { audit, checkAnyPermission, checkPermission } from "@/lib/dal";
import { LabError } from "@/lib/lab-core";
import { savePackage } from "@/lib/package-core";
import { equipmentBackInUse, reportEquipmentDown } from "@/lib/workflow-core";
import { addMonths, todayVN } from "@/lib/catalog-core";
import type { ActionResult } from "@/components/action-form";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const opt = (fd: FormData, k: string) => s(fd, k) || null;
/** Số thập phân: chấp nhận "0,1" hoặc "0.1" */
const num = (fd: FormData, k: string) => {
  const v = parseVN(s(fd, k));
  return v == null ? null : v;
};
/** Số tiền: bỏ dấu chấm/khoảng trắng phân cách hàng nghìn ("150.000" → 150000) */
const money = (fd: FormData, k: string) => {
  const v = s(fd, k).replace(/[.\s,đ]/g, "");
  return v === "" || !/^\d+$/.test(v) ? null : Number(v);
};
const bool = (fd: FormData, k: string) => fd.get(k) === "on";
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

/* ===== Khách hàng ===== */
export async function saveCustomerAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("danh_muc.khach_hang");
  if ("error" in c) return c;
  const id = s(fd, "id");
  const data = {
    code: s(fd, "code").toUpperCase().replace(/[^A-Z0-9-]/g, ""),
    name: s(fd, "name"),
    taxCode: opt(fd, "taxCode"),
    address: s(fd, "address"),
    phone: opt(fd, "phone"),
    resultEmail: opt(fd, "resultEmail"),
    note: opt(fd, "note"),
    printConclusion: bool(fd, "printConclusion"),
    decisionRule: s(fd, "decisionRule") === "gia_tri_day_du" ? "gia_tri_day_du" : "gia_tri_cong_bo",
    defaultPurpose: opt(fd, "defaultPurpose"),
    defaultPrintNote: opt(fd, "defaultPrintNote"),
    sampleRetentionDays: Math.max(0, Math.round(num(fd, "sampleRetentionDays") ?? 30)),
    active: id ? bool(fd, "active") : true,
  };
  if (!data.code) return { error: "Nhập mã viết tắt (chữ in hoa không dấu, ví dụ GREENCERT)." };
  if (!data.name) return { error: "Nhập tên khách hàng." };
  if (data.resultEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.resultEmail)) return { error: "Email nhận kết quả không hợp lệ." };
  const dup = await db.query.customer.findFirst({ where: eq(customer.code, data.code) });
  if (dup && dup.id !== id) return { error: `Mã ${data.code} đã dùng cho khách ${dup.name}.` };
  let cid = id;
  if (id) {
    const before = await db.query.customer.findFirst({ where: eq(customer.id, id) });
    await db.update(customer).set(data).where(eq(customer.id, id));
    await audit(c.user, { action: "sua_khach_hang", entity: "khach_hang", entityId: id, before, after: data });
  } else {
    const [r] = await db.insert(customer).values(data).returning({ id: customer.id });
    cid = r.id;
    await audit(c.user, { action: "tao_khach_hang", entity: "khach_hang", entityId: cid, after: data });
    redirect(`/danh-muc/khach-hang/${cid}`);
  }
  refresh();
  return { ok: "Đã lưu khách hàng." };
}

export async function saveContactAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("danh_muc.khach_hang");
  if ("error" in c) return c;
  const customerId = s(fd, "customerId");
  const data = { customerId, name: s(fd, "name"), position: opt(fd, "position"), phone: opt(fd, "phone"), email: opt(fd, "email"), isDefault: bool(fd, "isDefault") };
  if (!data.name) return { error: "Nhập họ tên người liên hệ." };
  if (data.isDefault) await db.update(contact).set({ isDefault: false }).where(eq(contact.customerId, customerId));
  const [r] = await db.insert(contact).values(data).returning({ id: contact.id });
  await audit(c.user, { action: "them_nguoi_lien_he", entity: "khach_hang", entityId: customerId, after: { ...data, contactId: r.id } });
  refresh();
  return { ok: "Đã thêm người liên hệ." };
}

export async function deleteContactAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("danh_muc.khach_hang");
  if ("error" in c) return c;
  const row = await db.query.contact.findFirst({ where: eq(contact.id, s(fd, "id")) });
  if (!row) return { error: "Không tìm thấy." };
  await db.delete(contact).where(eq(contact.id, row.id));
  await audit(c.user, { action: "xoa_nguoi_lien_he", entity: "khach_hang", entityId: row.customerId, before: row });
  refresh();
  return { ok: "Đã xóa người liên hệ." };
}

/* ===== Chỉ tiêu & đơn giá ===== */
export async function saveParameterAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("danh_muc.chi_tieu");
  if ("error" in c) return c;
  const id = s(fd, "id");
  const data = {
    name: s(fd, "name"),
    normCode: opt(fd, "normCode"),
    unit: s(fd, "unit") || "Mẫu",
    standards: opt(fd, "standards"),
    note: opt(fd, "note"),
    turnaroundDays: num(fd, "turnaroundDays"),
    reportPrecision: num(fd, "reportPrecision"),
    outsourced: bool(fd, "outsourced"),
    subcontractorId: opt(fd, "subcontractorId"),
    selfDeclared: bool(fd, "selfDeclared"),
    active: bool(fd, "active"),
  };
  if (!data.name) return { error: "Nhập tên chỉ tiêu." };
  if (data.turnaroundDays != null && (!Number.isInteger(data.turnaroundDays) || data.turnaroundDays < 0)) return { error: "Thời gian thực hiện phải là số ngày nguyên." };
  if (data.outsourced && !data.subcontractorId) return { error: "Chỉ tiêu thuê ngoài cần chọn đơn vị thầu phụ." };
  if (!data.outsourced) data.subcontractorId = null;
  const before = await db.query.testParameter.findFirst({ where: eq(testParameter.id, id) });
  if (!before) return { error: "Không tìm thấy chỉ tiêu." };
  await db.update(testParameter).set({ ...data, turnaroundDays: data.turnaroundDays == null ? null : Math.round(data.turnaroundDays) }).where(eq(testParameter.id, id));
  await audit(c.user, { action: "sua_chi_tieu", entity: "chi_tieu", entityId: id, before, after: data });
  refresh();
  return { ok: "Đã lưu chỉ tiêu." };
}

export async function addPriceAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("danh_muc.chi_tieu");
  if ("error" in c) return c;
  const parameterId = s(fd, "parameterId");
  const price = money(fd, "price");
  const effectiveFrom = s(fd, "effectiveFrom");
  const reason = s(fd, "reason");
  if (price == null || !Number.isFinite(price) || price < 0) return { error: "Nhập đơn giá hợp lệ (đồng)." };
  if (!isDate(effectiveFrom)) return { error: "Chọn ngày bắt đầu áp dụng." };
  if (!reason) return { error: "Ghi lý do / căn cứ đổi giá." };
  if (await db.query.testPrice.findFirst({ where: and(eq(testPrice.parameterId, parameterId), eq(testPrice.effectiveFrom, effectiveFrom)) }))
    return { error: "Đã có một mức giá bắt đầu đúng ngày này. Chọn ngày khác." };
  await db.insert(testPrice).values({ parameterId, price: Math.round(price), effectiveFrom, reason, createdBy: c.user.id });
  await audit(c.user, { action: "doi_don_gia", entity: "chi_tieu", entityId: parameterId, after: { price: Math.round(price), effectiveFrom }, reason });
  refresh();
  return { ok: effectiveFrom > todayVN() ? `Đã đặt giá mới, áp dụng từ ${effectiveFrom.split("-").reverse().join("/")}.` : "Đã cập nhật đơn giá." };
}

/* ===== Phòng ===== */
export async function saveRoomAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("danh_muc.thiet_bi");
  if ("error" in c) return c;
  const id = s(fd, "id");
  const data = { code: s(fd, "code").toUpperCase(), name: s(fd, "name"), tempMin: num(fd, "tempMin"), tempMax: num(fd, "tempMax"), humMin: num(fd, "humMin"), humMax: num(fd, "humMax"), active: id ? bool(fd, "active") : true };
  if (!data.code || !data.name) return { error: "Nhập mã và tên phòng." };
  for (const [a, b, t] of [[data.tempMin, data.tempMax, "nhiệt độ"], [data.humMin, data.humMax, "độ ẩm"]] as const)
    if (a != null && b != null && a > b) return { error: `Giới hạn ${t}: giá trị dưới phải nhỏ hơn giá trị trên.` };
  const dup = await db.query.room.findFirst({ where: eq(room.code, data.code) });
  if (dup && dup.id !== id) return { error: "Mã phòng đã tồn tại." };
  if (id) await db.update(room).set(data).where(eq(room.id, id));
  else await db.insert(room).values(data);
  await audit(c.user, { action: id ? "sua_phong" : "tao_phong", entity: "phong", entityId: id || data.code, after: data });
  refresh();
  return { ok: "Đã lưu phòng." };
}

/* ===== Thiết bị & hiệu chuẩn ===== */
export async function saveEquipmentAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("danh_muc.thiet_bi");
  if ("error" in c) return c;
  const id = s(fd, "id");
  const data = {
    code: s(fd, "code").toUpperCase(),
    name: s(fd, "name"),
    serial: opt(fd, "serial"),
    maker: opt(fd, "maker"),
    measuringRange: opt(fd, "measuringRange"),
    roomId: opt(fd, "roomId"),
    status: ["dang_dung", "tam_ngung", "hong", "thanh_ly"].includes(s(fd, "status")) ? s(fd, "status") : "dang_dung",
    needsEnvLog: bool(fd, "needsEnvLog"),
    calibrationMonths: Math.max(1, Math.round(num(fd, "calibrationMonths") ?? 12)),
    note: opt(fd, "note"),
  };
  if (!data.code || !data.name) return { error: "Nhập mã và tên thiết bị." };
  const dup = await db.query.equipment.findFirst({ where: eq(equipment.code, data.code) });
  if (dup && dup.id !== id) return { error: "Mã thiết bị đã tồn tại." };
  if (id) {
    const before = await db.query.equipment.findFirst({ where: eq(equipment.id, id) });
    await db.update(equipment).set(data).where(eq(equipment.id, id));
    await audit(c.user, { action: "sua_thiet_bi", entity: "thiet_bi", entityId: id, before, after: data });
    refresh();
    return { ok: "Đã lưu thiết bị." };
  }
  const [r] = await db.insert(equipment).values(data).returning({ id: equipment.id });
  await audit(c.user, { action: "tao_thiet_bi", entity: "thiet_bi", entityId: r.id, after: data });
  redirect(`/danh-muc/thiet-bi/${r.id}`);
}

export async function addCalibrationAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("danh_muc.thiet_bi");
  if ("error" in c) return c;
  const equipmentId = s(fd, "equipmentId");
  const eq0 = await db.query.equipment.findFirst({ where: eq(equipment.id, equipmentId) });
  if (!eq0) return { error: "Không tìm thấy thiết bị." };
  const kind = ["hieu_chuan", "kiem_dinh", "kiem_tra_giua_ky"].includes(s(fd, "kind")) ? s(fd, "kind") : "hieu_chuan";
  const performedOn = s(fd, "performedOn");
  if (!isDate(performedOn)) return { error: "Chọn ngày thực hiện." };
  if (performedOn > todayVN()) return { error: "Ngày thực hiện không được sau hôm nay." };
  let dueOn = opt(fd, "dueOn");
  if (kind !== "kiem_tra_giua_ky" && !dueOn) dueOn = addMonths(performedOn, eq0.calibrationMonths);
  if (dueOn && dueOn <= performedOn) return { error: "Hạn lần tới phải sau ngày thực hiện." };
  const result = s(fd, "result") === "khong_dat" ? "khong_dat" : "dat";
  const data = { equipmentId, kind, performedOn, dueOn, provider: opt(fd, "provider"), certificateNo: opt(fd, "certificateNo"), result, note: opt(fd, "note"), createdBy: c.user.id };
  await db.insert(calibration).values(data);
  await audit(c.user, { action: "ghi_hieu_chuan", entity: "thiet_bi", entityId: equipmentId, after: data });
  refresh();
  return { ok: result === "khong_dat" ? "Đã ghi nhận KHÔNG ĐẠT – thiết bị sẽ bị chặn khi thử nghiệm." : "Đã ghi nhận hồ sơ hiệu chuẩn/kiểm tra." };
}

/* ===== Văn bản / tiêu chuẩn ===== */
export async function saveStandardAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("danh_muc.chi_tieu");
  if ("error" in c) return c;
  const id = s(fd, "id");
  const data = {
    code: s(fd, "code"),
    title: s(fd, "title"),
    kind: s(fd, "kind") || "tcvn",
    status: s(fd, "status") || "hieu_luc",
    replacedBy: opt(fd, "replacedBy"),
    note: opt(fd, "note"),
    lastCheckedOn: bool(fd, "checkedToday") ? todayVN() : opt(fd, "lastCheckedOn"),
  };
  if (!data.code || !data.title) return { error: "Nhập số hiệu và tên văn bản." };
  const dup = await db.query.standardDoc.findFirst({ where: eq(standardDoc.code, data.code) });
  if (dup && dup.id !== id) return { error: "Số hiệu này đã có trong danh mục." };
  if (id) {
    const before = await db.query.standardDoc.findFirst({ where: eq(standardDoc.id, id) });
    await db.update(standardDoc).set(data).where(eq(standardDoc.id, id));
    await audit(c.user, { action: "sua_van_ban", entity: "van_ban", entityId: id, before, after: data });
  } else {
    await db.insert(standardDoc).values(data);
    await audit(c.user, { action: "them_van_ban", entity: "van_ban", entityId: data.code, after: data });
  }
  refresh();
  return { ok: "Đã lưu văn bản." };
}

/* ===== Nhà thầu phụ ===== */
export async function saveSubcontractorAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("danh_muc.chi_tieu");
  if ("error" in c) return c;
  const id = s(fd, "id");
  const data = { name: s(fd, "name"), capability: opt(fd, "capability"), contactName: opt(fd, "contactName"), phone: opt(fd, "phone"), email: opt(fd, "email"), note: opt(fd, "note"), active: id ? bool(fd, "active") : true };
  if (!data.name) return { error: "Nhập tên đơn vị." };
  if (id) await db.update(subcontractor).set(data).where(eq(subcontractor.id, id));
  else await db.insert(subcontractor).values(data);
  await audit(c.user, { action: id ? "sua_thau_phu" : "them_thau_phu", entity: "thau_phu", entityId: id || data.name, after: data });
  refresh();
  return { ok: "Đã lưu đơn vị thầu phụ." };
}

/* ===== Chứng chỉ nhân viên ===== */
export async function addCertificateAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("he_thong.nguoi_dung");
  if ("error" in c) return c;
  const data = { userId: s(fd, "userId"), field: s(fd, "field"), certificateNo: opt(fd, "certificateNo"), issuer: opt(fd, "issuer"), issuedOn: opt(fd, "issuedOn"), expiresOn: opt(fd, "expiresOn") };
  if (!data.field) return { error: "Nhập lĩnh vực của chứng chỉ." };
  if (data.issuedOn && data.expiresOn && data.expiresOn <= data.issuedOn) return { error: "Ngày hết hạn phải sau ngày cấp." };
  await db.insert(staffCertificate).values(data);
  await audit(c.user, { action: "them_chung_chi", entity: "nguoi_dung", entityId: data.userId, after: data });
  refresh();
  return { ok: "Đã thêm chứng chỉ." };
}

export async function deleteCertificateAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("he_thong.nguoi_dung");
  if ("error" in c) return c;
  const row = await db.query.staffCertificate.findFirst({ where: eq(staffCertificate.id, s(fd, "id")) });
  if (!row) return { error: "Không tìm thấy." };
  await db.delete(staffCertificate).where(eq(staffCertificate.id, row.id));
  await audit(c.user, { action: "xoa_chung_chi", entity: "nguoi_dung", entityId: row.userId, before: row });
  refresh();
  return { ok: "Đã xóa chứng chỉ." };
}

/* ===== M13 – Báo hỏng / Ngừng dùng → tạm dừng hàng loạt; Dùng lại → tiếp tục (X03, S14) ===== */
export async function equipmentDownAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkAnyPermission(["danh_muc.thiet_bi", "thu_nghiem.tam_dung"]);
  if ("error" in c) return c;
  const kind = s(fd, "kind") === "tam_ngung" ? "tam_ngung" : "hong";
  try {
    const r = await reportEquipmentDown(db, s(fd, "equipmentId"), { kind, note: s(fd, "note") || null, watcherId: s(fd, "watcherId") || c.user.id }, c.user.id);
    await audit(c.user, { action: "bao_hong_thiet_bi", entity: "thiet_bi", entityId: r.equipment.id, before: { trangThai: r.before }, after: { trangThai: kind, soViecTamDung: r.paused.length }, reason: s(fd, "note") || null });
    for (const id of r.paused) await audit(c.user, { action: "tam_dung", entity: "chi_dinh_thu", entityId: id, after: { lyDo: "Thiết bị hỏng / hết hạn hiệu chuẩn", thietBi: r.equipment.code } });
    refresh();
    return { ok: `Đã ghi ${r.equipment.code} ${kind === "hong" ? "hỏng" : "ngừng dùng"} – tạm dừng ${r.paused.length} việc đang chờ máy này (đồng hồ trễ hạn dừng lại).` };
  } catch (e) {
    if (e instanceof LabError) return { error: e.message };
    throw e;
  }
}
export async function equipmentBackAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkAnyPermission(["danh_muc.thiet_bi", "thu_nghiem.tam_dung"]);
  if ("error" in c) return c;
  const resume = fd.get("resume") === "on";
  if (resume && !c.user.access.permissions.has("thu_nghiem.tam_dung")) return { error: "Bạn không có quyền tiếp tục việc – bỏ tick “Tiếp tục” hoặc nhờ Trưởng phòng." };
  try {
    const r = await equipmentBackInUse(db, s(fd, "equipmentId"), resume, c.user.id);
    await audit(c.user, { action: "dung_lai_thiet_bi", entity: "thiet_bi", entityId: r.equipment.id, before: { trangThai: r.before }, after: { trangThai: "dang_dung", soViecTiepTuc: r.resumed.length } });
    for (const x of r.resumed) await audit(c.user, { action: "tiep_tuc", entity: "chi_dinh_thu", entityId: x.id, after: { soNgayDung: x.days, thietBi: r.equipment.code } });
    refresh();
    const days = Math.max(0, ...r.resumed.map((x) => x.days));
    return { ok: `${r.equipment.code} dùng lại được.${resume ? ` Đã tiếp tục ${r.resumed.length} việc${days ? ` – hạn lùi ${days} ngày làm việc` : ""}.` : ""}${r.warnings.length ? " ⚠ " + r.warnings.join(" ") : ""}` };
  } catch (e) {
    if (e instanceof LabError) return { error: e.message };
    throw e;
  }
}

/* ===== Gói chỉ tiêu (Tài liệu 12 ⑥) ===== */
export async function savePackageAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("danh_muc.chi_tieu");
  if ("error" in c) return c;
  const id = s(fd, "id") || null;
  try {
    const row = await savePackage(db, { id, groupNo: Number(s(fd, "groupNo")), name: s(fd, "name"), codes: fd.getAll("code").map(String), active: id ? bool(fd, "active") : true }, c.user.id);
    await audit(c.user, { action: id ? "sua_goi_chi_tieu" : "tao_goi_chi_tieu", entity: "goi_chi_tieu", entityId: row.id, after: { ten: row.name, nhom: row.groupNo, chiTieu: row.parameterCodes, dangDung: row.active } });
  } catch (e) {
    if (e instanceof LabError) return { error: e.message };
    throw e;
  }
  refresh();
  return { ok: id ? "Đã lưu gói." : "Đã tạo gói chỉ tiêu." };
}
