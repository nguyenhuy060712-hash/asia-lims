"use server";
import { addNote } from "@/lib/activity-core";

import { and, eq, inArray } from "drizzle-orm";
import { parseVN } from "@/lib/vn-number";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { appMeta, assignment, contact, customer, request, requestLine, sample, testParameter } from "@/db/schema";
import { audit, checkPermission } from "@/lib/dal";
import { priceOn, todayVN } from "@/lib/catalog-core";
import { LabError, confirmRequest, groupSetup, refreshSampleStatus } from "@/lib/lab-core";
import { capabilityReview } from "@/lib/b13-core";
import { addParameter, addSampleAfterConfirm, cancelAssignments, cancelSample } from "@/lib/change-core";
import type { ActionResult } from "@/components/action-form";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const opt = (fd: FormData, k: string) => s(fd, k) || null;
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const numVN = (v: string) => parseVN(v);
const money = (v: string) => {
  const t = v.replace(/[.\s,đ]/g, "");
  return /^\d+$/.test(t) ? Number(t) : null;
};
const CHANNELS = ["email", "phan_mem", "truc_tiep", "grab"];

async function draftOnly(id: string) {
  const r = await db.query.request.findFirst({ where: eq(request.id, id) });
  if (!r) return { error: "Không tìm thấy phiếu yêu cầu." } as const;
  if (r.status !== "nhap") return { error: "Phiếu đã xác nhận tiếp nhận – không sửa dòng mẫu/chỉ tiêu được nữa." } as const;
  return { r } as const;
}

/* ===== Tạo phiếu: chọn khách → tự điền cài đặt khách ===== */
export async function createRequestAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const cust = await db.query.customer.findFirst({ where: eq(customer.id, s(fd, "customerId")) });
  if (!cust || !cust.active) return { error: "Chọn khách hàng." };
  const groupNo = Number(s(fd, "groupNo"));
  if (!Number.isInteger(groupNo) || groupNo < 1) return { error: "Chọn nhóm vật liệu." };
  const receivedOn = s(fd, "receivedOn") || todayVN();
  if (!isDate(receivedOn)) return { error: "Ngày nhận không hợp lệ." };
  const ct = await db.query.contact.findFirst({ where: and(eq(contact.customerId, cust.id), eq(contact.isDefault, true)) });
  const data = {
    customerId: cust.id, contactId: ct?.id ?? null, groupNo, receivedOn,
    channel: CHANNELS.includes(s(fd, "channel")) ? s(fd, "channel") : "email",
    customerRef: opt(fd, "customerRef"), deliveryRecord: opt(fd, "deliveryRecord"),
    purpose: opt(fd, "purpose") ?? cust.defaultPurpose, certNo: opt(fd, "certNo"),
    printConclusion: cust.printConclusion, decisionRule: cust.decisionRule, printNote: cust.defaultPrintNote,
    note: opt(fd, "note"), createdBy: c.user.id,
  };
  const [r] = await db.insert(request).values(data).returning({ id: request.id });
  await audit(c.user, { action: "tao_phieu_yc", entity: "phieu_yc", entityId: r.id, after: data });
  redirect(`/tiep-nhan/${r.id}`);
}

export async function saveRequestHeaderAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const id = s(fd, "id");
  const r = await db.query.request.findFirst({ where: eq(request.id, id) });
  if (!r || r.status === "huy") return { error: "Không tìm thấy phiếu." };
  const receivedOn = s(fd, "receivedOn");
  if (!isDate(receivedOn)) return { error: "Ngày nhận không hợp lệ." };
  const data = {
    contactId: opt(fd, "contactId"),
    channel: CHANNELS.includes(s(fd, "channel")) ? s(fd, "channel") : r.channel,
    customerRef: opt(fd, "customerRef"), deliveryRecord: opt(fd, "deliveryRecord"), purpose: opt(fd, "purpose"), certNo: opt(fd, "certNo"),
    contractNo: opt(fd, "contractNo"), sampledBy: opt(fd, "sampledBy"), retainSample: fd.get("retainSample") === "on",
    printConclusion: fd.get("printConclusion") === "on", printNote: opt(fd, "printNote"), note: opt(fd, "note"),
    ...(r.status === "nhap" ? { receivedOn } : {}),
  };
  await db.update(request).set(data).where(eq(request.id, id));
  await audit(c.user, { action: "sua_phieu_yc", entity: "phieu_yc", entityId: id, before: r, after: data });
  refresh();
  return { ok: "Đã lưu thông tin phiếu." };
}

