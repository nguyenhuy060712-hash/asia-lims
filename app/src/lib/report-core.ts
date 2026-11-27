import { randomBytes } from "node:crypto";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db/create";
import { appMeta, assignment, configVersion, dataRevision, customer, request, report, sample, testParameter, testSession, user, verificationItem } from "@/db/schema";
import type { FormSpec, RequirementSet } from "@/engine/types";
import { addDays, todayVN } from "./catalog-core";
import { usageOf } from "./config-core";
import { LabError, briefResults, formatNumber, groupSetup, nextNumber, refreshSampleStatus, type StoredResult } from "./lab-core";

type Asg = typeof assignment.$inferSelect;
export type ReviewIssue = { level: "chan" | "canh_bao" | "thong_tin"; code: string; text: string; needsAck?: boolean };

/* ===================== SOÁT XÉT THEO NGOẠI LỆ (S09) ===================== */
/** Các vấn đề của một mẫu đang chờ soát xét/duyệt: cờ khi nhập, sai lệch PP, cấu hình chưa xác minh (K09/rule 6), K12 */
export async function sampleIssues(db: Db, sampleId: string) {
  const list = (await db.select().from(assignment).where(eq(assignment.sampleId, sampleId))).filter((a) => a.status !== "huy" && a.status !== "thu_lai");
  const register = await db.select().from(verificationItem);
  const cfgIds = [...new Set(list.flatMap((a) => [a.formConfigId, a.requirementConfigId]).filter((x): x is string => !!x))];
  const cfgs = cfgIds.length ? await db.select().from(configVersion).where(inArray(configVersion.id, cfgIds)) : [];
  const params = await db.select({ id: testParameter.id, name: testParameter.name }).from(testParameter).where(inArray(testParameter.id, list.map((a) => a.parameterId).concat("_")));
  const pname = (a: Asg) => params.find((p) => p.id === a.parameterId)?.name ?? "";
  const issues: ReviewIssue[] = [];
  let fail = false;
  for (const a of list) {
    const r = a.result as StoredResult | null;
    if (!r && !a.outsourced) issues.push({ level: "chan", code: "THIEU", text: `${pname(a)}: chưa có kết quả` });
    for (const f of r?.flags ?? []) if (f.level !== "chan") issues.push({ level: f.level, code: f.code, text: `${pname(a)}: ${f.message}` });
    if (r?.pass === false) fail = true;
    for (const d of a.deviations as { text: string }[]) issues.push({ level: "canh_bao", code: "K08", text: `${pname(a)}: sai lệch phương pháp – ${d.text}` });
    // K12: nhiều viên trùng hệt giá trị đo
    for (const [k, v] of Object.entries((a.inputs ?? {}) as Record<string, unknown>)) {
      if (!Array.isArray(v) || v.length < 4) continue;
      const counts = new Map<string, number>();
      for (const x of v) if (x != null) counts.set(String(x), (counts.get(String(x)) ?? 0) + 1);
      if ([...counts.values()].some((c) => c >= Math.max(3, Math.ceil(v.length * 0.6))) && !/^(a|b|h|L|D)\d?$/.test(k)) issues.push({ level: "canh_bao", code: "K12", text: `${pname(a)}: nhiều giá trị "${k}" trùng nhau – kiểm tra lại số liệu` });
    }
    // Cấu hình chưa xác minh: 🔴 chặn phát hành; 🟡 phải tick xác nhận (K09)
    const codes = cfgs.filter((c) => c.id === a.formConfigId || c.id === a.requirementConfigId).flatMap((c) => (c.content as FormSpec | RequirementSet).verification ?? []);
    if (a.formConfigId) {
      const u = usageOf([...new Set(codes)], register);
      if (u.usage === "chay_thu") issues.push({ level: "chan", code: "CAU_HINH", text: `${pname(a)}: cấu hình dựa vào căn cứ chưa xác minh (${u.blocking.join(", ")}) – chưa được phát hành phiếu` });
      else if (u.usage === "co_dieu_kien") issues.push({ level: "canh_bao", code: "K09", text: `${pname(a)}: cấu hình dùng có điều kiện (${u.blocking.join(", ")})`, needsAck: true });
      const cf = cfgs.find((c) => c.id === a.formConfigId);
      if (cf && cf.status !== "phat_hanh" && cf.status !== "ngung") issues.push({ level: "chan", code: "CAU_HINH", text: `${pname(a)}: biểu mẫu tính chưa được Giám đốc duyệt` });
    }
  }
  // K13: nhập từ phiếu giấy mà chưa đính ảnh phiếu → phải xác nhận đã xem bản giấy
  const sessIds = [...new Set(list.map((a) => a.sessionId).filter((x): x is string => !!x))];
  if (sessIds.length) {
    const ss = await db.select({ id: testSession.id, code: testSession.code, mode: testSession.mode, paperPhoto: testSession.paperPhoto }).from(testSession).where(inArray(testSession.id, sessIds));
    for (const x of ss) if (x.mode === "giay" && !x.paperPhoto) issues.push({ level: "canh_bao", code: "K13", text: `Phiên ${x.code} nhập từ phiếu giấy nhưng chưa đính ảnh phiếu`, needsAck: true });
  }
  const bucket: "dat" | "canh_bao" | "khong_dat" = fail ? "khong_dat" : issues.some((i) => i.level !== "thong_tin") ? "canh_bao" : "dat";
  return { list, issues, bucket, blocking: issues.filter((i) => i.level === "chan"), needsAck: issues.some((i) => i.needsAck) };
}

