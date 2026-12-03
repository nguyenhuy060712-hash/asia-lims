import { randomBytes } from "node:crypto";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db/create";
import { appMeta, assignment, configVersion, dataRevision, customer, request, report, sample, testParameter, testSession, user, verificationItem } from "@/db/schema";
import type { FormSpec, RequirementSet } from "@/engine/types";
import { addDays, todayVN } from "./catalog-core";
import { usageOf } from "./config-core";
import { LabError, briefResults, formatNumber, groupSetup, labSettings, nextNumber, pauseText, refreshSampleStatus, type PauseInfo, type StoredResult } from "./lab-core";
import { assertSelfCheck, planPostReview, postReviewDue, type PostReviewPlan, type SelfCheck } from "./workflow-core";

type Asg = typeof assignment.$inferSelect;
export type ReviewIssue = { level: "chan" | "canh_bao" | "thong_tin"; code: string; text: string; needsAck?: boolean; assignmentId?: string };

/* ===================== KIỂM THEO VIỆC (Tài liệu 09 mục 6.1, 6.9 – gỡ T1, T2) ===================== */
/** Các vấn đề của một mẫu: cờ khi nhập, sai lệch PP, cấu hình chưa xác minh (K09/rule 6), K12 – mỗi vấn đề gắn với việc */
export async function sampleIssues(db: Db, sampleId: string, onlyIds?: string[]) {
  const list = (await db.select().from(assignment).where(eq(assignment.sampleId, sampleId))).filter((a) => a.status !== "huy" && a.status !== "thu_lai" && (!onlyIds || onlyIds.includes(a.id)));
  const register = await db.select().from(verificationItem);
  const cfgIds = [...new Set(list.flatMap((a) => [a.formConfigId, a.requirementConfigId]).filter((x): x is string => !!x))];
  const cfgs = cfgIds.length ? await db.select().from(configVersion).where(inArray(configVersion.id, cfgIds)) : [];
  const params = await db.select({ id: testParameter.id, name: testParameter.name }).from(testParameter).where(inArray(testParameter.id, list.map((a) => a.parameterId).concat("_")));
  const pname = (a: Asg) => params.find((p) => p.id === a.parameterId)?.name ?? "";
  const issues: ReviewIssue[] = [];
  let fail = false;
  for (const a of list) {
    const r = a.result as StoredResult | null;
    const add = (i: Omit<ReviewIssue, "assignmentId">) => issues.push({ ...i, assignmentId: a.id });
    if (!r && !a.outsourced) add({ level: "chan", code: "THIEU", text: `${pname(a)}: chưa có kết quả` });
    for (const f of r?.flags ?? []) if (f.level !== "chan") add({ level: f.level, code: f.code, text: `${pname(a)}: ${f.message}` });
    if (r?.pass === false) fail = true;
    for (const d of a.deviations as { text: string }[]) add({ level: "canh_bao", code: "K08", text: `${pname(a)}: sai lệch phương pháp – ${d.text}` });
    if (a.pause) add({ level: (a.pause as PauseInfo).code === "khong_phu_hop" ? "chan" : "canh_bao", code: "TAM_DUNG", text: `${pname(a)}: ${pauseText(a.pause as PauseInfo)}` });
    // K12: nhiều viên trùng hệt giá trị đo
    for (const [k, v] of Object.entries((a.inputs ?? {}) as Record<string, unknown>)) {
      if (!Array.isArray(v) || v.length < 4) continue;
      const counts = new Map<string, number>();
      for (const x of v) if (x != null) counts.set(String(x), (counts.get(String(x)) ?? 0) + 1);
      if ([...counts.values()].some((c) => c >= Math.max(3, Math.ceil(v.length * 0.6))) && !/^(a|b|h|L|D)\d?$/.test(k)) add({ level: "canh_bao", code: "K12", text: `${pname(a)}: nhiều giá trị "${k}" trùng nhau – kiểm tra lại số liệu` });
    }
    // Cấu hình chưa xác minh: 🔴 chặn phát hành; 🟡 phải tick xác nhận (K09)
    const codes = cfgs.filter((c) => c.id === a.formConfigId || c.id === a.requirementConfigId).flatMap((c) => (c.content as FormSpec | RequirementSet).verification ?? []);
    if (a.formConfigId) {
      const u = usageOf([...new Set(codes)], register);
      if (u.usage === "chay_thu") add({ level: "chan", code: "CAU_HINH", text: `${pname(a)}: cấu hình dựa vào căn cứ chưa xác minh (${u.blocking.join(", ")}) – chưa được phát hành phiếu` });
      else if (u.usage === "co_dieu_kien") add({ level: "canh_bao", code: "K09", text: `${pname(a)}: cấu hình dùng có điều kiện (${u.blocking.join(", ")})`, needsAck: true });
      const cf = cfgs.find((c) => c.id === a.formConfigId);
      if (cf && cf.status !== "phat_hanh" && cf.status !== "ngung") add({ level: "chan", code: "CAU_HINH", text: `${pname(a)}: biểu mẫu tính chưa được Giám đốc duyệt` });
    }
  }
  // K13: nhập từ phiếu giấy mà chưa đính ảnh phiếu → phải xác nhận đã xem bản giấy
  const sessIds = [...new Set(list.map((a) => a.sessionId).filter((x): x is string => !!x))];
  if (sessIds.length) {
    const ss = await db.select({ id: testSession.id, code: testSession.code, mode: testSession.mode, paperPhoto: testSession.paperPhoto }).from(testSession).where(inArray(testSession.id, sessIds));
    for (const x of ss) if (x.mode === "giay" && !x.paperPhoto) for (const a of list.filter((y) => y.sessionId === x.id)) issues.push({ level: "canh_bao", code: "K13", text: `Phiên ${x.code} nhập từ phiếu giấy nhưng chưa đính ảnh phiếu`, needsAck: true, assignmentId: a.id });
  }
  const bucket: "dat" | "canh_bao" | "khong_dat" = fail ? "khong_dat" : issues.some((i) => i.level !== "thong_tin") ? "canh_bao" : "dat";
  return { list, issues, bucket, blocking: issues.filter((i) => i.level === "chan"), needsAck: issues.some((i) => i.needsAck) };
}