/* ===== Chỉ tiêu & giá ===== */
export async function setLinesAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const id = s(fd, "requestId");
  const d = await draftOnly(id);
  if ("error" in d) return d;
  const chosen = fd.getAll("parameterId").map(String);
  const cur = await db.select().from(requestLine).where(eq(requestLine.requestId, id));
  const add = chosen.filter((p) => !cur.some((l) => l.parameterId === p));
  const remove = cur.filter((l) => !chosen.includes(l.parameterId));
  const params = add.length ? await db.query.testParameter.findMany({ where: inArray(testParameter.id, add), with: { prices: true } }) : [];
  const today = todayVN();
  for (const p of params) {
    const price = priceOn(p.prices, d.r.receivedOn)?.price ?? priceOn(p.prices, today)?.price ?? null;
    await db.insert(requestLine).values({ requestId: id, parameterId: p.id, qty: 1, catalogPrice: price, appliedPrice: price, outsourced: p.outsourced });
  }
  if (remove.length) await db.delete(requestLine).where(inArray(requestLine.id, remove.map((l) => l.id)));
  await audit(c.user, { action: "sua_chi_tieu_phieu", entity: "phieu_yc", entityId: id, after: { them: params.map((p) => p.code), bo: remove.length } });
  refresh();
  return { ok: `Đã cập nhật chỉ tiêu (${chosen.length}).` };
}

/** Sửa giá áp dụng (K11): trong giới hạn % cho người có quyền sửa giá; vượt giới hạn cần quyền Duyệt (Giám đốc) */
export async function savePriceAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.sua_gia");
  if ("error" in c) return c;
  const line = await db.query.requestLine.findFirst({ where: eq(requestLine.id, s(fd, "lineId")) });
  if (!line) return { error: "Không tìm thấy dòng chỉ tiêu." };
  const d = await draftOnly(line.requestId);
  if ("error" in d) return d;
  const price = money(s(fd, "appliedPrice"));
  const qty = Math.max(1, Math.round(Number(s(fd, "qty")) || 1));
  if (price == null) return { error: "Đơn giá không hợp lệ (ví dụ 150.000)." };
  const reason = s(fd, "priceReason");
  if (price !== line.catalogPrice && !reason) return { error: "Ghi lý do điều chỉnh giá." };
  const lim = Number((await db.query.appMeta.findFirst({ where: eq(appMeta.key, "gioi_han_sua_gia_pct") }))?.value ?? 20);
  if (line.catalogPrice && Math.abs(price - line.catalogPrice) / line.catalogPrice * 100 > lim && !c.user.access.permissions.has("ket_qua.duyet"))
    return { error: `Lệch giá danh mục quá ${lim} % – cần Giám đốc điều chỉnh (giới hạn chờ Giám đốc chốt, V21).` };
  const after = { appliedPrice: price, qty, priceReason: price !== line.catalogPrice ? reason : null };
  await db.update(requestLine).set(after).where(eq(requestLine.id, line.id));
  await audit(c.user, { action: "sua_gia_phieu", entity: "phieu_yc", entityId: line.requestId, before: line, after, reason: reason || null });
  refresh();
  return { ok: "Đã lưu giá." };
}

