import { createHash } from "node:crypto";
import { parseVN } from "./vn-number";
import { todayVN } from "./catalog-core";
import { and, desc, eq, inArray, lte } from "drizzle-orm";
import type { Db } from "@/db/create";
import { configVersion, verificationItem } from "@/db/schema";
import { lintForm, runCases } from "@/engine/run";
import { runSamplingCases, type SamplingSpec } from "@/engine/sampling";
import type { FormSpec, LookupTable, RequirementSet, VerifyLevel } from "@/engine/types";

export type ConfigKind = "bieu_mau" | "muc_yeu_cau" | "bang_tra" | "so_mau";
export const KIND_LABEL: Record<ConfigKind, string> = { bieu_mau: "Biểu mẫu tính", muc_yeu_cau: "Mức yêu cầu", bang_tra: "Bảng tra", so_mau: "Số mẫu cần nhận" };
export const KIND_DIR: Record<ConfigKind, string> = { bieu_mau: "bieu-mau", muc_yeu_cau: "muc-yeu-cau", bang_tra: "bang-tra", so_mau: "so-mau" };
export const STATUS_LABEL: Record<string, string> = { nhap: "Bản nháp", cho_duyet: "Chờ duyệt", cho_hieu_luc: "Đã duyệt – chờ hiệu lực", phat_hanh: "Đang dùng", ngung: "Đã thay thế" };

/* ===================== NGÀY HIỆU LỰC (A3) ===================== */
const APPROVED = new Set(["phat_hanh", "ngung", "cho_hieu_luc"]);
/** Ngày hiệu lực của một phiên bản đã duyệt (bản cũ chưa ghi ngày → ngày duyệt) */
export function effectiveOf(r: { effectiveFrom: string | null; approvedAt: Date | null }): string | null {
  if (r.effectiveFrom) return r.effectiveFrom;
  return r.approvedAt ? new Date(r.approvedAt.getTime() + 7 * 3600_000).toISOString().slice(0, 10) : null;
}
/**
 * Chọn phiên bản dùng cho mẫu nhận ngày `onDate`: bản đã duyệt mới nhất có hiệu lực ≤ ngày đó.
 * Chưa có bản duyệt nào → bản mới nhất chưa thay thế (để chạy thử, phiếu bị chặn bởi nhãn 🔴).
 */
export function pickVersionAt<T extends { status: string; version: number; effectiveFrom: string | null; approvedAt: Date | null }>(rows: T[], onDate: string): T | null {
  const approved = rows.filter((r) => APPROVED.has(r.status));
  const ok = approved.filter((r) => (effectiveOf(r) ?? "9999") <= onDate).sort((a, b) => b.version - a.version);
  if (ok.length) return ok[0];
  // Có bản duyệt nhưng chưa bản nào hiệu lực tại ngày đó (ngày nhận rất cũ) → bản duyệt sớm nhất
  if (approved.length) return [...approved].sort((a, b) => a.version - b.version)[0];
  return rows.filter((r) => r.status !== "ngung").sort((a, b) => b.version - a.version)[0] ?? null;
}
/** Đến ngày hiệu lực: bản "chờ hiệu lực" → đang dùng, bản cũ → đã thay thế. Gọi khi đọc cấu hình (thường không có gì). */
export async function activateDueConfigs(db: Db, today = todayVN()) {
  const due = await db.select().from(configVersion).where(and(eq(configVersion.status, "cho_hieu_luc"), lte(configVersion.effectiveFrom, today)));
  for (const r of due.sort((a, b) => a.version - b.version)) {
    await db.transaction(async (tx) => {
      await tx.update(configVersion).set({ status: "ngung" }).where(and(eq(configVersion.kind, r.kind), eq(configVersion.code, r.code), eq(configVersion.status, "phat_hanh")));
      await tx.update(configVersion).set({ status: "phat_hanh" }).where(eq(configVersion.id, r.id));
    });
  }
  return due.length;
}
export const LEVEL_LABEL: Record<VerifyLevel, string> = { g: "Đã xác minh bản gốc", y: "Nguồn thứ cấp", r: "Chưa xác minh", k: "Quyết định nội bộ" };

/** Mức được phép dùng của một cấu hình, suy ra từ sổ xác minh (Tài liệu 03 mục 22) */
export type Usage = "chinh_thuc" | "co_dieu_kien" | "chay_thu";
export const USAGE_LABEL: Record<Usage, string> = {
  chinh_thuc: "Dùng chính thức",
  co_dieu_kien: "Dùng có điều kiện",
  chay_thu: "Chỉ chạy thử – chưa phát hành phiếu",
};

