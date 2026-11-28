import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "@/db/create";
import { appMeta, assignment, calibration, configVersion, counter, dataRevision, equipment, user, materialGroup, report, request, sample, staffCertificate, testParameter, testSession, verificationItem } from "@/db/schema";
import { runForm, type RunOut } from "@/engine/run";
import { computeSampling, type SamplingSpec } from "@/engine/sampling";
import type { FormSpec, RequirementSet } from "@/engine/types";
import { activateDueConfigs, contextFor, pickVersionAt, resolveConfig, usageOf } from "./config-core";
import { addDays, calibrationState, todayVN } from "./catalog-core";

/* ===================== ĐÁNH SỐ TỰ ĐỘNG (Tài liệu 03 mục 8) ===================== */
export type NumberKind = "phieu_yc" | "mau" | "phien_thu" | "phieu_kq" | "dot_nhan";
const pad = (n: number, w: number) => String(n).padStart(w, "0");

/** Cấp số tiếp theo – nguyên tử trong CSDL; không bao giờ trùng */
export async function nextNumber(db: Db, kind: NumberKind, year: number): Promise<number> {
  const key = `${kind}:${year}`;
  const [r] = await db
    .insert(counter)
    .values({ key, value: 1 })
    .onConflictDoUpdate({ target: counter.key, set: { value: sql`${counter.value} + 1` } })
    .returning({ value: counter.value });
  return r.value;
}
export function formatNumber(kind: NumberKind, n: number, year: number, customerCode = "") {
  const yy = pad(year % 100, 2);
  switch (kind) {
    case "phieu_yc": return `${pad(n, 5)}.${yy}/VLXD.ASIA-${customerCode}`;
    case "mau": return `M${yy}-${pad(n, 6)}`;
    case "phien_thu": return `PT${yy}-${pad(n, 5)}`;
    case "phieu_kq": return `KQ${yy}-${pad(n, 6)}`;
    case "dot_nhan": return `DN${yy}-${pad(n, 4)}`;
  }
}

/* ===================== NGÀY LÀM VIỆC ===================== */
/** Cộng ngày làm việc (thứ Hai – thứ Sáu; ngày nghỉ lễ truyền vào) */
export function addWorkingDays(iso: string, n: number, holidays: string[] = []): string {
  let d = iso;
  let left = n;
  while (left > 0) {
    d = addDays(d, 1);
    const wd = new Date(d + "T00:00:00Z").getUTCDay();
    if (wd !== 0 && wd !== 6 && !holidays.includes(d)) left--;
  }
  return d;
}

/** Số ngày làm việc trong khoảng (from, to] – dùng tính số ngày đã tạm dừng */
export function workingDaysBetween(from: string, to: string, holidays: string[] = []): number {
  let n = 0;
  for (let d = addDays(from, 1); d <= to; d = addDays(d, 1)) {
    const wd = new Date(d + "T00:00:00Z").getUTCDay();
    if (wd !== 0 && wd !== 6 && !holidays.includes(d)) n++;
  }
  return n;
}

export async function holidaysOf(db: Db): Promise<string[]> {
  return ((await db.query.appMeta.findFirst({ where: eq(appMeta.key, "ngay_nghi") }))?.value ?? "").split(/\s+/).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x));
}

/* ===================== CẤU HÌNH CHUNG CHO PHẦN THÍ NGHIỆM (Tài liệu 09 mục 16.1) ===================== */
export const LAB_SETTING_DEFAULTS = {
  cach_kiem: "A", // A: duyệt ≠ người thử (được là người kiểm) · B: duyệt ≠ kiểm ≠ thử
  nguong_nhac_tam_dung: "3", // ngày làm việc
  gioi_han_thu_lai: "3", // số lần thử tối đa; lần sau phải Trưởng phòng đồng ý
  cho_tu_kiem_phut: "10", // chờ tối thiểu sau khi Xong mới được tự kiểm (0–60)
  ty_le_hau_kiem: "10", // % phiếu tự phát hành (không có điểm đặc biệt) được chọn hậu kiểm ngẫu nhiên
  han_hau_kiem: "3", // ngày làm việc
} as const;
export type LabSettings = { reviewMode: "A" | "B"; pauseRemindDays: number; retestLimit: number; selfCheckWaitMin: number; postReviewRate: number; postReviewDays: number };
export async function labSettings(db: Db): Promise<LabSettings> {
  const rows = await db.select().from(appMeta).where(inArray(appMeta.key, Object.keys(LAB_SETTING_DEFAULTS)));
  const v = (k: keyof typeof LAB_SETTING_DEFAULTS) => rows.find((r) => r.key === k)?.value ?? LAB_SETTING_DEFAULTS[k];
  const n = (k: keyof typeof LAB_SETTING_DEFAULTS, min: number, max: number) => { const x = Number(v(k)); return Number.isFinite(x) && v(k) !== "" ? Math.min(max, Math.max(min, x)) : Number(LAB_SETTING_DEFAULTS[k]); };
  return { reviewMode: v("cach_kiem") === "B" ? "B" : "A", pauseRemindDays: n("nguong_nhac_tam_dung", 1, 30), retestLimit: n("gioi_han_thu_lai", 1, 10), selfCheckWaitMin: n("cho_tu_kiem_phut", 0, 60), postReviewRate: n("ty_le_hau_kiem", 0, 100), postReviewDays: n("han_hau_kiem", 1, 30) };
}