export async function toggleOutsourceAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("thu_nghiem.thue_ngoai");
  if ("error" in c) return c;
  const line = await db.query.requestLine.findFirst({ where: eq(requestLine.id, s(fd, "lineId")) });
  if (!line) return { error: "Không tìm thấy dòng chỉ tiêu." };
  const d = await draftOnly(line.requestId);
  if ("error" in d) return d;
  await db.update(requestLine).set({ outsourced: !line.outsourced }).where(eq(requestLine.id, line.id));
  await audit(c.user, { action: "thue_ngoai", entity: "phieu_yc", entityId: line.requestId, after: { lineId: line.id, outsourced: !line.outsourced } });
  refresh();
  return { ok: !line.outsourced ? "Đã chuyển thuê ngoài." : "Đã bỏ thuê ngoài." };
}

/* ===== Mẫu: dán hàng loạt từ Excel/email ===== */
export async function addSamplesAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const id = s(fd, "requestId");
  const d = await draftOnly(id);
  if ("error" in d) return d;
  const setup = await groupSetup(db, d.r.groupNo);
  const cols = setup.attrs;
  const lines = s(fd, "paste").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 200);
  if (!lines.length) return { error: "Dán ít nhất một dòng: tên mẫu, rồi các cột thuộc tính, số lượng nhận, số tem." };
  const existing = await db.select({ seq: sample.seq }).from(sample).where(eq(sample.requestId, id));
  let seq = Math.max(0, ...existing.map((x) => x.seq));
  const rows = [];
  for (const l of lines) {
    const parts = l.split(/\t|;|\|/).map((x) => x.trim());
    const [name, ...rest] = parts;
    if (!name) continue;
    const attrs: Record<string, string | number> = {};
    cols.forEach((col, i) => {
      const raw = rest[i] ?? "";
      if (!raw) return;
      if (col.options) {
        const hit = col.options.find((o) => o.value.toLowerCase() === raw.toLowerCase() || o.label.toLowerCase() === raw.toLowerCase() || o.label.toLowerCase().startsWith(raw.toLowerCase()));
        if (hit) attrs[col.key] = hit.value;
      } else {
        const n = numVN(raw.replace(/^M/i, ""));
        attrs[col.key] = n != null && !Number.isNaN(n) ? (/^M\d{2,3}$/i.test(raw) ? n / 10 : n) : raw;
      }
    });
    const qty = numVN(rest[cols.length] ?? "");
    rows.push({ requestId: id, seq: ++seq, nameRaw: name.slice(0, 300), attrs, receivedQty: qty == null || Number.isNaN(qty) ? null : qty, sealNo: (rest[cols.length + 1] ?? "").slice(0, 60) || null });
  }
  if (!rows.length) return { error: "Không đọc được dòng nào." };
  await db.insert(sample).values(rows);
  await audit(c.user, { action: "them_mau", entity: "phieu_yc", entityId: id, after: { soMau: rows.length } });
  refresh();
  return { ok: `Đã thêm ${rows.length} mẫu.` };
}

export async function saveSampleAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const sm = await db.query.sample.findFirst({ where: eq(sample.id, s(fd, "sampleId")) });
  if (!sm) return { error: "Không tìm thấy mẫu." };
  const r = await db.query.request.findFirst({ where: eq(request.id, sm.requestId) });
  if (!r || r.status === "huy") return { error: "Phiếu đã hủy." };
  const setup = await groupSetup(db, r.groupNo);
  const attrs: Record<string, string | number> = {};
  for (const col of setup.attrs) {
    const v = s(fd, `attr_${col.key}`);
    if (!v) continue;
    if (col.options) { if (col.options.some((o) => o.value === v)) attrs[col.key] = v; }
    else { const n = numVN(v); attrs[col.key] = n != null && !Number.isNaN(n) ? n : v; }
  }
  const qty = numVN(s(fd, "receivedQty"));
  if (Number.isNaN(qty)) return { error: "Số lượng nhận không hợp lệ." };
  // Sau khi tiếp nhận chỉ sửa được thông tin in (tên, nguồn gốc…), không đổi thuộc tính đã dùng để tính
  const locked = r.status !== "nhap";
  const data = {
    nameRaw: s(fd, "nameRaw") || sm.nameRaw, origin: opt(fd, "origin"), samplingPlace: opt(fd, "samplingPlace"), sealNo: opt(fd, "sealNo"), condition: opt(fd, "condition"),
    ...(locked ? {} : { attrs, receivedQty: qty }),
  };
  await db.update(sample).set(data).where(eq(sample.id, sm.id));
  await audit(c.user, { action: "sua_mau", entity: "mau", entityId: sm.id, before: sm, after: data, reason: locked ? "Sửa thông tin in sau tiếp nhận" : null });
  refresh();
  return { ok: locked ? "Đã lưu (thuộc tính dùng để tính đã khóa sau tiếp nhận)." : "Đã lưu mẫu." };
}