/** Sổ xác minh ban đầu – lấy từ Tài liệu 03 mục 22 */
export const INITIAL_VERIFICATION: { code: string; title: string; source: string; level: VerifyLevel; action: string }[] = [
  { code: "V01", title: "Độ hút nước gạch: X = (m₁ − m₀)/m₀ × 100, TB 5 mẫu, 0,1 %; sấy, ngâm 24 h", source: "TCVN 6355-4:2009 mục 2, 4, 5, 6", level: "y", action: "QLKT đối chiếu bản gốc, ký" },
  { code: "V02", title: "Nén gạch: S = TB hai mặt ép; loại 1 mẫu lệch > 35 %; 2 mẫu → thử lại; 0,1 MPa", source: "TCVN 6355-2:2009 (trích dẫn CSDL)", level: "y", action: "Đối chiếu bản gốc" },
  { code: "V03", title: "Thời gian chờ lớp làm phẳng trước khi nén", source: "Chưa có", level: "r", action: "Tra TCVN 6355-2" },
  { code: "V04", title: "Uốn gạch: công thức 3PL/(2bh²), khoảng gối, làm tròn", source: "Excel + thông lệ", level: "r", action: "Tra TCVN 6355-3" },
  { code: "V05", title: "Mức yêu cầu gạch đất sét theo mác (nén, uốn); hút nước ≤ 16 %", source: "Excel; QCVN 16:2023 Phụ lục F (nguồn thứ cấp)", level: "y", action: "Đối chiếu VBHN 138/2026, TCVN 1450:2009, 1451:1998" },
  { code: "V06", title: "Gạch bê tông: 3 viên nén, 0,1 MPa; mức theo mác 3,5/3,1 … 20/18", source: "TCVN 6477:2016 (nguồn thứ cấp khớp Excel)", level: "y", action: "Đối chiếu bản gốc" },
  { code: "V07", title: "Hệ số hình dạng K – cách nội suy", source: "Excel (mâu thuẫn L14)", level: "r", action: "TCVN 6477 Phụ lục A" },
  { code: "V08", title: "Gạch bê tông – độ thấm, độ rỗng, làm tròn", source: "Excel", level: "r", action: "TCVN 6477" },
  { code: "V09", title: "Cốt liệu – khối lượng mẫu Bảng 2, Bảng 3", source: "TCVN 7572-1:2006", level: "y", action: "Ký; chốt cách áp hệ số \"4 lần\"" },
  { code: "V10", title: "Cốt liệu – thành phần hạt, Mk, bùn bụi sét, thoi dẹt, LA, nén dập", source: "Excel + thông lệ", level: "y", action: "TCVN 7572-2, -8, -11, -12, -13" },
  { code: "V11", title: "Cl⁻ = 0,0355 × (V₁N₁ − V₂N₂)/m × 100", source: "Excel", level: "r", action: "TCVN 7572-15" },
  { code: "V12", title: "Kiềm-silic: Sc, Rc, đường ranh giới vùng", source: "Excel", level: "r", action: "TCVN 7572-14" },
  { code: "V13", title: "Mác đá theo nén dập (Bảng 6), bao cấp phối, mức sỏi", source: "Excel", level: "r", action: "TCVN 7570:2006" },
  { code: "V14", title: "Cát: bao cấp phối, lọt 140 µm, mức bùn/sét", source: "Excel (mẫu phiếu cũ QCVN 16:2019)", level: "r", action: "TCVN 9205:2012, 7570, QCVN 16" },
  { code: "V15", title: "Keo dán gạch: quy tắc ±20 %, định nghĩa thời gian mở", source: "TCVN 7899-2 (nguồn thứ cấp)", level: "y", action: "Đối chiếu bản gốc" },
  { code: "V16", title: "Keo dán gạch: mức C1/C2, điều kiện dưỡng hộ, môi trường thử", source: "Excel", level: "r", action: "TCVN 7899-1, -2" },
  { code: "V17", title: "Ống HDPE: toàn bộ mức yêu cầu & phương pháp", source: "Excel", level: "r", action: "TCVN 8699:2011 + tiêu chuẩn viện dẫn" },
  { code: "V18", title: "Làm tròn các chỉ tiêu ghi \"đối chiếu\" ở mục 5.3", source: "Thông lệ", level: "y", action: "Theo từng tiêu chuẩn" },
  { code: "V19", title: "Số mẫu dự phòng, số mẫu lưu (mục 4.3)", source: "Thiết kế đề xuất", level: "k", action: "Giám đốc duyệt" },
  { code: "V20", title: "Hạn lưu mẫu 30 ngày", source: "Thiết kế đề xuất", level: "k", action: "Giám đốc duyệt" },
  { code: "V21", title: "Giới hạn % sửa giá theo vai trò", source: "Chưa có", level: "k", action: "Giám đốc quyết" },
  { code: "V22", title: "Thoi dẹt nhiều cỡ hạt: trung bình có trọng số theo % sót riêng (Excel đang cộng thẳng)", source: "TCVN 7572-13:2006 (đọc hiểu); Excel ASIA khác", level: "r", action: "QLKT đối chiếu TCVN 7572-13 mục tính kết quả, chốt L18" },
  { code: "V23", title: "Bộ sàng theo cỡ hạt & bảng Mác đá (Bảng 6) dạng bảng tra", source: "Excel ASIA + TCVN 7570:2006 (soạn lại)", level: "r", action: "QLKT đối chiếu từng số trong bảng tra MAC_DA_* và bao cấp phối" },
];

