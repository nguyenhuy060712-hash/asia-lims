import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "@/db/create";
import { appMeta, assignment, configVersion, counter, dataRevision, user, materialGroup, request, sample, testParameter } from "@/db/schema";
import { runForm, type RunOut } from "@/engine/run";
import { computeSampling, type SamplingSpec } from "@/engine/sampling";
import type { FormSpec, RequirementSet } from "@/engine/types";
import { activateDueConfigs, contextFor, pickVersionAt, resolveConfig } from "./config-core";
import { addDays, todayVN } from "./catalog-core";

/* ===================== ĐÁNH SỐ TỰ ĐỘNG (Tài liệu 03 mục 8) ===================== */
export type NumberKind = "phieu_yc" | "mau" | "phien_thu" | "phieu_kq";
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
  const holidays = ((await db.query.appMeta.findFirst({ where: eq(appMeta.key, "ngay_nghi") }))?.value ?? "").split(/\s+/).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x));
  const due = dueDate(req.receivedOn, req.lines.map((l) => ({ turnaroundDays: l.parameter.turnaroundDays, stages: setup.forms.get(l.parameter.code)?.spec.stages ?? [] })), holidays);

  for (const s of [...req.samples].sort((a, b) => a.seq - b.seq)) await issueSample(db, { setup, receivedOn: req.receivedOn, lines: req.lines }, s);
  await db.update(request).set({ no: reqNo, status: "da_tiep_nhan", dueOn: due, confirmedBy: userId, confirmedAt: new Date() }).where(eq(request.id, requestId));
  return { no: reqNo, due };
}

type IssueLine = { parameterId: string; outsourced: boolean; parameter: { code: string } };
/** Cấp mã mẫu + tạo chỉ định thử cho một mẫu (dùng khi xác nhận tiếp nhận và khi thêm mẫu bổ sung) */
export async function issueSample(db: Db, ctx: { setup: GroupSetup; receivedOn: string; lines: IssueLine[] }, s: { id: string; attrs: unknown }) {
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
export async function createAssignment(db: Db, ctx: { setup: GroupSetup; receivedOn: string }, sampleId: string, l: IssueLine, allocation: string | null) {
  const f = ctx.setup.forms.get(l.parameter.code);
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
  }).returning({ id: assignment.id });
  return row.id;
}


/* ===================== CÔNG ĐOẠN ===================== */
/** Bắt đầu công đoạn chuẩn bị kế tiếp (sấy, ngâm…) */
export async function startStage(db: Db, assignmentId: string, at = new Date()) {
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, assignmentId) });
  if (!a) throw new LabError("Không tìm thấy chỉ định thử.");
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
  if (a.status === "da_soat_xet") throw new LabError("Đã soát xét – muốn sửa phải được trưởng phòng trả lại.");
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
      const exists = await db.query.assignment.findFirst({ where: and(eq(assignment.sampleId, a.sampleId), eq(assignment.parameterId, a.parameterId), eq(assignment.attempt, a.attempt + 1)) });
      if (!exists) {
        // B04: thử lại cần mẫu dự phòng – nhận ít hơn số cần (thiếu phần dự phòng) hoặc đã dùng dự phòng → cảnh báo
        const rq = a.sample.requiredQty, rv = a.sample.receivedQty;
        spareShort = (rq != null && rv != null && rv < rq) || a.attempt >= 2;
        const allocation = spareShort ? (a.attempt >= 2 ? "⚠ Đã dùng mẫu dự phòng ở lần trước – kiểm tra còn mẫu, thiếu thì báo khách gửi bổ sung" : "⚠ Thiếu mẫu dự phòng – báo khách gửi bổ sung") : "mẫu dự phòng";
        await db.insert(assignment).values({ sampleId: a.sampleId, parameterId: a.parameterId, formConfigId: a.formConfigId, requirementConfigId: a.requirementConfigId, formCode: a.formCode, attempt: a.attempt + 1, allocation, status: "den_han", stages: (a.stages as StageState[]).map((s) => ({ ...s, startedAt: null, doneAt: null })).slice(-1) });
        retestCreated = true;
      }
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

/** Trạng thái mẫu tự chuyển theo chỉ định thử (Tài liệu 03 mục 7.1) */
export async function refreshSampleStatus(db: Db, sampleId: string) {
  const s = await db.query.sample.findFirst({ where: eq(sample.id, sampleId) });
  if (!s || ["nhap", "huy", "cho_duyet", "da_phat_hanh", "da_tra"].includes(s.status)) return s?.status;
  const list = await db.select({ status: assignment.status }).from(assignment).where(eq(assignment.sampleId, sampleId));
  const active = list.filter((x) => x.status !== "huy" && x.status !== "thu_lai");
  let next = "da_tiep_nhan";
  if (active.length && active.every((x) => x.status === "da_soat_xet")) next = "cho_duyet";
  else if (active.length && active.every((x) => x.status === "da_nhap" || x.status === "da_soat_xet" || x.status === "da_gui_ket_qua")) next = "cho_soat_xet";
  else if (list.some((x) => x.status !== "cho_chuan_bi" && x.status !== "cho_gui")) next = "dang_thuc_hien";
  if (next !== s.status) await db.update(sample).set({ status: next }).where(eq(sample.id, sampleId));
  return next;
}

export const SAMPLE_STATUS: Record<string, string> = {
  nhap: "Nháp", da_tiep_nhan: "Đã tiếp nhận", dang_thuc_hien: "Đang thực hiện", cho_soat_xet: "Chờ soát xét", cho_duyet: "Chờ duyệt", da_phat_hanh: "Đã phát hành", da_tra: "Đã trả kết quả", huy: "Đã hủy",
};
export const ASG_STATUS: Record<string, string> = {
  cho_chuan_bi: "Chờ chuẩn bị", dang_chuan_bi: "Đang chuẩn bị", den_han: "Đến hạn thử", da_nhap: "Đã nhập", thu_lai: "Phải thử lại", cho_gui: "Chờ gửi thầu phụ", da_gui: "Đã gửi thầu phụ", da_soat_xet: "Đã soát xét", huy: "Đã hủy",
};
export { todayVN };