/** Chấp nhận soát xét: nguyên tắc bốn mắt – người soát xét không phải người nhập số liệu */
export async function acceptReview(db: Db, sampleId: string, reviewerId: string, ack: boolean) {
  const s = await db.query.sample.findFirst({ where: eq(sample.id, sampleId) });
  if (!s || s.status !== "cho_soat_xet") throw new LabError("Mẫu không ở trạng thái chờ soát xét.");
  const { list, blocking, needsAck } = await sampleIssues(db, sampleId);
  const own = list.filter((a) => a.enteredBy === reviewerId);
  if (own.length) throw new LabError("Bạn đã nhập số liệu mẫu này – cần người khác soát xét (nguyên tắc bốn mắt).");
  const notDone = blocking.filter((b) => b.code === "THIEU");
  if (notDone.length) throw new LabError(notDone[0].text);
  if (needsAck && !ack) throw new LabError("Tick xác nhận đã xem các cấu hình dùng có điều kiện (K09).");
  const ids = list.filter((a) => a.status === "da_nhap").map((a) => a.id);
  if (ids.length) await db.update(assignment).set({ status: "da_soat_xet", reviewedBy: reviewerId, reviewedAt: new Date(), reviewNote: null }).where(inArray(assignment.id, ids));
  return refreshSampleStatus(db, sampleId);
}

/** Trả lại thử nghiệm viên nhập/thử lại (có lý do) */
export async function returnForRework(db: Db, assignmentIds: string[], note: string, byUserId?: string) {
  if (!note.trim()) throw new LabError("Ghi lý do trả lại.");
  const list = await db.select().from(assignment).where(inArray(assignment.id, assignmentIds));
  const bad = list.filter((a) => !["da_nhap", "da_soat_xet"].includes(a.status));
  if (bad.length) throw new LabError("Chỉ trả lại được chỉ tiêu đã nhập/đã soát xét.");
  const samples = [...new Set(list.map((a) => a.sampleId))];
  const ss = await db.select().from(sample).where(inArray(sample.id, samples));
  if (ss.some((s) => s.status === "da_phat_hanh" || s.status === "da_tra")) throw new LabError("Mẫu đã phát hành – dùng “Phát hành bản thay thế”.");
  await db.update(assignment).set({ status: "den_han", reviewNote: note.trim(), reviewedBy: null, reviewedAt: null }).where(inArray(assignment.id, assignmentIds));
  if (list.length) await db.insert(dataRevision).values(list.map((a) => ({ assignmentId: a.id, kind: "tra_lai", inputs: a.inputs, results: briefResults(a.result), reason: note.trim(), userId: byUserId ?? null })));
  // Mẫu đang chờ duyệt → quay về đang thực hiện
  await db.update(sample).set({ status: "dang_thuc_hien" }).where(inArray(sample.id, samples));
  for (const s of samples) await refreshSampleStatus(db, s);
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
  signers: { testers: string[]; reviewer: string; approver: string; approverTitle: string; signatureFiles?: { tester: string | null; reviewer: string | null; approver: string | null } | null };
  clauses: string[];
  verifyUrl: string;
};