export async function seedVerification(db: Db) {
  const r = await db.insert(verificationItem).values(INITIAL_VERIFICATION).onConflictDoNothing().returning({ code: verificationItem.code });
  return r.length;
}

/** Mã băm ổn định của nội dung (thứ tự khóa không ảnh hưởng) */
export function contentHash(v: unknown): string {
  const stable = (x: unknown): unknown =>
    Array.isArray(x) ? x.map(stable) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, stable((x as Record<string, unknown>)[k])])) : x;
  return createHash("sha256").update(JSON.stringify(stable(v))).digest("hex").slice(0, 16);
}

export type ConfigRow = typeof configVersion.$inferSelect;

/** Bản dùng để tính: bản đang dùng; nếu chưa có thì bản mới nhất (để chạy thử) */
export async function resolveConfig(db: Db, kind: ConfigKind, code: string, onDate?: string): Promise<ConfigRow | null> {
  const rows = await db.select().from(configVersion).where(and(eq(configVersion.kind, kind), eq(configVersion.code, code))).orderBy(desc(configVersion.version));
  if (onDate) return pickVersionAt(rows, onDate) ?? rows[0] ?? null;
  return rows.find((r) => r.status === "phat_hanh") ?? rows[0] ?? null;
}

/** Tập hợp bộ mức yêu cầu + bảng tra mà một biểu mẫu cần */
export async function contextFor(db: Db, spec: FormSpec, onDate?: string) {
  const req = spec.requirementSet ? await resolveConfig(db, "muc_yeu_cau", spec.requirementSet, onDate) : null;
  const tableRows = await db.select().from(configVersion).where(eq(configVersion.kind, "bang_tra"));
  const tables: Record<string, LookupTable> = {};
  if (onDate) {
    // Bảng tra theo ngày nhận mẫu (mẫu cũ không bị đổi bảng khi bản mới hiệu lực)
    for (const code of new Set(tableRows.map((t) => t.code))) { const r = pickVersionAt(tableRows.filter((t) => t.code === code), onDate); if (r) tables[code] = r.content as LookupTable; }
  } else for (const t of tableRows.sort((a, b) => a.version - b.version)) if (t.status === "phat_hanh" || !tables[t.code]) tables[t.code] = t.content as LookupTable;
  return { requirements: (req?.content as RequirementSet | undefined) ?? null, requirementRow: req, tables };
}