export async function removeSampleAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const sm = await db.query.sample.findFirst({ where: eq(sample.id, s(fd, "sampleId")) });
  if (!sm) return { error: "Không tìm thấy mẫu." };
  const d = await draftOnly(sm.requestId);
  if ("error" in d) return d;
  await db.delete(sample).where(eq(sample.id, sm.id)); // chỉ phiếu nháp, chưa nhận mẫu thật
  await audit(c.user, { action: "bo_mau_nhap", entity: "phieu_yc", entityId: sm.requestId, before: sm });
  refresh();
  return { ok: "Đã bỏ mẫu khỏi phiếu nháp." };
}

/* ===== Xác nhận tiếp nhận / hủy ===== */
export async function confirmRequestAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const id = s(fd, "requestId");
  const issues = await capabilityReview(db, id, todayVN());
  const capNote = s(fd, "capabilityNote");
  let early: string[] = [];
  if (issues.some((i) => i.level === "canh_bao") && !capNote) return { error: "Có vấn đề về năng lực (xem khối Xem xét năng lực) – ghi cách xử lý đã thống nhất với khách trước khi nhận." };
  try {
    const out = await confirmRequest(db, id, c.user.id, { allowShort: fd.get("allowShort") === "on" });
    early = out.warnings.map((w) => w.text);
    await db.update(request).set({ capabilityNote: capNote || (issues.length ? "Đã xem xét – không có vấn đề cần xử lý" : null) }).where(eq(request.id, id));
    await audit(c.user, { action: "xac_nhan_tiep_nhan", entity: "phieu_yc", entityId: id, after: out, reason: fd.get("allowShort") === "on" ? "Nhận thiếu mẫu – khách đồng ý" : null });
    // Cảnh báo sớm lưu vào nhật ký phiếu – nút chính đổi ngay sau khi nhận nên thông báo tạm có thể bị khuất
    if (early.length) await addNote(db, { entity: "request", entityId: id, body: `⚠ Cảnh báo lúc nhận mẫu: ${early.join(" · ")}`, userId: c.user.id });
  } catch (e) {
    if (e instanceof LabError) return { error: e.message };
    throw e;
  }
  refresh();
  // N07–N09: cảnh báo sớm ngay lúc nhận (không chặn) – báo khách hạn phù hợp
  return { ok: `Đã tiếp nhận: cấp số phiếu, mã mẫu, phân viên. In tem dán túi/khay mẫu.${early.length ? ` ⚠ Lưu ý: ${early.join(" · ")}` : ""}` };
}

export async function cancelRequestAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const id = s(fd, "requestId");
  const reason = s(fd, "reason");
  if (!reason) return { error: "Ghi lý do hủy." };
  const r = await db.query.request.findFirst({ where: eq(request.id, id) });
  if (!r || r.status === "huy") return { error: "Phiếu không tồn tại hoặc đã hủy." };
  const samples = await db.select().from(sample).where(eq(sample.requestId, id));
  const started = samples.length ? await db.select().from(assignment).where(and(inArray(assignment.sampleId, samples.map((x) => x.id)), inArray(assignment.status, ["da_nhap", "da_soat_xet"]))) : [];
  if (started.length) return { error: "Đã có số liệu thử nghiệm – không hủy cả phiếu được; hủy từng chỉ tiêu ở bước soát xét." };
  await db.update(request).set({ status: "huy", cancelReason: reason }).where(eq(request.id, id));
  if (samples.length) {
    await db.update(sample).set({ status: "huy" }).where(eq(sample.requestId, id));
    await db.update(assignment).set({ status: "huy" }).where(inArray(assignment.sampleId, samples.map((x) => x.id)));
  }
  for (const x of samples) await refreshSampleStatus(db, x.id);
  await audit(c.user, { action: "huy_phieu_yc", entity: "phieu_yc", entityId: id, reason });
  refresh();
  return { ok: "Đã hủy phiếu (số phiếu giữ nguyên, không cấp lại)." };
}