/* ===================== TẠM DỪNG – CHỜ … (Tài liệu 09 mục 6.2) ===================== */
export const PAUSE_REASONS = {
  cho_mau: { label: "Chờ khách gửi thêm mẫu", watcher: "Tiếp nhận" },
  cho_khach: { label: "Chờ khách xác nhận", watcher: "Tiếp nhận" },
  thiet_bi: { label: "Thiết bị hỏng / hết hạn hiệu chuẩn", watcher: "Quản lý kỹ thuật" },
  vat_tu: { label: "Thiếu hóa chất, vật tư", watcher: "Trưởng phòng" },
  khong_phu_hop: { label: "Sự không phù hợp đang xử lý", watcher: "Quản lý kỹ thuật" },
  khach_dung: { label: "Khách yêu cầu tạm dừng / chưa thanh toán", watcher: "Tiếp nhận" },
  cho_dong_y_thu_lai: { label: "Chờ Trưởng phòng đồng ý thử thêm lần", watcher: "Trưởng phòng" },
  khac: { label: "Khác", watcher: "Người bấm dừng" },
} as const;
export type PauseCode = keyof typeof PAUSE_REASONS;
export type PauseInfo = { code: PauseCode; label: string; note?: string | null; watcherId: string | null; since: string; reviewOn?: string | null; byId: string | null; equipmentId?: string | null; running?: boolean };
export const pauseText = (p: PauseInfo | null | undefined) => (p ? `⏸ Tạm dừng – ${p.label.charAt(0).toLowerCase()}${p.label.slice(1)}${p.note ? `: ${p.note}` : ""}` : "");
/** Bước có thể tạm dừng: ① ② ③ và việc thuê ngoài chưa có kết quả */
export const PAUSABLE = ["cho_chuan_bi", "dang_chuan_bi", "den_han", "cho_gui", "da_gui"];

/* ===================== CẤU HÌNH THEO NHÓM ===================== */
export type GroupSetup = {
  forms: Map<string, { row: typeof configVersion.$inferSelect; spec: FormSpec }>; // theo mã chỉ tiêu
  sampling: SamplingSpec | null;
  attrs: { key: string; label: string; unit?: string; options?: { value: string; label: string }[] }[];
};

/** Biểu mẫu (bản đang dùng, nếu chưa có thì bản mới nhất) + bảng số mẫu + thuộc tính mẫu cần khai cho một nhóm vật liệu */
export async function groupSetup(db: Db, groupNo: number, onDate?: string): Promise<GroupSetup> {
  await activateDueConfigs(db);
  const rows = await db.select().from(configVersion).where(inArray(configVersion.kind, ["bieu_mau", "so_mau"])).orderBy(desc(configVersion.version));
  const params = await db.select({ code: testParameter.code }).from(testParameter).innerJoin(materialGroup, eq(materialGroup.id, testParameter.groupId)).where(eq(materialGroup.no, groupNo));
  const codes = new Set(params.map((p) => p.code));
  const pick = (list: typeof rows) => {
    if (onDate) {
      const out: typeof rows = [];
      for (const code of new Set(list.map((r) => r.code))) { const r = pickVersionAt(list.filter((x) => x.code === code), onDate); if (r) out.push(r); }
      return out;
    }
    const byCode = new Map<string, typeof rows[number]>();
    for (const r of list) {
      if (r.status === "ngung") continue;
      const cur = byCode.get(r.code);
      if (!cur || (r.status === "phat_hanh" && cur.status !== "phat_hanh")) byCode.set(r.code, r);
    }
    return [...byCode.values()];
  };
  const forms = new Map<string, { row: typeof rows[number]; spec: FormSpec }>();
  for (const r of pick(rows.filter((x) => x.kind === "bieu_mau"))) {
    const spec = r.content as FormSpec;
    for (const c of spec.parameterCodes) if (codes.has(c) && !forms.has(c)) forms.set(c, { row: r, spec });
  }
  const sm = pick(rows.filter((x) => x.kind === "so_mau")).find((r) => (r.content as SamplingSpec).groupNo === groupNo);
  const attrs: GroupSetup["attrs"] = [];
  for (const { spec } of forms.values()) for (const p of spec.sampleParams ?? []) if (!attrs.some((a) => a.key === p.key)) attrs.push(p);
  return { forms, sampling: (sm?.content as SamplingSpec) ?? null, attrs };
}

/** Chọn dòng bảng số mẫu ứng với các chỉ tiêu được chọn */
export function samplingSelect(spec: SamplingSpec, paramCodes: string[], attrs: Record<string, unknown>): string[] {
  const keys: string[] = [];
  const band = spec.bandOf?.[String(attrs.co_hat ?? "")];
  const bi = band ? spec.bands!.indexOf(band) : -1;
  for (const code of paramCodes) {
    const items = spec.items.filter((i) => i.parameter === code);
    if (!items.length) continue;
    // Nhiều phương án (ví dụ nén dập xi lanh 75/150): lấy phương án làm được ở đúng cỡ hạt
    const ok = items.find((i) => bi < 0 || i.kg == null || i.kg[bi] != null) ?? items[0];
    keys.push(ok.key);
  }
  return keys;
}

export type Sufficiency = { required: number | null; minimumToTest: number | null; level: "du" | "thieu_luu" | "khong_du" | "chua_ro"; message: string; unit: string };

/** Kiểm đủ mẫu (K05): đủ / đủ thử nhưng thiếu dự phòng & lưu / không đủ để thử */
export function checkSufficiency(spec: SamplingSpec | null, paramCodes: string[], attrs: Record<string, unknown>, received: number | null): Sufficiency {
  if (!spec) return { required: null, minimumToTest: null, level: "chua_ro", message: "Nhóm này chưa cấu hình số mẫu", unit: "" };
  const sel = samplingSelect(spec, paramCodes, attrs);
  const out = computeSampling(spec, sel, attrs as Record<string, string | boolean>);
  if (!sel.length) return { required: null, minimumToTest: null, level: "chua_ro", message: "Chưa chọn chỉ tiêu có quy định số mẫu", unit: spec.unit };
  if (out.warnings.length) return { required: null, minimumToTest: null, level: "chua_ro", message: out.warnings[0], unit: spec.unit };
  const extra = out.allocation.filter((a) => a.key === "du_phong" || a.key === "luu" || a.key === "he_so").reduce((s, a) => s + a.amount, 0);
  const min = Math.round((out.total - extra) * 100) / 100;
  if (received == null) return { required: out.total, minimumToTest: min, level: "chua_ro", message: `Cần ${out.total} ${spec.unit}`, unit: spec.unit };
  if (received >= out.total) return { required: out.total, minimumToTest: min, level: "du", message: "Đủ", unit: spec.unit };
  if (received >= min) return { required: out.total, minimumToTest: min, level: "thieu_luu", message: `Đủ để thử nhưng thiếu dự phòng/lưu (cần ${out.total} ${spec.unit})`, unit: spec.unit };
  return { required: out.total, minimumToTest: min, level: "khong_du", message: `Không đủ để thử: cần tối thiểu ${min} ${spec.unit}`, unit: spec.unit };
}