/**
 * Kiểm từng việc (④ → ⑤). Người kiểm ≠ người thử CHÍNH VIỆC ĐÓ (không tính cả mẫu – K-02).
 * Tự kiểm việc của mình chỉ khi có quyền "Làm trọn quy trình" + tick 3 ô + đã chờ tối thiểu (6.9.4).
 */
export async function checkAssignments(db: Db, ids: string[], reviewerId: string, opts: { ack?: boolean; selfCheck?: { ticks: string[] } | null; now?: Date } = {}) {
  if (!ids.length) throw new LabError("Chọn việc cần kiểm.");
  const list = await db.query.assignment.findMany({ where: inArray(assignment.id, ids), with: { sample: { with: { request: true } }, parameter: true } });
  if (list.length !== new Set(ids).size) throw new LabError("Không tìm thấy việc.");
  for (const a of list) {
    if (a.status !== "da_nhap") throw new LabError(`${a.sample.code} – ${a.parameter.name}: không ở bước “Có kết quả”.`);
    if (a.pause) throw new LabError(`${a.sample.code} – ${a.parameter.name}: việc đang tạm dừng.`);
  }
  const own = list.filter((a) => a.enteredBy === reviewerId);
  let selfCheck: SelfCheck | null = null;
  if (own.length) {
    if (!opts.selfCheck) throw new LabError(`Bạn đã thử “${own[0].parameter.name}” (${own[0].sample.code}) – cần người khác kiểm theo nguyên tắc bốn mắt, hoặc Giám đốc. Nếu bạn được cấp quyền “Làm trọn quy trình” thì dùng “Tự kiểm”.`);
    for (const g of new Set(own.map((a) => a.sample.request.groupNo))) selfCheck = await assertSelfCheck(db, { userId: reviewerId, groupNo: g, enteredAts: own.filter((a) => a.sample.request.groupNo === g).map((a) => a.enteredAt), ticks: opts.selfCheck.ticks, now: opts.now });
  }
  const ack = opts.ack || !!opts.selfCheck?.ticks.includes("canh_bao");
  for (const sid of new Set(list.map((a) => a.sampleId))) {
    const iss = await sampleIssues(db, sid, list.filter((a) => a.sampleId === sid).map((a) => a.id));
    if (iss.needsAck && !ack) throw new LabError("Tick xác nhận đã xem các cảnh báo cần xác nhận (cấu hình dùng có điều kiện K09, phiếu giấy chưa có ảnh K13).");
  }
  const now = opts.now ?? new Date();
  const others = list.filter((a) => a.enteredBy !== reviewerId).map((a) => a.id);
  if (others.length) await db.update(assignment).set({ status: "da_soat_xet", reviewedBy: reviewerId, reviewedAt: now, reviewNote: null, reviewKind: "thuong", selfCheck: null }).where(inArray(assignment.id, others));
  if (own.length) await db.update(assignment).set({ status: "da_soat_xet", reviewedBy: reviewerId, reviewedAt: now, reviewNote: null, reviewKind: "tu_kiem", selfCheck }).where(inArray(assignment.id, own.map((a) => a.id)));
  for (const sid of new Set(list.map((a) => a.sampleId))) await refreshSampleStatus(db, sid);
  return { checked: list.length, self: own.length };
}

/** Chấp nhận soát xét cả mẫu (giữ cho màn hình cũ): kiểm mọi việc ④ của mẫu mà người này không tự thử */
export async function acceptReview(db: Db, sampleId: string, reviewerId: string, ack: boolean) {
  const list = (await db.select().from(assignment).where(eq(assignment.sampleId, sampleId))).filter((a) => a.status === "da_nhap");
  if (!list.length) throw new LabError("Mẫu không có việc nào chờ kiểm.");
  const ids = list.filter((a) => a.enteredBy !== reviewerId).map((a) => a.id);
  if (!ids.length) throw new LabError("Bạn đã nhập số liệu các việc của mẫu này – cần người khác kiểm (nguyên tắc bốn mắt).");
  await checkAssignments(db, ids, reviewerId, { ack });
  return (await db.query.sample.findFirst({ where: eq(sample.id, sampleId) }))?.status;
}

/** K-08 – Bỏ kiểm trước khi phát hành (lý do): ⑤ → ④ */
export async function uncheckAssignments(db: Db, ids: string[], reason: string, userId: string) {
  if (reason.trim().length < 5) throw new LabError("Ghi lý do bỏ kiểm (ít nhất 5 ký tự).");
  const list = await db.select().from(assignment).where(inArray(assignment.id, ids));
  if (!list.length || list.some((a) => a.status !== "da_soat_xet")) throw new LabError("Chỉ bỏ kiểm việc đã kiểm, chưa phát hành.");
  await db.update(assignment).set({ status: "da_nhap", reviewedBy: null, reviewedAt: null, reviewKind: null, selfCheck: null }).where(inArray(assignment.id, ids));
  await db.insert(dataRevision).values(list.map((a) => ({ assignmentId: a.id, kind: "bo_kiem", inputs: a.inputs, results: briefResults(a.result), reason: reason.trim(), userId })));
  for (const s of new Set(list.map((a) => a.sampleId))) await refreshSampleStatus(db, s);
}

/** Trả lại từng việc (K-04): chỉ việc đó về ③, việc khác giữ nguyên */
export async function returnForRework(db: Db, assignmentIds: string[], note: string, byUserId?: string) {
  if (!note.trim()) throw new LabError("Ghi lý do trả lại.");
  const list = await db.select().from(assignment).where(inArray(assignment.id, assignmentIds));
  if (list.some((a) => a.status === "da_phat_hanh")) throw new LabError("Việc đã phát hành – dùng “Phát hành bản thay thế”.");
  if (!list.length || list.some((a) => !["da_nhap", "da_soat_xet"].includes(a.status))) throw new LabError("Chỉ trả lại được việc đã có kết quả/đã kiểm.");
  await db.update(assignment).set({ status: "den_han", reviewNote: note.trim(), reviewedBy: null, reviewedAt: null, reviewKind: null, selfCheck: null }).where(inArray(assignment.id, assignmentIds));
  await db.insert(dataRevision).values(list.map((a) => ({ assignmentId: a.id, kind: "tra_lai", inputs: a.inputs, results: briefResults(a.result), reason: note.trim(), userId: byUserId ?? null })));
  for (const s of new Set(list.map((a) => a.sampleId))) await refreshSampleStatus(db, s);
}