/** Kiểm tra một phiên bản cấu hình: lỗi cấu hình + kết quả chạy ca kiểm tra */
export async function checkConfig(db: Db, row: Pick<ConfigRow, "kind" | "content" | "code">) {
  if (row.kind === "bieu_mau") {
    const spec = row.content as FormSpec;
    const ctx = await contextFor(db, spec);
    const problems = lintForm(spec, ctx.tables);
    if (spec.requirementSet && !ctx.requirements) problems.push(`Chưa có bộ mức yêu cầu ${spec.requirementSet}`);
    const cases = runCases(spec, { requirements: ctx.requirements, tables: ctx.tables });
    return { problems, cases, ok: problems.length === 0 && cases.every((c) => c.ok) };
  }
  if (row.kind === "muc_yeu_cau") {
    const rs = row.content as RequirementSet;
    const problems: string[] = [];
    if (!rs.rules?.length) problems.push("Chưa có quy tắc nào");
    for (const r of rs.rules ?? []) {
      if (!r.print) problems.push(`${r.label}: thiếu câu in trên phiếu`);
      if (r.op === "envelope") { if (!Object.keys(r.envelope ?? {}).length) problems.push(`${r.label}: bao cấp phối đang trống`); continue; }
      if (r.by && !Object.keys(r.table ?? {}).length) problems.push(`${r.label}: bảng theo ${r.by} đang trống`);
      if (!r.by && r.op !== "between" && r.value == null) problems.push(`${r.label}: thiếu ngưỡng`);
      for (const [k, v] of Object.entries(r.table ?? {})) if (!Array.isArray(v) && !Number.isFinite(v)) problems.push(`${r.label}: ${r.by} ${k} có ngưỡng không hợp lệ`);
    }
    // Chạy lại ca kiểm tra của mọi biểu mẫu dùng bộ này với nội dung MỚI
    const forms = await db.select().from(configVersion).where(and(eq(configVersion.kind, "bieu_mau"), inArray(configVersion.status, ["phat_hanh", "nhap", "cho_duyet"])));
    const latest = new Map<string, ConfigRow>();
    for (const f of forms) if ((f.content as FormSpec).requirementSet === row.code && (!latest.has(f.code) || f.status === "phat_hanh")) latest.set(f.code, f);
    const { tables } = await contextFor(db, { requirementSet: undefined } as FormSpec);
    const cases = [...latest.values()].flatMap((f) => runCases(f.content as FormSpec, { requirements: rs, tables }).map((c) => ({ ...c, name: `${f.name}: ${c.name}` })));
    return { problems, cases, ok: problems.length === 0 && cases.every((c) => c.ok) };
  }
  if (row.kind === "so_mau") {
    const sp = row.content as SamplingSpec;
    const problems: string[] = [];
    if (!sp.items?.length) problems.push("Chưa có chỉ tiêu nào");
    if (!sp.cases?.length) problems.push("Chưa có ca kiểm tra nào");
    const cases = runSamplingCases(sp).map((c) => ({ name: c.name, source: "Tài liệu 03 mục 4.3", ok: c.ok, diffs: c.diffs, out: null }));
    return { problems, cases, ok: problems.length === 0 && cases.every((c) => c.ok) };
  }
  if (row.kind === "bang_tra") {
    // Bảng tra đổi → chạy lại ca kiểm tra của các biểu mẫu dùng bảng này
    const forms = await db.select().from(configVersion).where(and(eq(configVersion.kind, "bieu_mau"), inArray(configVersion.status, ["phat_hanh", "nhap", "cho_duyet"])));
    const users = forms.filter((f) => JSON.stringify((f.content as FormSpec).results).includes(row.code) || JSON.stringify((f.content as FormSpec).formulas).includes(row.code));
    const { tables } = await contextFor(db, { requirementSet: undefined } as FormSpec);
    tables[row.code] = row.content as LookupTable;
    const cases = [];
    for (const f of users) {
      const ctx = await contextFor(db, f.content as FormSpec);
      cases.push(...runCases(f.content as FormSpec, { requirements: ctx.requirements, tables }).map((c) => ({ ...c, name: `${f.name}: ${c.name}` })));
    }
    return { problems: [] as string[], cases, ok: cases.every((c) => c.ok) };
  }
  return { problems: [] as string[], cases: [] as ReturnType<typeof runCases>, ok: true };
}

/** Mức dùng: xấu nhất trong các mục xác minh mà cấu hình dựa vào */
export function usageOf(codes: string[], register: { code: string; level: string; verifiedOn: string | null }[]): { usage: Usage; blocking: string[] } {
  const by = new Map(register.map((r) => [r.code, r]));
  const red: string[] = [], yellow: string[] = [];
  for (const c of codes) {
    const r = by.get(c);
    if (!r || r.level === "r") red.push(c);
    else if (r.level === "y" || (r.level === "k" && !r.verifiedOn)) yellow.push(c);
  }
  if (red.length) return { usage: "chay_thu", blocking: red };
  if (yellow.length) return { usage: "co_dieu_kien", blocking: yellow };
  return { usage: "chinh_thuc", blocking: [] };
}

export class ConfigFlowError extends Error {}