/* ===================== KIỂM TRA TÊN MẪU MÂU THUẪN (K04) ===================== */
const num = (s: string) => Number(s.replace(",", "."));
export function nameConflicts(name: string, attrs: Record<string, unknown>): string[] {
  const out: string[] = [];
  const n = name.toUpperCase();
  if (attrs.mac != null && attrs.mac !== "") {
    const mac = Number(attrs.mac);
    const m = n.match(/\bM\s?(\d{2,3})\b/) ?? n.match(/MÁC\s*(\d+(?:[.,]\d+)?)/);
    if (m) {
      const v = n.includes("MÁC") && !/\bM\s?\d{2,3}\b/.test(n) ? num(m[1]) : num(m[1]) / 10;
      if (Math.abs(v - mac) > 1e-9) out.push(`Tên ghi mác ${String(v).replace(".", ",")} khác mác khai ${String(mac).replace(".", ",")}`);
    }
  }
  if (attrs.co_hat) {
    const m = n.match(/(\d{1,2})\s*[-–]\s*(\d{1,3})\s*(MM)?/);
    if (m && `${m[1]}-${m[2]}` !== String(attrs.co_hat)) out.push(`Tên ghi cỡ hạt ${m[1]}-${m[2]} khác cỡ hạt khai ${attrs.co_hat}`);
  }
  return out;
}

/* ===================== XÁC NHẬN TIẾP NHẬN ===================== */
export class LabError extends Error {}

type StageState = { name: string; hours?: number; days?: number; note?: string; startedAt?: string | null; doneAt?: string | null };
const stageHours = (s: { hours?: number; days?: number }) => (s.hours ?? 0) + (s.days ?? 0) * 24;

/** Hạn trả = ngày nhận + max(thời gian chuẩn danh mục, tổng công đoạn) + 1 ngày soát xét/duyệt, tính theo ngày làm việc */
export function dueDate(receivedOn: string, items: { turnaroundDays: number | null; stages: { hours?: number; days?: number }[] }[], holidays: string[] = []) {
  let days = 0;
  for (const it of items) {
    const fromStages = Math.ceil(it.stages.reduce((s, x) => s + stageHours(x), 0) / 24);
    days = Math.max(days, it.turnaroundDays ?? fromStages + 1);
  }
  return addWorkingDays(receivedOn, Math.max(days, 1) + 1, holidays);
}

/**
 * Xác nhận tiếp nhận: cấp số phiếu, mã mẫu, tạo chỉ định thử (chốt phiên bản biểu mẫu & mức yêu cầu),
 * công đoạn, phân viên, hạn trả. Chạy một lần; sau đó phiếu không sửa dòng mẫu/chỉ tiêu nữa (chỉ hủy có lý do).
 */
export async function confirmRequest(db: Db, requestId: string, userId: string, opts: { allowShort?: boolean } = {}) {
  const req = await db.query.request.findFirst({ where: eq(request.id, requestId), with: { customer: true, lines: { with: { parameter: true } }, samples: true } });
  if (!req) throw new LabError("Không tìm thấy phiếu yêu cầu.");
  if (req.status !== "nhap") throw new LabError("Phiếu đã được tiếp nhận hoặc đã hủy.");
  if (!req.samples.length) throw new LabError("Chưa khai mẫu nào.");
  if (!req.lines.length) throw new LabError("Chưa chọn chỉ tiêu nào.");
  // Phiên bản cấu hình theo NGÀY NHẬN MẪU (A3): bản mới hiệu lực sau ngày nhận không áp cho mẫu này
  const setup = await groupSetup(db, req.groupNo, req.receivedOn ?? todayVN());
  const paramCodes = req.lines.map((l) => l.parameter.code);
  const problems: string[] = [];
  for (const s of req.samples) {
    const attrs = s.attrs as Record<string, unknown>;
    for (const p of paramCodes) {
      const f = setup.forms.get(p);
      for (const sp of f?.spec.sampleParams ?? []) if (attrs[sp.key] == null || attrs[sp.key] === "") problems.push(`Mẫu ${s.seq}: chưa khai ${sp.label.toLowerCase()} (cần cho ${f!.spec.name})`);
      if (f?.spec.rows.by && attrs[f.spec.rows.by] && !f.spec.rows.sets?.[String(attrs[f.spec.rows.by])]) problems.push(`Mẫu ${s.seq}: ${f.spec.name} chưa cấu hình cho ${attrs[f.spec.rows.by]}`);
    }
    const suf = checkSufficiency(setup.sampling, paramCodes, attrs, s.receivedQty);
    if (suf.level === "khong_du" && !opts.allowShort) problems.push(`Mẫu ${s.seq}: ${suf.message}`);
  }
  if (problems.length) throw new LabError([...new Set(problems)].slice(0, 6).join(" · "));

  const year = Number(req.receivedOn.slice(0, 4));
  const reqNo = formatNumber("phieu_yc", await nextNumber(db, "phieu_yc", year), year, req.customer.code);
  const holidays = await holidaysOf(db);
  const due = dueDate(req.receivedOn, req.lines.map((l) => ({ turnaroundDays: l.parameter.turnaroundDays, stages: setup.forms.get(l.parameter.code)?.spec.stages ?? [] })), holidays);

  for (const s of [...req.samples].sort((a, b) => a.seq - b.seq)) await issueSample(db, { setup, receivedOn: req.receivedOn, lines: req.lines, holidays, priority: req.priority }, s);
  await db.update(request).set({ no: reqNo, status: "da_tiep_nhan", dueOn: due, confirmedBy: userId, confirmedAt: new Date() }).where(eq(request.id, requestId));
  // N07–N09: cảnh báo sớm ngay lúc nhận (không chặn)
  const warnings = await earlyWarnings(db, requestId, req.receivedOn);
  return { no: reqNo, due, warnings };
}