/* ===================== DỮ LIỆU IN PHIẾU ===================== */
export type ReportSnapshot = {
  company: { name: string; lab: string; address: string; phone: string; email: string; logoFile?: string | null };
  no: string; revision: number; replaces?: { no: string; reason: string } | null;
  issuedOn: string;
  request: { no: string; customerName: string; customerAddress: string; customerRef: string | null; deliveryRecord: string | null; purpose: string | null; certNo: string | null; printNote: string | null; contractNo?: string | null; sampledBy?: string | null; retainSample?: boolean };
  sample: { code: string; nameRaw: string; origin: string | null; samplingPlace: string | null; sealNo: string | null; attrs: string; receivedOn: string; condition: string | null };
  testedFrom: string; testedTo: string;
  standards: string[]; equipment: string[]; environment: string;
  rows: { stt: number; name: string; unit: string; result: string; requirement: string; pass: boolean | null; outsourced: boolean; note?: string; notDeclared?: boolean }[];
  details: { title: string; rowLabel: string; columns: string[]; rows: { label: string; values: string[]; rejected: boolean }[]; notes: string[] }[];
  deviations: string[];
  conclusion: string | null;
  /** Quy tắc quyết định (ISO/IEC 17025 mục 7.8.6) – in khi có câu kết luận phù hợp */
  decisionRule?: string | null;
  signers: { testers: string[]; reviewer: string; approver: string; approverTitle: string; signatureFiles?: { tester: string | null; reviewer: string | null; approver: string | null } | null; single?: boolean };
  clauses: string[];
  /** Loại phiếu (Tài liệu 09 mục 6.6) và các dòng in thêm */
  kind?: "du" | "tung_phan" | "bo_sung";
  partialNote?: string | null;
  supplementOf?: { no: string; issuedOn: string } | null;
  notPerformed?: string[];
  verifyUrl: string;
};

const DEFAULT_COMPANY = {
  cong_ty_ten: "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA",
  cong_ty_phong: "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG",
  cong_ty_dia_chi: "", // chưa khai thì phiếu để trống, không in câu nhắc nội bộ ra cho khách
  cong_ty_dien_thoai: "",
  cong_ty_email: "",
  dieu_khoan: [
    "Các kết quả thử nghiệm ghi trong phiếu này chỉ có giá trị đối với mẫu thử.",
    "Không được trích sao một phần phiếu kết quả này nếu không có sự đồng ý bằng văn bản của phòng thí nghiệm.",
    "Tên mẫu, tên khách hàng và nguồn gốc mẫu được ghi theo yêu cầu của khách hàng.",
    "Không nhận khiếu nại về kết quả thử nghiệm khi đã hết thời hạn lưu mẫu theo quy định.",
  ].join("\n"),
};
/** Câu quy tắc quyết định in trên phiếu (theo cách so sánh đã chọn ở phiếu yêu cầu) */
export function decisionRuleText(rule: string) {
  return rule === "gia_tri_day_du"
    ? "Quy tắc quyết định: so sánh giá trị tính toán chưa làm tròn với mức yêu cầu, không tính đến độ không đảm bảo đo (chấp nhận đơn giản – ILAC-G8:09/2019)."
    : "Quy tắc quyết định: so sánh kết quả đã làm tròn theo tiêu chuẩn thử với mức yêu cầu, không tính đến độ không đảm bảo đo (chấp nhận đơn giản – ILAC-G8:09/2019).";
}
/** Tệp ảnh: logo công ty, chữ ký từng người (lưu trong app_meta, tệp nằm trong kho tệp) */
export const LOGO_KEY = "cong_ty_logo";
export const SIGN_PRINT_KEY = "in_chu_ky";
export const signatureKey = (userId: string) => `chu_ky:${userId}`;

export async function companyInfo(db: Db) {
  const rows = await db.select().from(appMeta).where(inArray(appMeta.key, Object.keys(DEFAULT_COMPANY)));
  const get = (k: keyof typeof DEFAULT_COMPANY) => rows.find((r) => r.key === k)?.value ?? DEFAULT_COMPANY[k];
  return { name: get("cong_ty_ten"), lab: get("cong_ty_phong"), address: get("cong_ty_dia_chi"), phone: get("cong_ty_dien_thoai"), email: get("cong_ty_email"), clauses: get("dieu_khoan").split("\n").filter(Boolean) };
}
export const COMPANY_KEYS = DEFAULT_COMPANY;

const dayOf = (d: Date) => new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10);