/** Trình duyệt: chỉ bản nháp, phải sạch lỗi và qua hết ca kiểm tra */
export async function submitConfig(db: Db, id: string, userId: string) {
  const row = await db.query.configVersion.findFirst({ where: eq(configVersion.id, id) });
  if (!row) throw new ConfigFlowError("Không tìm thấy phiên bản cấu hình.");
  if (row.status !== "nhap") throw new ConfigFlowError("Chỉ trình duyệt được bản nháp.");
  const chk = await checkConfig(db, row);
  if (!chk.ok) throw new ConfigFlowError(`Chưa trình được: ${[...chk.problems, ...chk.cases.filter((c) => !c.ok).map((c) => `ca "${c.name}" lệch`)].slice(0, 3).join("; ")}.`);
  const report = { total: chk.cases.length, passed: chk.cases.filter((c) => c.ok).length, at: new Date().toISOString() };
  await db.update(configVersion).set({ status: "cho_duyet", submittedBy: userId, submittedAt: new Date(), caseReport: report, reviewNote: null }).where(eq(configVersion.id, id));
  return { before: row, report };
}

/** Duyệt phát hành: người duyệt khác người trình (bốn mắt); bản đang dùng cũ chuyển "Đã thay thế" */
export async function approveConfig(db: Db, id: string, userId: string, note: string | null, effectiveFrom?: string | null) {
  const row = await db.query.configVersion.findFirst({ where: eq(configVersion.id, id) });
  if (!row) throw new ConfigFlowError("Không tìm thấy phiên bản cấu hình.");
  if (row.status !== "cho_duyet") throw new ConfigFlowError("Phiên bản này không ở trạng thái chờ duyệt.");
  if (row.submittedBy === userId || row.createdBy === userId) throw new ConfigFlowError("Người duyệt phải khác người soạn/trình (nguyên tắc bốn mắt).");
  const chk = await checkConfig(db, row);
  if (!chk.ok) throw new ConfigFlowError("Ca kiểm tra không còn khớp (cấu hình liên quan vừa đổi) – trả về để kiểm tra lại.");
  const today = todayVN();
  const eff = effectiveFrom && /^\d{4}-\d{2}-\d{2}$/.test(effectiveFrom) ? effectiveFrom : today;
  if (eff < today) throw new ConfigFlowError("Ngày hiệu lực không được trước hôm nay (mẫu đã nhận giữ nguyên phiên bản cũ).");
  if (eff > today) {
    // Duyệt trước, hiệu lực sau: bản đang dùng giữ nguyên tới ngày đó
    await db.update(configVersion).set({ status: "cho_hieu_luc", approvedBy: userId, approvedAt: new Date(), reviewNote: note, effectiveFrom: eff }).where(eq(configVersion.id, id));
    return { before: row, replaced: [] as number[], effectiveFrom: eff, pending: true };
  }
  const old = await db.select({ id: configVersion.id, version: configVersion.version }).from(configVersion).where(and(eq(configVersion.kind, row.kind), eq(configVersion.code, row.code), inArray(configVersion.status, ["phat_hanh", "cho_hieu_luc"])));
  await db.transaction(async (tx) => {
    if (old.length) await tx.update(configVersion).set({ status: "ngung" }).where(inArray(configVersion.id, old.map((o) => o.id)));
    await tx.update(configVersion).set({ status: "phat_hanh", approvedBy: userId, approvedAt: new Date(), reviewNote: note, effectiveFrom: eff }).where(eq(configVersion.id, id));
  });
  return { before: row, replaced: old.map((o) => o.version), effectiveFrom: eff, pending: false };
}

export async function returnConfig(db: Db, id: string, note: string) {
  const row = await db.query.configVersion.findFirst({ where: eq(configVersion.id, id) });
  if (!row || row.status !== "cho_duyet") throw new ConfigFlowError("Phiên bản này không ở trạng thái chờ duyệt.");
  if (!note.trim()) throw new ConfigFlowError("Ghi lý do trả lại để người soạn biết cần sửa gì.");
  await db.update(configVersion).set({ status: "nhap", reviewNote: note }).where(eq(configVersion.id, id));
  return row;
}