const DEFAULT_COMPANY = {
  cong_ty_ten: "CÔNG TY CỔ PHẦN XÂY DỰNG VÀ KIỂM ĐỊNH CHẤT LƯỢNG CÔNG TRÌNH ASIA",
  cong_ty_phong: "PHÒNG THÍ NGHIỆM VẬT LIỆU XÂY DỰNG",
  cong_ty_dia_chi: "(Cập nhật địa chỉ trong Quản trị › Thông tin công ty)",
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

export async function buildSnapshot(db: Db, sampleId: string, o: { no: string; revision: number; replaces: { no: string; reason: string } | null; approverName: string; approverTitle: string; verifyUrl: string; issuedOn: string; approverId?: string }): Promise<ReportSnapshot> {
  const s = await db.query.sample.findFirst({ where: eq(sample.id, sampleId) });
  if (!s) throw new LabError("Không tìm thấy mẫu.");
  const r = await db.query.request.findFirst({ where: eq(request.id, s.requestId) });
  const c = await db.query.customer.findFirst({ where: eq(customer.id, r!.customerId) });
  const list = (await db.select().from(assignment).where(eq(assignment.sampleId, sampleId)).orderBy(asc(assignment.createdAt))).filter((a) => a.status === "da_soat_xet" || (a.outsourced && a.result));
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
  const eqNames = [...new Set(sess.flatMap((x) => (x.equipment as { code: string; name: string }[]).map((e) => `${e.name} (${e.code})`)))];
  const envs = [...new Set(sess.filter((x) => x.temperature != null).map((x) => `${String(x.temperature).replace(".", ",")} °C${x.humidity != null ? `; ${String(x.humidity).replace(".", ",")} %` : ""}`))];
  const allPass = rows.filter((x) => x.pass !== null);
  const conclusion = r!.printConclusion && allPass.length ? (allPass.every((x) => x.pass) ? "Các chỉ tiêu thử nghiệm phù hợp với mức yêu cầu nêu trên." : "Có chỉ tiêu không phù hợp với mức yêu cầu nêu trên.") : null;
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
    testedFrom: sess[0] ? dayOf(sess[0].startedAt) : r!.receivedOn, testedTo: sess.length ? dayOf(sess.at(-1)!.finishedAt ?? sess.at(-1)!.startedAt) : r!.receivedOn,
    standards: [...new Set(list.map((a) => cfgs.find((x) => x.id === a.formConfigId)?.content as FormSpec | undefined).filter(Boolean).map((x) => x!.standard).concat(list.filter((a) => !a.formConfigId).map((a) => params.find((p) => p.id === a.parameterId)?.standards ?? "").filter(Boolean)))],
    equipment: eqNames, environment: envs.join(" / "),
    rows, details, deviations, conclusion, decisionRule: conclusion ? decisionRuleText(r!.decisionRule) : null,
    signers: { testers: [...new Set(list.map((a) => users.find((u) => u.id === a.enteredBy)?.name).filter((x): x is string => !!x))], reviewer: users.find((u) => u.id === list.find((a) => a.reviewedBy)?.reviewedBy)?.name ?? "", approver: o.approverName, approverTitle: o.approverTitle, signatureFiles: printSign ? { tester: sig(testerId), reviewer: sig(reviewerId), approver: sig(o.approverId) } : null },
    clauses: company.clauses,
    verifyUrl: o.verifyUrl,
  };
}

/* ===================== DUYỆT & PHÁT HÀNH (S10) ===================== */
export type Renderer = (snap: ReportSnapshot) => Promise<Buffer>;
export type Storer = (sub: string[], ext: string, buf: Buffer) => Promise<{ path: string; sha256: string }>;