type SnapOpts = {
  no: string; revision: number; replaces: { no: string; reason: string } | null; approverName: string; approverTitle: string; verifyUrl: string; issuedOn: string; approverId?: string;
  assignmentIds?: string[]; kind?: "du" | "tung_phan" | "bo_sung"; partialNote?: string | null; supplementOf?: { no: string; issuedOn: string } | null; notPerformed?: string[];
  /** Phiếu cuối: các việc của cả mẫu để in kết luận chung */
  overallAssignments?: Asg[] | null;
};
export async function buildSnapshot(db: Db, sampleId: string, o: SnapOpts): Promise<ReportSnapshot> {
  const s = await db.query.sample.findFirst({ where: eq(sample.id, sampleId) });
  if (!s) throw new LabError("Không tìm thấy mẫu.");
  const r = await db.query.request.findFirst({ where: eq(request.id, s.requestId) });
  const c = await db.query.customer.findFirst({ where: eq(customer.id, r!.customerId) });
  const list = (await db.select().from(assignment).where(eq(assignment.sampleId, sampleId)).orderBy(asc(assignment.createdAt))).filter((a) => (o.assignmentIds ? o.assignmentIds.includes(a.id) : a.status === "da_soat_xet" || a.status === "da_phat_hanh" || (a.outsourced && a.result && a.status !== "huy")));
  const params = await db.select().from(testParameter).where(inArray(testParameter.id, list.map((a) => a.parameterId).concat("_")));
  const cfgIds = list.map((a) => a.formConfigId).filter((x): x is string => !!x);
  const cfgs = cfgIds.length ? await db.select().from(configVersion).where(inArray(configVersion.id, cfgIds)) : [];
  const sessIds = list.map((a) => a.sessionId).filter((x): x is string => !!x);
  const sessions = sessIds.length ? await db.select().from(testSession).where(inArray(testSession.id, sessIds)) : [];
  const userIds = [...new Set(list.flatMap((a) => [a.enteredBy, a.reviewedBy]).filter((x): x is string => !!x))];
  const users = userIds.length ? await db.select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, userIds)) : [];
  const setup = await groupSetup(db, r!.groupNo);
  const company = await companyInfo(db);
  const attrs = s.attrs as Record<string, unknown>;
  const attrText = setup.attrs.filter((a) => attrs[a.key] != null && attrs[a.key] !== "").map((a) => `${a.label}: ${a.options?.find((x) => x.value === attrs[a.key])?.label ?? String(attrs[a.key]).replace(".", ",")}${a.unit ? ` ${a.unit}` : ""}`).join("; ");

  const rows: ReportSnapshot["rows"] = [];
  const details: ReportSnapshot["details"] = [];
  const deviations: string[] = [];
  let stt = 0;
  for (const a of list) {
    const p = params.find((x) => x.id === a.parameterId)!;
    const res = a.result as StoredResult | null;
    const spec = cfgs.find((x) => x.id === a.formConfigId)?.content as FormSpec | undefined;
    for (const d of a.deviations as { text: string; print?: boolean }[]) if (d.print !== false) deviations.push(`${p.name}: ${d.text}`);
    if (!res) continue;
    for (const out of res.results) {
      const ch = res.checks.filter((x) => x.result === out.key);
      const req = ch.map((x) => (x.rows ? x.print : x.print)).join("; ");
      const pass = ch.length ? (ch.some((x) => x.pass === false) ? false : ch.every((x) => x.pass === true) ? true : null) : null;
      rows.push({ stt: ++stt, name: res.results.length > 1 ? out.label : p.name, unit: out.unit ?? "", result: out.values ? "Xem phụ lục" : out.published, requirement: req || "–", pass, outsourced: a.outsourced, note: a.attempt > 1 ? `Thử lại lần ${a.attempt}` : undefined, notDeclared: !a.outsourced && !p.selfDeclared });
    }
    if (spec && res.rowLabels.length) {
      const cols = spec.formulas.filter((f) => (f.perRow || f.series) && f.label);
      const perRowRes = spec.results.filter((x) => x.perRow);
      const series = res.results.filter((x) => x.values);
      const columns = [...cols.filter((f) => !perRowRes.some((pr) => pr.expr === f.key)).map((f) => `${f.label}${f.unit ? ` (${f.unit})` : ""}`), ...series.map((x) => `${x.label}${x.unit ? ` (${x.unit})` : ""}`)];
      const env = res.checks.find((x) => x.rows);
      if (env) columns.push("Yêu cầu (%)");
      details.push({
        title: `${p.name} – ${spec.standard}`,
        rowLabel: spec.rows.label,
        columns,
        rows: res.rowLabels.map((l, i) => ({
          label: l,
          rejected: res.rejected.includes(i),
          values: [
            ...cols.filter((f) => !perRowRes.some((pr) => pr.expr === f.key)).map((f) => { const v = res.rows[f.key]?.[i]; return v == null ? "–" : Number(v).toLocaleString("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }),
            ...series.map((x) => x.values![i] ?? "–"),
            ...(env ? [(() => { const er = env.rows!.find((z) => z.label === l); return er ? `${String(er.min).replace(".", ",")} – ${String(er.max).replace(".", ",")}` : "–"; })()] : []),
          ],
        })),
        notes: res.flags.filter((f) => f.code === "LOAI_MAU").map((f) => f.message),
      });
    }
  }
  const sess = sessions.sort((x, y) => x.startedAt.getTime() - y.startedAt.getTime());
  // Ngày thử: theo mẻ thử; việc không có mẻ (thuê ngoài…) → ngày ghi kết quả. Không lấy ngày nhận mẫu thay cho ngày thử.
  const testedDays = list.flatMap((a) => { const x = sess.find((z) => z.id === a.sessionId); return x ? [x.startedAt, x.finishedAt ?? x.startedAt] : a.enteredAt ? [a.enteredAt] : []; }).map(dayOf).sort();
  const eqNames = [...new Set(sess.flatMap((x) => (x.equipment as { code: string; name: string }[]).map((e) => `${e.name} (${e.code})`)))];
  const envs = [...new Set(sess.filter((x) => x.temperature != null).map((x) => `${String(x.temperature).replace(".", ",")} °C${x.humidity != null ? `; ${String(x.humidity).replace(".", ",")} %` : ""}`))];
  const allPass = rows.filter((x) => x.pass !== null);
  let conclusion = r!.printConclusion && allPass.length ? (allPass.every((x) => x.pass) ? "Các chỉ tiêu thử nghiệm phù hợp với mức yêu cầu nêu trên." : "Có chỉ tiêu không phù hợp với mức yêu cầu nêu trên.") : null;
  // R11: phiếu từng phần chỉ kết luận cho chỉ tiêu có trên phiếu; phiếu cuối có thể in kết luận chung cho cả mẫu
  if (conclusion && o.partialNote) conclusion += " (Kết luận cho các chỉ tiêu trên phiếu này; kết luận chung khi đủ chỉ tiêu.)";
  if (r!.printConclusion && o.overallAssignments?.length) {
    const ps = o.overallAssignments.map((a) => (a.result as StoredResult | null)?.pass).filter((x) => x !== null && x !== undefined);
    if (ps.length) conclusion = `${conclusion ? conclusion + " " : ""}Kết luận chung cho mẫu (gồm các phiếu đã phát hành): ${ps.every((x) => x) ? "các chỉ tiêu thử nghiệm phù hợp với mức yêu cầu." : "có chỉ tiêu không phù hợp với mức yêu cầu."}`;
  }
  // Logo + ảnh chữ ký (chỉ in khi Giám đốc bật "In ảnh chữ ký")
  const testerId = list.find((a) => a.enteredBy)?.enteredBy ?? null;
  const reviewerId = list.find((a) => a.reviewedBy)?.reviewedBy ?? null;
  const metaKeys = [LOGO_KEY, SIGN_PRINT_KEY, ...[testerId, reviewerId, o.approverId].filter((x): x is string => !!x).map(signatureKey)];
  const metas = await db.select().from(appMeta).where(inArray(appMeta.key, metaKeys));
  const meta = (k: string) => metas.find((m) => m.key === k)?.value ?? null;
  const printSign = meta(SIGN_PRINT_KEY) === "1";
  const sig = (id: string | null | undefined) => (printSign && id ? meta(signatureKey(id)) : null);
  return {
    company: { name: company.name, lab: company.lab, address: company.address, phone: company.phone, email: company.email, logoFile: meta(LOGO_KEY) },
    no: o.no, revision: o.revision, replaces: o.replaces, issuedOn: o.issuedOn,
    request: { no: r!.no ?? "", customerName: c!.name, customerAddress: c!.address, customerRef: r!.customerRef, deliveryRecord: r!.deliveryRecord, purpose: r!.purpose, certNo: r!.certNo, printNote: r!.printNote, contractNo: r!.contractNo, sampledBy: r!.sampledBy, retainSample: r!.retainSample },
    sample: { code: s.code ?? "", nameRaw: s.nameRaw, origin: s.origin, samplingPlace: s.samplingPlace, sealNo: s.sealNo, attrs: attrText, receivedOn: r!.receivedOn, condition: s.condition },
    testedFrom: testedDays[0] ?? r!.receivedOn, testedTo: testedDays.at(-1) ?? r!.receivedOn,
    standards: [...new Set(list.map((a) => cfgs.find((x) => x.id === a.formConfigId)?.content as FormSpec | undefined).filter(Boolean).map((x) => x!.standard).concat(list.filter((a) => !a.formConfigId).map((a) => params.find((p) => p.id === a.parameterId)?.standards ?? "").filter(Boolean)))],
    equipment: eqNames, environment: envs.join(" / "),
    rows, details, deviations, conclusion, decisionRule: conclusion ? decisionRuleText(r!.decisionRule) : null,
    signers: { testers: [...new Set(list.map((a) => users.find((u) => u.id === a.enteredBy)?.name).filter((x): x is string => !!x))], reviewer: users.find((u) => u.id === list.find((a) => a.reviewedBy)?.reviewedBy)?.name ?? "", approver: o.approverName, approverTitle: o.approverTitle, signatureFiles: printSign ? { tester: sig(testerId), reviewer: sig(reviewerId), approver: sig(o.approverId) } : null, single: !!o.approverId && list.length > 0 && list.every((a) => (a.enteredBy ?? o.approverId) === o.approverId && a.reviewedBy === o.approverId) },
    clauses: company.clauses,
    verifyUrl: o.verifyUrl,
    kind: o.kind, partialNote: o.partialNote ?? null, supplementOf: o.supplementOf ?? null, notPerformed: o.notPerformed ?? [],
  };
}

/* ===================== PHÁT HÀNH: ĐỦ / TỪNG PHẦN / BỔ SUNG / THAY THẾ (Tài liệu 09 mục 6.6 – gỡ T3, T4) ===================== */
export type Renderer = (snap: ReportSnapshot) => Promise<Buffer>;
export type Storer = (sub: string[], ext: string, buf: Buffer) => Promise<{ path: string; sha256: string }>;
export type ReportKind = "du" | "tung_phan" | "bo_sung";
export const REPORT_KIND: Record<ReportKind, string> = { du: "Đủ", tung_phan: "Từng phần", bo_sung: "Bổ sung" };
/** Lý do phát hành từng phần (M8 – Tài liệu 09 mục 11.8) */
export const PARTIAL_REASONS = { khach_yeu_cau: "Khách yêu cầu (cần gấp phần đã xong)", cho_thau_phu: "Chờ thầu phụ", phep_thu_dai: "Phép thử dài (ví dụ nén 28 ngày)", khac: "Khác" } as const;
export function partialReasonText(code: string, note: string) {
  const label = PARTIAL_REASONS[code as keyof typeof PARTIAL_REASONS];
  if (!label) return note.trim();
  if (code === "khac") return note.trim();
  return note.trim() ? `${label} – ${note.trim()}` : label;
}
export type IssueOpts = {
  /** Chỉ phát hành các việc này (mặc định: mọi việc đã kiểm) */
  assignmentIds?: string[];
  /** Lý do phát hành khi còn việc chưa xong (phiếu từng phần / bổ sung chưa đủ) */
  partialReason?: string | null;
  /** Tự kiểm & tự phát hành (người có quyền Làm trọn) – 3 ô đã tick */
  selfIssue?: { ticks: string[] } | null;
  /** Phiếu cuối của mẫu: in kết luận chung cho toàn mẫu */
  overallConclusion?: boolean;
  rng?: () => number;
  now?: Date;
};

/** Kế hoạch phát hành của một mẫu: việc sẵn sàng, việc còn lại, loại phiếu sẽ ra */
export async function issuePlan(db: Db, sampleId: string, only?: string[]) {
  const s = await db.query.sample.findFirst({ where: eq(sample.id, sampleId) });
  if (!s) throw new LabError("Không tìm thấy mẫu.");
  const all = await db.select().from(assignment).where(eq(assignment.sampleId, sampleId));
  const active = all.filter((a) => a.status !== "huy" && a.status !== "thu_lai");
  const reps = await db.select().from(report).where(eq(report.sampleId, sampleId)).orderBy(asc(report.issuedAt));
  const replacing = s.reopenReportId ? reps.find((r) => r.id === s.reopenReportId) ?? null : null;
  if (replacing) {
    const ids = replacing.assignmentIds as string[];
    const set = active.filter((a) => ids.includes(a.id));
    return { s, kind: replacing.kind as ReportKind, ready: set.filter((a) => a.status === "da_soat_xet"), notReady: set.filter((a) => a.status !== "da_soat_xet"), pending: [] as Asg[], replacing, reps, all };
  }
  const ready = active.filter((a) => a.status === "da_soat_xet" && (!only || only.includes(a.id)));
  const pending = active.filter((a) => a.status !== "da_phat_hanh" && !ready.includes(a));
  const kind: ReportKind = reps.length ? "bo_sung" : pending.length ? "tung_phan" : "du";
  return { s, kind, ready, notReady: [] as Asg[], pending, replacing: null, reps, all };
}

/** Phần nội dung phiếu theo loại (từng phần / bổ sung / chỉ tiêu không thực hiện / kết luận chung) – dùng chung cho phát hành và xem trước */
async function snapExtras(db: Db, plan: Awaited<ReturnType<typeof issuePlan>>, partialReason: string, overallConclusion: boolean) {
  const { kind, ready, pending, replacing, reps } = plan;
  const first = reps.find((r) => r.supplementNo === 0 && r.revision === 0) ?? null;
  const pnames = await db.select({ id: testParameter.id, name: testParameter.name }).from(testParameter).where(inArray(testParameter.id, plan.all.map((a) => a.parameterId).concat("_")));
  const pn = (a: Asg) => pnames.find((p) => p.id === a.parameterId)?.name ?? "";
  const isFinal = !pending.length;
  const partialNote = pending.length ? `Phiếu kết quả từng phần. Các chỉ tiêu ${[...new Set(pending.map(pn))].join(", ")} sẽ được báo tại phiếu bổ sung.${partialReason ? ` Lý do: ${partialReason}.` : ""}` : null;
  const firstEff = first ? reps.filter((r) => r.supplementNo === 0 && r.status === "hieu_luc")[0] ?? first : null;
  const supplementOf = kind === "bo_sung" && firstEff ? { no: firstEff.no, issuedOn: dayOf(firstEff.issuedAt) } : null;
  const notPerformed = isFinal && !replacing ? plan.all.filter((a) => a.status === "huy" && a.cancelReason).map((a) => `Chỉ tiêu ${pn(a)} không thực hiện – ${a.cancelReason!.replace(/^Hủy mẫu: /, "")}`) : [];
  const issuedBefore = plan.all.filter((a) => a.status === "da_phat_hanh");
  const overall = isFinal && overallConclusion && issuedBefore.length ? [...issuedBefore, ...ready] : null;
  return { assignmentIds: ready.map((a) => a.id), kind, partialNote, supplementOf, notPerformed, overallAssignments: overall };
}

/** Xem trước PDF (M8, M14): dựng đúng nội dung sẽ in nhưng KHÔNG đánh số, không lưu, không đổi trạng thái */
export async function previewSnapshot(db: Db, sampleId: string, approver: { id: string; name: string; title: string }, o: { partialReason?: string | null; overallConclusion?: boolean } = {}) {
  const plan = await issuePlan(db, sampleId);
  if (!plan.ready.length) throw new LabError("Mẫu chưa có việc nào đã kiểm để xem trước.");
  return buildSnapshot(db, sampleId, {
    no: "XEM TRƯỚC – CHƯA PHÁT HÀNH", revision: 0, replaces: plan.replacing ? { no: plan.replacing.no, reason: plan.s.reopenReason ?? "" } : null, approverName: approver.name, approverTitle: approver.title,
    verifyUrl: "https://xem-truoc.invalid", issuedOn: todayVN(), approverId: approver.id, ...(await snapExtras(db, plan, o.partialReason?.trim() ?? "", !!o.overallConclusion)),
  });
}

/**
 * Duyệt & phát hành: khóa dữ liệu, chụp số liệu in, tạo PDF, mã băm, mã xác thực QR.
 * Bốn mắt cách A: người duyệt ≠ người thử bất kỳ việc nào trên phiếu (được là người kiểm); cách B thêm ≠ người kiểm.
 * Ngoại lệ: người có quyền Làm trọn tự phát hành (tự kiểm bắt buộc) → phiếu vào hậu kiểm.
 */
export async function issueReport(db: Db, sampleId: string, approver: { id: string; name: string; title: string }, deps: { render: Renderer; store: Storer; baseUrl: string }, opts: IssueOpts = {}) {
  const plan = await issuePlan(db, sampleId, opts.assignmentIds);
  const { s, kind, ready, pending, replacing, reps } = plan;
  if (s.status === "nhap" || s.status === "huy") throw new LabError("Mẫu chưa nhận hoặc đã hủy.");
  if (replacing && plan.notReady.length) throw new LabError("Bản thay thế: còn việc của phiếu cũ chưa kiểm lại.");
  if (!ready.length) throw new LabError("Mẫu chưa có việc nào đã kiểm để phát hành.");
  const req = await db.query.request.findFirst({ where: eq(request.id, s.requestId) });
  const partialReason = opts.partialReason?.trim() ?? "";
  if (pending.length && partialReason.length < 5) throw new LabError(`Còn ${pending.length} việc chưa xong – phát hành từng phần phải ghi lý do (ví dụ khách cần gấp, thầu phụ trễ).`);
  // Chốt kỹ thuật áp cho mọi người (kể cả người làm trọn): cờ chặn, cấu hình 🔴/chưa duyệt, sự không phù hợp đang giữ
  const { blocking } = await sampleIssues(db, sampleId, ready.map((a) => a.id));
  if (blocking.length) throw new LabError(blocking[0].text);
  const nc = plan.all.find((a) => (a.pause as PauseInfo | null)?.code === "khong_phu_hop");
  if (nc) throw new LabError("Mẫu đang có việc tạm dừng vì sự không phù hợp (ISO 7.10) – giữ phiếu đến khi Giám đốc quyết định.");
  // Bốn mắt
  const settings = await labSettings(db);
  const testedOwn = ready.some((a) => a.enteredBy === approver.id);
  const reviewedOwn = settings.reviewMode === "B" && ready.some((a) => a.reviewedBy === approver.id);
  let selfCheck: SelfCheck | null = null;
  if (testedOwn || reviewedOwn) {
    if (!opts.selfIssue) throw new LabError(testedOwn ? "Người duyệt phải khác người thử các việc trên phiếu (nguyên tắc bốn mắt) – cần người khác duyệt, hoặc dùng “Tự kiểm và phát hành” nếu được cấp quyền Làm trọn quy trình." : "Đang dùng cách kiểm B: người duyệt phải khác người kiểm (nguyên tắc bốn mắt).");
    selfCheck = await assertSelfCheck(db, { userId: approver.id, groupNo: req!.groupNo, enteredAts: ready.filter((a) => a.enteredBy === approver.id).map((a) => a.enteredAt), ticks: opts.selfIssue.ticks, now: opts.now });
  }
  // Đánh số
  const today = todayVN();
  const year = Number(today.slice(0, 4));
  const first = reps.find((r) => r.supplementNo === 0 && r.revision === 0) ?? null;
  let no: string, revision = 0, supplementNo = 0;
  if (replacing) {
    revision = Math.max(...reps.filter((r) => r.supplementNo === replacing.supplementNo).map((r) => r.revision)) + 1;
    supplementNo = replacing.supplementNo;
    no = `${replacing.no.replace(/-R\d+$/, "")}-R${revision}`;
  } else if (kind === "bo_sung") {
    supplementNo = Math.max(0, ...reps.map((r) => r.supplementNo)) + 1;
    no = `${first!.no.replace(/-R\d+$/, "")}-B${supplementNo}`;
  } else no = formatNumber("phieu_kq", await nextNumber(db, "phieu_kq", year), year);
  const token = randomBytes(18).toString("base64url");
  const verifyUrl = `${deps.baseUrl.replace(/\/$/, "")}/xac-thuc/${token}`;
  const snapshot = await buildSnapshot(db, sampleId, {
    no, revision, replaces: replacing ? { no: replacing.no, reason: s.reopenReason ?? "" } : null, approverName: approver.name, approverTitle: approver.title, verifyUrl, issuedOn: today, approverId: approver.id,
    ...(await snapExtras(db, plan, partialReason, !!opts.overallConclusion)),
  });
  const pdf = await deps.render(snapshot);
  const stored = await deps.store(["phieu-ket-qua", no], ".pdf", pdf);
  // Hậu kiểm khi tự phát hành
  let post: PostReviewPlan | null = null;
  if (selfCheck) {
    const revised = new Set((await db.select({ id: dataRevision.assignmentId }).from(dataRevision).where(and(inArray(dataRevision.assignmentId, ready.map((a) => a.id)), eq(dataRevision.kind, "sua")))).map((x) => x.id));
    const iss = await sampleIssues(db, sampleId, ready.map((a) => a.id));
    post = await planPostReview(db, { approverId: approver.id, asgs: ready, hasK09: iss.issues.some((i) => i.code === "K09"), revisedIds: revised, retestOnSample: plan.all.some((a) => a.status === "thu_lai" && ready.some((r) => r.parameterId === a.parameterId)), rng: opts.rng, now: opts.now });
  }
  const [rp] = await db.insert(report).values({
    no, sampleId, kind, revision, supplementNo, rootId: replacing ? replacing.rootId ?? replacing.id : first?.id ?? null, assignmentIds: ready.map((a) => a.id), partialReason: partialReason || null,
    replacesId: replacing?.id ?? null, replaceReason: replacing ? s.reopenReason : null, approvedBy: approver.id, approverTitle: approver.title, snapshot, pdfPath: stored.path, sha256: stored.sha256, verifyToken: token,
    selfIssued: !!selfCheck, selfCheck, postReview: post?.selected ? "cho" : null, postReviewMandatory: !!post?.mandatory, postReviewReasons: post?.reasons ?? [], postReviewDue: post?.selected ? await postReviewDue(db, today) : null,
  }).returning({ id: report.id });
  if (!replacing && !first) await db.update(report).set({ rootId: rp.id }).where(eq(report.id, rp.id));
  if (replacing) await db.update(report).set({ status: "bi_thay_the", replacedById: rp.id }).where(eq(report.id, replacing.id));
  await db.update(assignment).set({ status: "da_phat_hanh", reportId: rp.id }).where(inArray(assignment.id, ready.map((a) => a.id)));
  const cust = req ? await db.query.customer.findFirst({ where: eq(customer.id, req.customerId) }) : null;
  await db.update(sample).set({ reopenReason: null, reopenReportId: null, retainUntil: addDays(today, cust?.sampleRetentionDays ?? 30) }).where(eq(sample.id, sampleId));
  await refreshSampleStatus(db, sampleId);
  return { id: rp.id, no, kind, sha256: stored.sha256, token, selfIssued: !!selfCheck, postReview: post };
}

/**
 * R04 – Phát hành nhiều phiếu: tạo PDF lần lượt, có tiến độ; một phiếu lỗi KHÔNG làm hỏng phiếu khác.
 * Dùng trong tác vụ chạy nền (after) khi duyệt nhiều.
 */
export async function issueMany(db: Db, items: { sampleId: string; opts?: IssueOpts }[], approver: { id: string; name: string; title: string }, deps: { render: Renderer; store: Storer; baseUrl: string }, onProgress?: (p: { done: number; total: number; ok: string[]; errors: string[] }) => Promise<void> | void) {
  const ok: string[] = [];
  const issued: { sampleId: string; id: string; no: string; sha256: string }[] = [];
  const errors: string[] = [];
  let done = 0;
  for (const it of items) {
    try {
      const r = await issueReport(db, it.sampleId, approver, deps, it.opts);
      ok.push(r.no);
      issued.push({ sampleId: it.sampleId, id: r.id, no: r.no, sha256: r.sha256 });
    } catch (e) {
      errors.push(e instanceof LabError ? e.message : `Lỗi tạo phiếu: ${(e as Error).message}`);
    }
    done++;
    await onProgress?.({ done, total: items.length, ok, errors });
  }
  return { ok, errors, issued };
}

/** Chức danh ký: có quyền Duyệt trực tiếp → "GIÁM ĐỐC"; chỉ có qua ủy quyền → "KT. GIÁM ĐỐC" */
export function approverTitle(directHasApprove: boolean) {
  return directHasApprove ? "GIÁM ĐỐC" : "KT. GIÁM ĐỐC";
}

/**
 * Mở lại để phát hành bản thay thế ĐÚNG phiếu chứa việc cần sửa (R05). Lý do bắt buộc; phiếu cũ còn hiệu lực đến khi bản mới được duyệt.
 * reportId bỏ trống → phiếu hiệu lực mới nhất của mẫu.
 */
export async function reopenForReplacement(db: Db, sampleId: string, reason: string, redoAssignmentIds: string[], reportId?: string | null) {
  if (!reason.trim()) throw new LabError("Ghi lý do phát hành bản thay thế.");
  const s = await db.query.sample.findFirst({ where: eq(sample.id, sampleId) });
  if (!s) throw new LabError("Không tìm thấy mẫu.");
  if (s.reopenReportId) throw new LabError("Mẫu đang mở lại cho một bản thay thế khác.");
  const effs = (await db.select().from(report).where(and(eq(report.sampleId, sampleId), eq(report.status, "hieu_luc"))).orderBy(desc(report.issuedAt)));
  const rp = reportId ? effs.find((r) => r.id === reportId) : effs[0];
  if (!rp) throw new LabError("Mẫu chưa có phiếu kết quả còn hiệu lực.");
  const ids = (rp.assignmentIds as string[]);
  const redo = redoAssignmentIds.filter((x) => ids.includes(x));
  if (redo.length) await db.update(assignment).set({ status: "den_han", reviewedBy: null, reviewedAt: null, reviewKind: null, selfCheck: null, reviewNote: `Bản thay thế: ${reason.trim()}` }).where(inArray(assignment.id, redo));
  const rest = ids.filter((x) => !redo.includes(x));
  if (rest.length) await db.update(assignment).set({ status: "da_nhap", reviewedBy: null, reviewedAt: null, reviewKind: null, selfCheck: null }).where(and(inArray(assignment.id, rest), eq(assignment.status, "da_phat_hanh")));
  await db.update(sample).set({ reopenReason: reason.trim(), reopenReportId: rp.id }).where(eq(sample.id, sampleId));
  return refreshSampleStatus(db, sampleId);
}

/** Chuỗi phiếu của một mẫu (QR): từng phần ↔ bổ sung ↔ thay thế, phiếu nào đang hiệu lực */
export async function reportChain(db: Db, reportId: string) {
  const rp = await db.query.report.findFirst({ where: eq(report.id, reportId) });
  if (!rp) return [];
  const list = await db.select({ id: report.id, no: report.no, kind: report.kind, status: report.status, issuedAt: report.issuedAt, supplementNo: report.supplementNo, revision: report.revision }).from(report).where(eq(report.sampleId, rp.sampleId)).orderBy(asc(report.issuedAt));
  return list.map((r) => ({ ...r, kindLabel: r.revision ? "Bản thay thế" : REPORT_KIND[r.kind as ReportKind] ?? r.kind, current: r.id === reportId }));
}

/**
 * Trả kết quả (R07, R08): mỗi phiếu ghi nhận trả riêng. Chưa thu đủ tiền → CẢNH BÁO, không chặn: phải ghi lý do "Vẫn trả".
 */
export async function markReportSent(db: Db, reportId: string, via: string, userId: string, reasonIfDebt?: string | null, recipient?: string | null) {
  const r = await markReportsSent(db, [reportId], { via, userId, reasonIfDebt, recipient });
  const x = r.sent[0];
  return { no: x.no, sampleId: x.sampleId, debt: r.debt, reason: r.reason };
}

export const SEND_VIA: Record<string, string> = { email: "Email", tai_ve: "Khách tải về", ban_in: "Bản in", zalo: "Zalo" };
/**
 * M10 – Trả kết quả (R07, S22): chọn nhiều phiếu chưa trả của cùng phiếu yêu cầu, cách trả, người nhận.
 * Còn nợ → bắt ghi lý do (cảnh báo, không chặn). Kiểm hết trước rồi mới ghi (không trả dở dang).
 */
export async function markReportsSent(db: Db, reportIds: string[], o: { via: string; userId: string; reasonIfDebt?: string | null; recipient?: string | null }) {
  const ids = [...new Set(reportIds)];
  if (!ids.length) throw new LabError("Chọn phiếu kết quả cần trả.");
  const reps = await db.select({ r: report, requestId: sample.requestId }).from(report).innerJoin(sample, eq(sample.id, report.sampleId)).where(inArray(report.id, ids));
  if (reps.length !== ids.length) throw new LabError("Có phiếu không tồn tại.");
  const bad = reps.find((x) => x.r.status !== "hieu_luc");
  if (bad) throw new LabError(`${bad.r.no} đã bị thay thế – trả bản thay thế.`);
  const sent = reps.find((x) => x.r.sentAt);
  if (sent) throw new LabError(`${sent.r.no} đã trả rồi.`);
  const reqIds = [...new Set(reps.map((x) => x.requestId))];
  const { requestMoney } = await import("./money-core");
  const money = await requestMoney(db, reqIds);
  const debt = reqIds.reduce((t, id) => t + Math.max(0, money.get(id)?.due ?? 0), 0);
  // Tài liệu 12 mục 2.3: còn nợ vẫn trả được (linh hoạt) – phần mềm nhắc số nợ, lý do không bắt buộc, nhật ký ghi lại số nợ lúc trả
  const reason = o.reasonIfDebt?.trim() || (debt ? "Trả khi còn nợ – không ghi lý do" : "");
  const via = o.via in SEND_VIA ? o.via : "email";
  const now = new Date();
  await db.update(report).set({ sentAt: now, sentVia: via, sentBy: o.userId, sentTo: o.recipient?.trim() || null }).where(inArray(report.id, ids));
  for (const sid of new Set(reps.map((x) => x.r.sampleId))) await refreshSampleStatus(db, sid);
  // Nhật ký theo TỪNG phiếu yêu cầu: trả gộp nhiều phiếu thì phiếu đã thu đủ không bị ghi "còn nợ" (lỗi tìm thấy khi chạy thử Đợt 4)
  const dueOf = (rid: string) => Math.max(0, money.get(rid)?.due ?? 0);
  const reasonOf = (rid: string) => (dueOf(rid) ? o.reasonIfDebt?.trim() || "Trả khi còn nợ – không ghi lý do" : null);
  return { sent: reps.map((x) => ({ id: x.r.id, no: x.r.no, sampleId: x.r.sampleId, debt: dueOf(x.requestId), reason: reasonOf(x.requestId) })), debt, reason: debt ? reason : null, via };
}

/** Khóa lưu tiến độ tạo PDF chạy nền của một người duyệt */
export const PROGRESS_KEY = (userId: string) => `tien_do_phat_hanh:${userId}`;