/** Tạo bản nháp mới từ một phiên bản (sửa = tạo bản mới, bản đã phát hành giữ nguyên) */
export async function draftFrom(db: Db, id: string, userId: string, content?: unknown, changeNote?: string) {
  const src = await db.query.configVersion.findFirst({ where: eq(configVersion.id, id) });
  if (!src) throw new ConfigFlowError("Không tìm thấy phiên bản cấu hình.");
  const all = await db.select({ version: configVersion.version, status: configVersion.status, id: configVersion.id }).from(configVersion).where(and(eq(configVersion.kind, src.kind), eq(configVersion.code, src.code)));
  const draft = all.find((a) => a.status === "nhap" || a.status === "cho_duyet");
  if (draft && draft.id !== id) throw new ConfigFlowError("Đang có một bản nháp/chờ duyệt khác – hoàn tất bản đó trước.");
  const body = { ...((content ?? src.content) as Record<string, unknown>) };
  if (src.status === "nhap") {
    // Sửa trực tiếp bản nháp hiện tại
    body.version = src.version;
    await db.update(configVersion).set({ content: body, hash: contentHash(body), name: String(body.name ?? src.name), changeNote: changeNote ?? src.changeNote, createdBy: userId }).where(eq(configVersion.id, id));
    return { id, version: src.version, created: false };
  }
  const version = Math.max(...all.map((a) => a.version)) + 1;
  body.version = version;
  const [r] = await db.insert(configVersion).values({ kind: src.kind, code: src.code, version, name: String(body.name ?? src.name), status: "nhap", content: body, hash: contentHash(body), changeNote: changeNote ?? `Sửa từ phiên bản ${src.version}`, createdBy: userId }).returning({ id: configVersion.id });
  return { id: r.id, version, created: true };
}

const OPS = new Set([">=", "<=", ">", "<", "between", "="]);
const clean = (v: unknown, max = 300) => String(v ?? "").trim().slice(0, max);
const finite = (v: unknown) => {
  const n = parseVN(typeof v === "number" ? v : String(v ?? ""));
  return n != null && Number.isFinite(n) ? n : null;
};

/** Làm sạch bộ mức yêu cầu gửi lên từ giao diện (không tin dữ liệu trình duyệt) */
export function sanitizeRequirementSet(base: RequirementSet, input: unknown): { value?: RequirementSet; error?: string } {
  const x = input as Partial<RequirementSet>;
  if (!x || !Array.isArray(x.rules)) return { error: "Dữ liệu không hợp lệ." };
  if (x.rules.length > 50) return { error: "Quá nhiều quy tắc." };
  const rules: RequirementSet["rules"] = [];
  for (const r of x.rules) {
    const label = clean(r.label, 120);
    const op = clean(r.op, 8) as RequirementSet["rules"][number]["op"];
    if (!label) return { error: "Mỗi quy tắc cần có tên." };
    if (!OPS.has(op)) return { error: `${label}: phép so không hợp lệ.` };
    const rule: RequirementSet["rules"][number] = { key: clean(r.key, 40).replace(/[^a-z0-9_]/gi, "_") || `r${rules.length + 1}`, label, result: clean(r.result, 40), op, print: clean(r.print, 120) };
    if (!rule.result) return { error: `${label}: chưa chọn kết quả đem so.` };
    if (r.printAll) rule.printAll = true;
    if (op === "envelope") {
      // Bao cấp phối không sửa trên giao diện: giữ nguyên từ bản gốc
      const orig = base.rules.find((x) => x.key === rule.key && x.op === "envelope");
      if (!orig) return { error: `${label}: bao cấp phối chỉ sửa qua tệp cấu hình.` };
      rules.push({ ...orig, label, print: rule.print });
      continue;
    }
    if (r.by) {
      rule.by = clean(r.by, 40);
      const table: Record<string, number | [number, number]> = {};
      for (const [k, v] of Object.entries(r.table ?? {})) {
        const key = clean(k, 20).replace(",", ".");
        if (!key) continue;
        if (Array.isArray(v)) {
          const a = finite(v[0]), b = finite(v[1]);
          if (a == null || b == null) return { error: `${label}: ${rule.by} ${key} thiếu ngưỡng.` };
          table[key] = [a, b];
        } else {
          const n = finite(v);
          if (n == null) return { error: `${label}: ${rule.by} ${key} thiếu ngưỡng.` };
          table[key] = n;
        }
      }
      rule.table = table;
    } else if (op === "between") {
      rule.min = finite(r.min) ?? undefined;
      rule.max = finite(r.max) ?? undefined;
      if (rule.min == null || rule.max == null) return { error: `${label}: nhập đủ cận dưới và cận trên.` };
    } else {
      const n = finite(r.value);
      if (n == null) return { error: `${label}: nhập ngưỡng.` };
      rule.value = n;
    }
    rules.push(rule);
  }
  return { value: { ...base, name: clean(x.name, 200) || base.name, document: clean(x.document, 300) || base.document, rules } };
}