/** Duyệt & phát hành một mẫu: khóa dữ liệu, chụp số liệu in, tạo PDF, mã băm, mã xác thực QR */
export async function issueReport(db: Db, sampleId: string, approver: { id: string; name: string; title: string }, deps: { render: Renderer; store: Storer; baseUrl: string }) {
  const s = await db.query.sample.findFirst({ where: eq(sample.id, sampleId) });
  if (!s || s.status !== "cho_duyet") throw new LabError("Mẫu không ở trạng thái chờ duyệt.");
  const { list, blocking } = await sampleIssues(db, sampleId);
  if (blocking.length) throw new LabError(blocking[0].text);
  if (list.some((a) => a.enteredBy === approver.id || a.reviewedBy === approver.id)) throw new LabError("Người duyệt phải khác người nhập số liệu và người soát xét (nguyên tắc bốn mắt).");
  const prev = (await db.select().from(report).where(and(eq(report.sampleId, sampleId), eq(report.status, "hieu_luc"))).orderBy(desc(report.revision)))[0];
  const today = todayVN();
  const year = Number(today.slice(0, 4));
  const base = prev ? prev.no.replace(/-R\d+$/, "") : formatNumber("phieu_kq", await nextNumber(db, "phieu_kq", year), year);
  const revision = prev ? prev.revision + 1 : 0;
  const no = revision ? `${base}-R${revision}` : base;
  const token = randomBytes(18).toString("base64url");
  const verifyUrl = `${deps.baseUrl.replace(/\/$/, "")}/xac-thuc/${token}`;
  const snapshot = await buildSnapshot(db, sampleId, { no, revision, replaces: prev ? { no: prev.no, reason: s.reopenReason ?? "" } : null, approverName: approver.name, approverTitle: approver.title, verifyUrl, issuedOn: today, approverId: approver.id });
  const pdf = await deps.render(snapshot);
  const stored = await deps.store(["phieu-ket-qua", no], ".pdf", pdf);
  const [rp] = await db.insert(report).values({ no, sampleId, revision, replacesId: prev?.id ?? null, replaceReason: prev ? s.reopenReason : null, approvedBy: approver.id, approverTitle: approver.title, snapshot, pdfPath: stored.path, sha256: stored.sha256, verifyToken: token }).returning({ id: report.id });
  if (prev) await db.update(report).set({ status: "bi_thay_the", replacedById: rp.id }).where(eq(report.id, prev.id));
  const req = await db.query.request.findFirst({ where: eq(request.id, s.requestId) });
  const cust = req ? await db.query.customer.findFirst({ where: eq(customer.id, req.customerId) }) : null;
  await db.update(sample).set({ status: "da_phat_hanh", reopenReason: null, retainUntil: addDays(today, cust?.sampleRetentionDays ?? 30) }).where(eq(sample.id, sampleId));
  return { id: rp.id, no, sha256: stored.sha256, token };
}

/** Chức danh ký: có quyền Duyệt trực tiếp → "GIÁM ĐỐC"; chỉ có qua ủy quyền → "KT. GIÁM ĐỐC" */
export function approverTitle(directHasApprove: boolean) {
  return directHasApprove ? "GIÁM ĐỐC" : "KT. GIÁM ĐỐC";
}

/** Mở lại mẫu đã phát hành để phát hành bản thay thế (lý do bắt buộc; phiếu cũ còn hiệu lực đến khi bản mới được duyệt) */
export async function reopenForReplacement(db: Db, sampleId: string, reason: string, redoAssignmentIds: string[]) {
  if (!reason.trim()) throw new LabError("Ghi lý do phát hành bản thay thế.");
  const s = await db.query.sample.findFirst({ where: eq(sample.id, sampleId) });
  if (!s || !["da_phat_hanh", "da_tra"].includes(s.status)) throw new LabError("Mẫu chưa phát hành.");
  if (redoAssignmentIds.length) await db.update(assignment).set({ status: "den_han", reviewedBy: null, reviewedAt: null, reviewNote: `Bản thay thế: ${reason.trim()}` }).where(and(eq(assignment.sampleId, sampleId), inArray(assignment.id, redoAssignmentIds)));
  else await db.update(assignment).set({ status: "da_nhap", reviewedBy: null, reviewedAt: null }).where(and(eq(assignment.sampleId, sampleId), eq(assignment.status, "da_soat_xet")));
  await db.update(sample).set({ status: "dang_thuc_hien", reopenReason: reason.trim() }).where(eq(sample.id, sampleId));
  return refreshSampleStatus(db, sampleId);
}