/* ===== Thay đổi sau tiếp nhận (A5): có lý do, không xóa cứng ===== */
function changeErr(e: unknown): ActionResult {
  if (e instanceof LabError) return { error: e.message };
  throw e;
}

export async function addParameterAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const requestId = s(fd, "requestId");
  const sampleIds = fd.getAll("sampleId").map(String);
  try {
    const r = await addParameter(db, requestId, s(fd, "parameterId"), sampleIds.length ? sampleIds : null, s(fd, "reason"));
    await audit(c.user, { action: "them_chi_tieu_sau_tn", entity: "phieu_yc", entityId: requestId, after: { chiTieu: r.parameter.code, mau: r.samples.map((x) => x.code) }, reason: s(fd, "reason") });
    refresh();
    return { ok: `Đã thêm “${r.parameter.name}” cho ${r.samples.length} mẫu${r.hasForm ? "" : " (chưa có biểu mẫu tính – nhập kết quả trực tiếp)"}; tiền phiếu tự cập nhật.` };
  } catch (e) { return changeErr(e); }
}

export async function cancelAssignmentsAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const ids = fd.getAll("assignmentId").map(String);
  try {
    const r = await cancelAssignments(db, ids, s(fd, "reason"));
    for (const a of r.list) await audit(c.user, { action: "huy_chi_tieu", entity: "chi_dinh_thu", entityId: a.id, before: { status: a.status }, after: { status: "huy" }, reason: s(fd, "reason") });
    refresh();
    return { ok: `Đã hủy ${ids.length} chỉ tiêu; tiền phiếu tự cập nhật.` };
  } catch (e) { return changeErr(e); }
}

export async function cancelSampleAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  try {
    const sm = await cancelSample(db, s(fd, "sampleId"), s(fd, "reason"));
    await audit(c.user, { action: "huy_mau", entity: "mau", entityId: sm.id, before: { status: sm.status }, after: { status: "huy" }, reason: s(fd, "reason") });
    refresh();
    return { ok: `Đã hủy mẫu ${sm.code} (giữ mã và lịch sử).` };
  } catch (e) { return changeErr(e); }
}

export async function addExtraSampleAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tiep_nhan.tao");
  if ("error" in c) return c;
  const requestId = s(fd, "requestId");
  const r = await db.query.request.findFirst({ where: eq(request.id, requestId) });
  if (!r) return { error: "Không tìm thấy phiếu." };
  const setup = await groupSetup(db, r.groupNo, r.receivedOn);
  const attrs: Record<string, string | number> = {};
  for (const col of setup.attrs) {
    const v = s(fd, `attr_${col.key}`);
    if (!v) continue;
    if (col.options) { if (col.options.some((o) => o.value === v)) attrs[col.key] = v; }
    else { const n = numVN(v); attrs[col.key] = n != null && !Number.isNaN(n) ? n : v; }
  }
  const qty = numVN(s(fd, "receivedQty"));
  if (Number.isNaN(qty)) return { error: "Số lượng nhận không hợp lệ." };
  try {
    const x = await addSampleAfterConfirm(db, requestId, { nameRaw: s(fd, "nameRaw"), attrs, receivedQty: qty, sealNo: opt(fd, "sealNo") }, s(fd, "reason"));
    await audit(c.user, { action: "them_mau_sau_tn", entity: "mau", entityId: x.id, after: { ma: x.code, ten: s(fd, "nameRaw") }, reason: s(fd, "reason") });
    refresh();
    return { ok: `Đã thêm mẫu ${x.code} – in tem ở mục Tem mẫu.` };
  } catch (e) { return changeErr(e); }
}