type IssueLine = { parameterId: string; outsourced: boolean; parameter: { code: string; turnaroundDays?: number | null } };
type IssueCtx = { setup: GroupSetup; receivedOn: string; holidays?: string[]; priority?: string };
/** Cấp mã mẫu + tạo chỉ định thử cho một mẫu (dùng khi xác nhận tiếp nhận và khi thêm mẫu bổ sung) */
export async function issueSample(db: Db, ctx: IssueCtx & { lines: IssueLine[] }, s: { id: string; attrs: unknown }) {
  const { setup } = ctx;
  const year = Number(ctx.receivedOn.slice(0, 4));
  const paramCodes = ctx.lines.map((l) => l.parameter.code);
  const code = formatNumber("mau", await nextNumber(db, "mau", year), year);
  const attrs = s.attrs as Record<string, string | boolean>;
  let alloc = new Map<string, string>();
  let required: number | null = null;
  if (setup.sampling) {
    const sel = samplingSelect(setup.sampling, paramCodes, attrs);
    const out = computeSampling(setup.sampling, sel, attrs);
    required = out.total;
    alloc = new Map(out.allocation.map((a) => [a.key, a.range ? `${setup.sampling!.mode === "dem" ? "viên " : ""}${a.range}` : `${String(a.amount).replace(".", ",")} ${setup.sampling!.unit}`]));
    // ánh xạ khóa bảng số mẫu → mã chỉ tiêu
    for (const it of setup.sampling.items) if (it.parameter && alloc.has(it.key) && !alloc.has(it.parameter)) alloc.set(it.parameter, alloc.get(it.key)!);
  }
  await db.update(sample).set({ code, status: "da_tiep_nhan", requiredQty: required }).where(eq(sample.id, s.id));
  for (const l of ctx.lines) await createAssignment(db, ctx, s.id, l, alloc.get(l.parameter.code) ?? null);
  return code;
}

/** Tạo một chỉ định thử (chốt phiên bản biểu mẫu & mức yêu cầu theo ngày nhận mẫu) */
export async function createAssignment(db: Db, ctx: IssueCtx, sampleId: string, l: IssueLine, allocation: string | null) {
  const f = ctx.setup.forms.get(l.parameter.code);
  // Ngày dự kiến xong của việc (mục 7.1): ngày nhận + max(thời gian chuẩn, tổng công đoạn) + 1 ngày kiểm
  const turnaround = l.parameter.turnaroundDays !== undefined ? l.parameter.turnaroundDays : (await db.query.testParameter.findFirst({ where: eq(testParameter.id, l.parameterId) }))?.turnaroundDays ?? null;
  const expectedOn = dueDate(ctx.receivedOn, [{ turnaroundDays: turnaround, stages: f?.spec.stages ?? [] }], ctx.holidays ?? (await holidaysOf(db)));
  const priority = ctx.priority ?? (await db.select({ p: request.priority }).from(request).innerJoin(sample, eq(sample.requestId, request.id)).where(eq(sample.id, sampleId)))[0]?.p ?? "thuong";
  const req2 = f?.spec.requirementSet ? await resolveConfig(db, "muc_yeu_cau", f.spec.requirementSet, ctx.receivedOn) : null;
  const stages: StageState[] = (f?.spec.stages ?? []).map((x) => ({ ...x, startedAt: null, doneAt: null }));
  const prep = stages.slice(0, -1);
  const [row] = await db.insert(assignment).values({
    sampleId,
    parameterId: l.parameterId,
    formConfigId: f?.row.id ?? null,
    requirementConfigId: req2?.id ?? null,
    formCode: f?.row.code ?? null,
    allocation,
    outsourced: l.outsourced,
    status: l.outsourced ? "cho_gui" : prep.length ? "cho_chuan_bi" : "den_han",
    stages,
    expectedOn,
    priority,
  }).returning({ id: assignment.id });
  return row.id;
}


/* ===================== CÔNG ĐOẠN ===================== */
/** Bắt đầu công đoạn chuẩn bị kế tiếp (sấy, ngâm…) */
export async function startStage(db: Db, assignmentId: string, at = new Date()) {
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, assignmentId) });
  if (!a) throw new LabError("Không tìm thấy chỉ định thử.");
  if (a.pause) throw new LabError(`Việc đang tạm dừng (${(a.pause as PauseInfo).label}) – bấm Tiếp tục trước.`);
  const st = a.stages as StageState[];
  const prep = st.slice(0, -1);
  const i = prep.findIndex((s) => !s.doneAt);
  if (i < 0) throw new LabError("Đã xong các công đoạn chuẩn bị.");
  if (prep[i].startedAt) throw new LabError(`Công đoạn "${prep[i].name}" đang chạy.`);
  st[i] = { ...st[i], startedAt: at.toISOString() };
  await db.update(assignment).set({ stages: st, status: "dang_chuan_bi" }).where(eq(assignment.id, assignmentId));
  return st[i];
}

/** Kết thúc công đoạn: xong sớm hơn thời gian quy định phải có lý do → ghi SAI LỆCH PHƯƠNG PHÁP (K08) */
export async function finishStage(db: Db, assignmentId: string, userName: string, reason: string | null, at = new Date()) {
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, assignmentId) });
  if (!a) throw new LabError("Không tìm thấy chỉ định thử.");
  const st = a.stages as StageState[];
  const prep = st.slice(0, -1);
  const i = prep.findIndex((s) => s.startedAt && !s.doneAt);
  if (i < 0) throw new LabError("Không có công đoạn nào đang chạy.");
  const need = stageHours(prep[i]) * 3600_000;
  const elapsed = at.getTime() - new Date(prep[i].startedAt!).getTime();
  const devs = a.deviations as { text: string; by: string; at: string; print: boolean }[];
  if (need && elapsed < need) {
    if (!reason?.trim()) throw new LabError(`"${prep[i].name}" mới được ${(elapsed / 3600_000).toFixed(1).replace(".", ",")} giờ / ${stageHours(prep[i])} giờ quy định – ghi lý do (sẽ in là sai lệch phương pháp).`);
    devs.push({ text: `${prep[i].name}: ${(elapsed / 3600_000).toFixed(1).replace(".", ",")} giờ thay vì ${stageHours(prep[i])} giờ – ${reason.trim()}`, by: userName, at: at.toISOString(), print: true });
  }
  st[i] = { ...st[i], doneAt: at.toISOString() };
  const allDone = prep.every((s, j) => j === i || s.doneAt);
  await db.update(assignment).set({ stages: st, deviations: devs, status: allDone ? "den_han" : "cho_chuan_bi" }).where(eq(assignment.id, assignmentId));
}

/** Thời điểm công đoạn đang chạy xong (để đếm ngược) */
export function stageStatus(stages: StageState[], now = new Date()) {
  const prep = stages.slice(0, -1);
  const cur = prep.find((s) => s.startedAt && !s.doneAt);
  if (cur) {
    const end = new Date(new Date(cur.startedAt!).getTime() + stageHours(cur) * 3600_000);
    return { kind: "dang" as const, name: cur.name, endsAt: end, ready: end <= now };
  }
  const next = prep.find((s) => !s.doneAt);
  if (next) return { kind: "cho" as const, name: next.name, endsAt: null, ready: false };
  return { kind: "xong" as const, name: stages.at(-1)?.name ?? "Thử", endsAt: null, ready: true };
}

/* ===================== LƯU SỐ LIỆU & THỬ LẠI ===================== */
export type StoredResult = Pick<RunOut, "complete" | "retest" | "rowLabels" | "rows" | "rejected" | "results" | "checks" | "pass" | "flags" | "errors"> & { configVersion?: number; direct?: boolean };

/** Tính bằng đúng phiên bản biểu mẫu + mức yêu cầu đã chốt khi tiếp nhận */
export async function computeAssignment(db: Db, a: typeof assignment.$inferSelect, inputs: RunInputs, attrs: Record<string, unknown>, decisionRule: string, receivedOn?: string | null) {
  if (!a.formConfigId) return null;
  const f = await db.query.configVersion.findFirst({ where: eq(configVersion.id, a.formConfigId) });
  if (!f) return null;
  const spec = f.content as FormSpec;
  const reqRow = a.requirementConfigId ? await db.query.configVersion.findFirst({ where: eq(configVersion.id, a.requirementConfigId) }) : null;
  const ctx = await contextFor(db, spec, receivedOn ?? undefined);
  const out = runForm(spec, { sample: attrs as Record<string, string | number>, inputs }, { requirements: (reqRow?.content as RequirementSet) ?? ctx.requirements, tables: ctx.tables, decisionRule: decisionRule === "gia_tri_day_du" ? "gia_tri_day_du" : "gia_tri_cong_bo" });
  return { out, spec, version: f.version };
}
export type RunInputs = Record<string, number | string | (number | null)[] | null>;

/**
 * Lưu số đo một chỉ định thử (máy chủ tính lại – không tin kết quả từ trình duyệt).
 * final = true khi "Xong mẫu": đủ số liệu, không cờ chặn → "Đã nhập" (chờ soát xét); phải thử lại → tạo lần thử 2.
 */
export async function saveAssignmentData(db: Db, assignmentId: string, userId: string, inputs: RunInputs, opts: { final?: boolean; sessionId?: string | null; directResult?: { value: string; unit?: string } | null; reason?: string | null } = {}) {
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, assignmentId), with: { sample: { with: { request: true } } } });
  if (!a) throw new LabError("Không tìm thấy chỉ định thử.");
  if (a.status === "cho_chuan_bi" || a.status === "dang_chuan_bi") throw new LabError("Chưa xong công đoạn chuẩn bị – chưa đến lúc thử.");
  if (a.status === "da_soat_xet") throw new LabError("Đã kiểm – muốn sửa phải được người kiểm trả lại hoặc bỏ kiểm.");
  if (a.status === "da_phat_hanh") throw new LabError("Việc đã phát hành – sửa chỉ qua bản thay thế.");
  if (a.pause) throw new LabError(`Việc đang tạm dừng (${(a.pause as PauseInfo).label}) – bấm Tiếp tục trước.`);
  if (a.status === "thu_lai") throw new LabError("Lần thử này đã chuyển sang thử lại – nhập ở lần thử mới.");
  if (a.status === "cho_gui" || a.status === "da_gui" || a.status === "huy") throw new LabError("Chỉ tiêu thuê ngoài/đã hủy – không nhập ở đây.");
  let stored: StoredResult;
  if (a.formConfigId) {
    const c = await computeAssignment(db, a, inputs, a.sample.attrs as Record<string, unknown>, a.sample.request.decisionRule, a.sample.request.receivedOn);
    if (!c) throw new LabError("Không đọc được biểu mẫu tính.");
    const { out } = c;
    stored = { complete: out.complete, retest: out.retest, rowLabels: out.rowLabels, rows: out.rows, rejected: out.rejected, results: out.results, checks: out.checks, pass: out.pass, flags: out.flags, errors: out.errors, configVersion: c.version };
  } else {
    // Chỉ tiêu chưa có biểu mẫu tính: nhập kết quả đọc trực tiếp, gắn cờ để soát xét kỹ
    const v = opts.directResult?.value?.trim() ?? "";
    stored = { complete: !!v, retest: false, rowLabels: [], rows: {}, rejected: [], results: v ? [{ key: "kq", label: "Kết quả", unit: opts.directResult?.unit, full: v, published: v, step: 0 }] : [], checks: [], pass: null, flags: [{ level: "canh_bao", code: "KHONG_BM", message: "Chỉ tiêu chưa có biểu mẫu tính – kết quả nhập trực tiếp, soát xét kỹ" }], errors: [], direct: true };
  }
  const blocking = stored.flags.some((f) => f.level === "chan" && f.code !== "THU_LAI");
  // K10 – sửa số liệu đã chốt: bắt buộc lý do, giữ lại bản trước (không ghi đè mất số gốc)
  const changed = !sameData(a.inputs, inputs) || (!a.formConfigId && directText(a.result) !== (opts.directResult?.value?.trim() ?? ""));
  if (a.status === "da_nhap" && !changed && !opts.final) return { stored: a.result as StoredResult, status: a.status, retestCreated: false, spareShort: false, revised: false };
  if (a.status === "da_nhap" && changed) {
    const reason = opts.reason?.trim() ?? "";
    if (reason.length < 5) throw new LabError("Mẫu đã “Xong” – muốn sửa số liệu phải ghi lý do (ít nhất 5 ký tự).");
    await db.insert(dataRevision).values({ assignmentId: a.id, kind: "sua", inputs: a.inputs, results: briefResults(a.result), reason, userId });
  }
  let status = a.status === "da_nhap" && !opts.final ? "den_han" : a.status;
  let retestCreated = false;
  let spareShort = false;
  if (opts.final) {
    if (!stored.complete) throw new LabError("Chưa đủ số liệu.");
    if (blocking) throw new LabError(stored.flags.find((f) => f.level === "chan")!.message);
    if (stored.errors.length) throw new LabError(stored.errors[0]);
    if (stored.retest) {
      status = "thu_lai";
      const r = await createRetestAttempt(db, a, userId);
      retestCreated = r.created;
      spareShort = r.spareShort;
    } else status = "da_nhap";
  }
  await db.update(assignment).set({ inputs, result: stored, status, enteredBy: userId, enteredAt: new Date(), sessionId: opts.sessionId ?? a.sessionId }).where(eq(assignment.id, assignmentId));
  if (opts.final) await db.insert(dataRevision).values({ assignmentId: a.id, kind: "hoan_tat", inputs, results: briefResults(stored), reason: status === "thu_lai" ? "Lệch quá giới hạn – phải thử lại" : null, userId });
  await refreshSampleStatus(db, a.sampleId);
  return { stored, status, retestCreated, spareShort, revised: a.status === "da_nhap" && changed };
}

/** So hai bộ số đo (bỏ qua thứ tự khóa) */
export function sameData(a: unknown, b: unknown): boolean {
  const norm = (v: unknown): unknown => (v == null ? null : Array.isArray(v) ? v.map(norm) : typeof v === "object" ? Object.fromEntries(Object.entries(v as Record<string, unknown>).filter(([, x]) => x != null && !(Array.isArray(x) && x.every((y) => y == null))).sort(([x], [y]) => x.localeCompare(y)).map(([k, x]) => [k, norm(x)])) : v);
  return JSON.stringify(norm(a)) === JSON.stringify(norm(b));
}
const directText = (r: unknown) => ((r as StoredResult | null)?.direct ? (r as StoredResult).results[0]?.published ?? "" : "");
export function briefResults(r: unknown) {
  const x = r as StoredResult | null;
  return x?.results?.map((y) => ({ label: y.label, published: y.values ? y.values.join(" · ") : y.published, unit: y.unit ?? null })) ?? [];
}

/** Lịch sử số liệu của các chỉ định thử (mới nhất cuối) */
export async function revisionsOf(db: Db, assignmentIds: string[]) {
  if (!assignmentIds.length) return [];
  return db.select({ id: dataRevision.id, assignmentId: dataRevision.assignmentId, kind: dataRevision.kind, inputs: dataRevision.inputs, results: dataRevision.results, reason: dataRevision.reason, at: dataRevision.at, userName: user.name })
    .from(dataRevision).leftJoin(user, eq(user.id, dataRevision.userId)).where(inArray(dataRevision.assignmentId, assignmentIds)).orderBy(asc(dataRevision.at));
}

/* ===================== THỬ LẠI (Tài liệu 09 mục 6.3) ===================== */
type AsgWithSample = typeof assignment.$inferSelect & { sample: typeof sample.$inferSelect & { request: typeof request.$inferSelect } };

/**
 * Tạo lần thử mới (lần cũ giữ nguyên số liệu). Không đủ mẫu dự phòng → lần mới TỰ TẠM DỪNG chờ khách gửi thêm mẫu (E04/S07);
 * vượt giới hạn số lần thử (mặc định 3) → lần mới tạm dừng chờ Trưởng phòng đồng ý (E17).
 */
export async function createRetestAttempt(db: Db, a: AsgWithSample, userId: string | null) {
  const exists = await db.query.assignment.findFirst({ where: and(eq(assignment.sampleId, a.sampleId), eq(assignment.parameterId, a.parameterId), eq(assignment.attempt, a.attempt + 1)) });
  if (exists) return { created: false, spareShort: false, paused: !!exists.pause, id: exists.id };
  const st = await labSettings(db);
  const next = a.attempt + 1;
  const rq = a.sample.requiredQty, rv = a.sample.receivedQty;
  const spareShort = (rq != null && rv != null && rv < rq) || a.attempt >= 2;
  const since = new Date().toISOString();
  let pause: PauseInfo | null = null;
  if (next > st.retestLimit) pause = { code: "cho_dong_y_thu_lai", label: PAUSE_REASONS.cho_dong_y_thu_lai.label, note: `Thử lần ${next} (giới hạn ${st.retestLimit} lần) – tránh thử đến khi “đạt”`, watcherId: null, since, byId: userId };
  else if (spareShort) pause = { code: "cho_mau", label: PAUSE_REASONS.cho_mau.label, note: a.attempt >= 2 ? "Đã dùng mẫu dự phòng ở lần trước" : "Thiếu mẫu dự phòng để thử lại", watcherId: a.sample.request.confirmedBy ?? a.sample.request.createdBy ?? null, since, byId: userId };
  const allocation = spareShort ? (a.attempt >= 2 ? "⚠ Đã dùng mẫu dự phòng ở lần trước – kiểm tra còn mẫu, thiếu thì báo khách gửi bổ sung" : "⚠ Thiếu mẫu dự phòng – báo khách gửi bổ sung") : "mẫu dự phòng";
  const [row] = await db.insert(assignment).values({
    sampleId: a.sampleId, parameterId: a.parameterId, formConfigId: a.formConfigId, requirementConfigId: a.requirementConfigId, formCode: a.formCode, attempt: next, allocation,
    status: "den_han", stages: (a.stages as StageState[]).map((s) => ({ ...s, startedAt: null, doneAt: null })).slice(-1),
    technicianId: a.technicianId, expectedOn: a.expectedOn, dueOn: a.dueOn, dueReason: a.dueReason, priority: a.priority, pause,
  }).returning({ id: assignment.id });
  return { created: true, spareShort, paused: !!pause, id: row.id };
}

async function loadAsg(db: Db, id: string) {
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, id), with: { sample: { with: { request: true } } } });
  if (!a) throw new LabError("Không tìm thấy việc.");
  return a as AsgWithSample;
}

/** E13 – Mẫu vỡ/hỏng khi thử, không cho kết quả: lần này "không dùng" (lý do) → thử lại bằng dự phòng (hoặc hủy việc ở Thay đổi sau tiếp nhận) */
export async function markNotTestable(db: Db, assignmentId: string, reason: string, userId: string) {
  if (reason.trim().length < 5) throw new LabError("Ghi lý do không thử được (ít nhất 5 ký tự).");
  const a = await loadAsg(db, assignmentId);
  if (a.status !== "den_han") throw new LabError("Chỉ ghi “Không thử được” khi việc đang ở bước Tới hạn thử.");
  if (a.pause) throw new LabError("Việc đang tạm dừng – bấm Tiếp tục trước.");
  await db.update(assignment).set({ status: "thu_lai", unusedReason: `Không thử được – ${reason.trim()}` }).where(eq(assignment.id, a.id));
  await db.insert(dataRevision).values({ assignmentId: a.id, kind: "khong_thu_duoc", inputs: a.inputs, results: [], reason: reason.trim(), userId });
  const r = await createRetestAttempt(db, a, userId);
  await refreshSampleStatus(db, a.sampleId);
  return r;
}

/** K-05 – Người kiểm yêu cầu thử lại khi kết quả bất thường: lần cũ "không dùng – lý do", tạo lần mới */
export async function requestRetest(db: Db, assignmentId: string, reason: string, userId: string) {
  if (reason.trim().length < 5) throw new LabError("Ghi lý do yêu cầu thử lại (ít nhất 5 ký tự).");
  const a = await loadAsg(db, assignmentId);
  if (a.status !== "da_nhap" && a.status !== "da_soat_xet") throw new LabError("Chỉ yêu cầu thử lại việc đã có kết quả, chưa phát hành.");
  await db.update(assignment).set({ status: "thu_lai", unusedReason: `Người kiểm yêu cầu thử lại – ${reason.trim()}` }).where(eq(assignment.id, a.id));
  await db.insert(dataRevision).values({ assignmentId: a.id, kind: "yeu_cau_thu_lai", inputs: a.inputs, results: briefResults(a.result), reason: reason.trim(), userId });
  const r = await createRetestAttempt(db, a, userId);
  await refreshSampleStatus(db, a.sampleId);
  return r;
}

/* ===================== HẠN, TRỄ, ƯU TIÊN THEO VIỆC (Tài liệu 09 mục 7) ===================== */
type DueLike = { status: string; dueOn: string | null; expectedOn: string | null; priority: string; attempt: number; reviewNote?: string | null; pause?: unknown };
/** Hạn của việc = hạn riêng (nếu Tiếp nhận hứa với khách) hoặc ngày dự kiến xong */
export const dueOf = (a: Pick<DueLike, "dueOn" | "expectedOn">) => a.dueOn ?? a.expectedOn;
const DONE = ["da_soat_xet", "da_phat_hanh", "huy", "thu_lai"];
/** Màu trễ theo Odoo: xanh còn hạn · cam hôm nay · đỏ quá hạn (việc đã kiểm/phát hành/hủy hoặc đang dừng: không tính) */
export function lateState(a: DueLike, today: string): "xanh" | "cam" | "do" | null {
  const d = dueOf(a);
  if (!d || DONE.includes(a.status) || a.pause) return null;
  return d < today ? "do" : d === today ? "cam" : "xanh";
}
/** Ưu tiên hiển thị: thử lại/bị trả lại tự gắn */
export const priorityOf = (a: DueLike): "gap" | "thu_lai" | "thuong" => (a.priority === "gap" ? "gap" : a.attempt > 1 || a.reviewNote ? "thu_lai" : "thuong");
/** Xếp: quá hạn → gấp → hạn gần → còn lại */
export function workOrder<T extends DueLike>(list: T[], today: string): T[] {
  const key = (a: T) => [lateState(a, today) === "do" ? 0 : 1, priorityOf(a) === "gap" ? 0 : priorityOf(a) === "thu_lai" ? 1 : 2, dueOf(a) ?? "9999"] as const;
  return [...list].sort((x, y) => { const a = key(x), b = key(y); return a[0] - b[0] || a[1] - b[1] || (a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : 0); });
}

/** N11 – Hạn riêng cho từng việc (lý do bắt buộc); hạn phiếu = hạn lớn nhất */
export async function setAssignmentDue(db: Db, assignmentId: string, dueOn: string | null, reason: string) {
  if (dueOn && !/^\d{4}-\d{2}-\d{2}$/.test(dueOn)) throw new LabError("Ngày không hợp lệ.");
  if (reason.trim().length < 3) throw new LabError("Ghi lý do đổi hạn.");
  const a = await loadAsg(db, assignmentId);
  if (DONE.includes(a.status)) throw new LabError("Việc đã kiểm/phát hành – không đổi hạn.");
  await db.update(assignment).set({ dueOn, dueReason: reason.trim() }).where(eq(assignment.id, a.id));
  await refreshRequestDue(db, a.sample.requestId);
  return { before: a.dueOn, after: dueOn };
}

/** N10 – Khách yêu cầu gấp: nhãn Gấp cho phiếu và mọi việc của phiếu */
export async function setRequestPriority(db: Db, requestId: string, priority: "thuong" | "gap") {
  await db.update(request).set({ priority }).where(eq(request.id, requestId));
  const ids = (await db.select({ id: sample.id }).from(sample).where(eq(sample.requestId, requestId))).map((x) => x.id);
  if (ids.length) await db.update(assignment).set({ priority }).where(inArray(assignment.sampleId, ids));
}

/** Hạn của phiếu yêu cầu = hạn lớn nhất trong các việc còn hiệu lực */
export async function refreshRequestDue(db: Db, requestId: string) {
  const rows = await db.select({ a: assignment }).from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).where(eq(sample.requestId, requestId));
  const dues = rows.map((r) => r.a).filter((a) => a.status !== "huy" && a.status !== "thu_lai").map(dueOf).filter((x): x is string => !!x).sort();
  if (dues.length) await db.update(request).set({ dueOn: dues.at(-1)! }).where(eq(request.id, requestId));
}

/* ===================== CẢNH BÁO SỚM LÚC NHẬN (N07–N09, gỡ T7) ===================== */
export type EarlyWarning = { code: "N07" | "N08" | "N09"; text: string };
export async function earlyWarnings(db: Db, requestId: string, today: string): Promise<EarlyWarning[]> {
  const r = await db.query.request.findFirst({ where: eq(request.id, requestId), with: { lines: { with: { parameter: true } } } });
  if (!r) return [];
  const out: EarlyWarning[] = [];
  const setup = await groupSetup(db, r.groupNo, r.receivedOn);
  const register = await db.select().from(verificationItem);
  const own = r.lines.filter((l) => !l.outsourced);
  // N07: cấu hình chưa duyệt hoặc dựa vào căn cứ 🔴 → chưa phát hành phiếu được
  for (const l of own) {
    const f = setup.forms.get(l.parameter.code);
    if (!f) continue;
    if (f.row.status !== "phat_hanh" && f.row.status !== "ngung") out.push({ code: "N07", text: `${l.parameter.name}: biểu mẫu tính chưa được Giám đốc duyệt – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh` });
    else if (usageOf(f.spec.verification ?? [], register).usage === "chay_thu") out.push({ code: "N07", text: `${l.parameter.name}: căn cứ kỹ thuật chưa xác minh 🔴 – chưa phát hành phiếu được; hẹn khách sau khi QLKT xác minh` });
  }
  // N08: không ai có chứng chỉ còn hạn cho lĩnh vực (ISO 6.2)
  const grp = await db.query.materialGroup.findFirst({ where: eq(materialGroup.no, r.groupNo) });
  if (grp && own.length) {
    const certs = await db.select().from(staffCertificate);
    const key = grp.name.toLocaleLowerCase("vi");
    const ok = certs.some((c) => { const f = c.field.toLocaleLowerCase("vi"); return (!c.expiresOn || c.expiresOn >= today) && (f.includes(key) || key.includes(f)); });
    if (!ok) out.push({ code: "N08", text: `Không có thử nghiệm viên nào có chứng chỉ còn hạn cho lĩnh vực “${grp.name}”` });
  }
  // N09: mọi thiết bị từng dùng cho phép thử đang ngừng dùng hoặc hết hạn hiệu chuẩn
  const forms = [...new Set(own.map((l) => setup.forms.get(l.parameter.code)?.row.code).filter((x): x is string => !!x))];
  if (forms.length) {
    const sess = await db.select({ formCode: testSession.formCode, equipment: testSession.equipment }).from(testSession).where(inArray(testSession.formCode, forms));
    const eqIds = [...new Set(sess.flatMap((x) => (x.equipment as { id: string }[]).map((e) => e.id)))];
    const eqs = eqIds.length ? await db.select().from(equipment).where(inArray(equipment.id, eqIds)) : [];
    const cals = eqIds.length ? await db.select().from(calibration).where(inArray(calibration.equipmentId, eqIds)) : [];
    const bad = (id: string) => {
      const e = eqs.find((x) => x.id === id);
      if (!e) return null;
      if (e.status !== "dang_dung") return `${e.name} (${e.code}) đang ngừng dùng`;
      return calibrationState(cals.filter((c) => c.equipmentId === id), today).state === "het_han" ? `${e.name} (${e.code}) hết hạn hiệu chuẩn` : null;
    };
    for (const code of forms) {
      const used = [...new Set(sess.filter((x) => x.formCode === code).flatMap((x) => (x.equipment as { id: string }[]).map((e) => e.id)))];
      const name = [...setup.forms.values()].find((f) => f.row.code === code)?.spec.name ?? code;
      if (used.length && used.every((id) => bad(id))) out.push({ code: "N09", text: `${name}: ${used.map(bad).join("; ")} – cân nhắc hẹn hạn trả lùi` });
    }
  }
  return out;
}

/* ===================== TRẠNG THÁI MẪU – TÍNH RA TỪ CÁC VIỆC (Tài liệu 09 mục 6.5) ===================== */
export async function refreshSampleStatus(db: Db, sampleId: string) {
  const s = await db.query.sample.findFirst({ where: eq(sample.id, sampleId) });
  if (!s || s.status === "nhap" || s.status === "huy") return s?.status;
  const list = await db.select({ status: assignment.status, pause: assignment.pause }).from(assignment).where(eq(assignment.sampleId, sampleId));
  const active = list.filter((x) => x.status !== "huy" && x.status !== "thu_lai");
  if (!active.length) return s.status;
  const open = active.filter((x) => x.status !== "da_phat_hanh");
  const work = open.filter((x) => x.status !== "da_nhap" && x.status !== "da_soat_xet");
  let next: string;
  if (!open.length) {
    const reps = await db.select({ sentAt: report.sentAt }).from(report).where(and(eq(report.sampleId, sampleId), eq(report.status, "hieu_luc")));
    next = reps.length && reps.every((r) => r.sentAt) ? "da_tra" : "da_phat_hanh";
  } else if (active.length > open.length) next = "phat_hanh_mot_phan";
  else if (open.every((x) => x.status === "da_soat_xet")) next = "cho_duyet";
  else if (work.length && work.every((x) => x.pause)) next = "tam_dung";
  else if (!work.length) next = "cho_soat_xet";
  else if (list.some((x) => x.status !== "cho_chuan_bi" && x.status !== "cho_gui")) next = "dang_thuc_hien";
  else next = "da_tiep_nhan";
  if (next !== s.status) await db.update(sample).set({ status: next }).where(eq(sample.id, sampleId));
  return next;
}

export const SAMPLE_STATUS: Record<string, string> = {
  nhap: "Nháp", da_tiep_nhan: "Đã nhận", dang_thuc_hien: "Đang làm", cho_soat_xet: "Đang làm – chờ kiểm", cho_duyet: "Chờ phát hành", tam_dung: "Tạm dừng",
  phat_hanh_mot_phan: "Phát hành một phần", da_phat_hanh: "Đã phát hành đủ", da_tra: "Đã trả", huy: "Đã hủy",
};
/** Nhãn 6 bước của việc (Tài liệu 09 mục 6.1) */
export const ASG_STATUS: Record<string, string> = {
  cho_chuan_bi: "① Chờ chuẩn bị", dang_chuan_bi: "② Đang chuẩn bị", den_han: "③ Tới hạn thử", da_nhap: "④ Có kết quả", da_soat_xet: "⑤ Đã kiểm", da_phat_hanh: "⑥ Đã phát hành",
  thu_lai: "Lần thử không dùng", cho_gui: "🚚 Chờ gửi thầu phụ", da_gui: "🚚 Đã gửi thầu phụ", huy: "Đã hủy",
};
export { todayVN };
