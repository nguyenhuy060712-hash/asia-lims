import { Dec, FormulaError, evalExpr, roundStep, symbolsOf, type Scope, type Value } from "./expr";
import type { FormSpec, LookupTable, RequirementRule, RequirementSet } from "./types";

type DecT = InstanceType<typeof Dec>;
export type Flag = { level: "chan" | "canh_bao" | "thong_tin"; code: string; message: string; row?: number };
export type ResultOut = { key: string; label: string; unit?: string; full: string; published: string; step: number };
export type CheckOut = { key: string; label: string; result: string; print: string; pass: boolean | null; reason?: string };
export type RunOut = {
  complete: boolean;
  retest: boolean;
  rows: Record<string, (string | null)[]>;
  rejected: number[];
  deviations: (number | null)[];
  results: ResultOut[];
  checks: CheckOut[];
  pass: boolean | null;
  flags: Flag[];
  errors: string[];
};

export type RunInput = {
  sample: Record<string, number | string | null | undefined>;
  inputs: Record<string, number | string | (number | null | undefined)[] | null | undefined>;
};

const decimals = (step: number) => {
  const s = String(step);
  return s.includes(".") ? s.split(".")[1].length : 0;
};
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Định dạng số kiểu Việt Nam theo số chữ số thập phân */
export function vn(v: DecT | number, dp: number): string {
  const d = v instanceof Dec ? v : new Dec(v);
  const [i, f] = d.toFixed(dp).split(".");
  const neg = i.startsWith("-");
  const ii = (neg ? i.slice(1) : i).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (neg ? "-" : "") + ii + (f ? "," + f : "");
}

/**
 * CHẠY MỘT BIỂU MẪU TÍNH (Tài liệu 03 mục 4.2):
 * số đo gốc → công thức từng viên → loại mẫu lệch theo tiêu chuẩn → kết quả → làm tròn → so mức yêu cầu.
 */
export function runForm(
  spec: FormSpec,
  input: RunInput,
  opts: { tables?: Record<string, LookupTable>; requirements?: RequirementSet | null; decisionRule?: "gia_tri_cong_bo" | "gia_tri_day_du" } = {},
): RunOut {
  const tables = opts.tables ?? {};
  const n = spec.rows.count;
  const flags: Flag[] = [];
  const errors: string[] = [];
  const scope: Scope = Object.create(null);
  const rows: Record<string, (DecT | null)[]> = {};

  for (const [k, v] of Object.entries(spec.constants ?? {})) scope[k] = new Dec(v);
  for (const p of spec.sampleParams ?? []) {
    const v = input.sample[p.key];
    scope[p.key] = v == null || v === "" ? null : isNum(v) ? new Dec(v) : String(v);
  }

  // 1. Số đo gốc + kiểm tra dải hợp lý (cờ K01 – chặn)
  let complete = true;
  for (const f of spec.inputs) {
    const raw = input.inputs[f.key];
    if (f.perRow) {
      const arr = Array.from({ length: n }, (_, i) => (Array.isArray(raw) ? raw[i] : undefined));
      rows[f.key] = arr.map((v, i) => {
        if (!isNum(v)) {
          if (f.required !== false) complete = false;
          return null;
        }
        if (f.range && (v < f.range[0] || v > f.range[1]))
          flags.push({ level: "chan", code: "K01", row: i, message: `${spec.rows.label} ${i + 1}: ${f.label} = ${vn(v, 2)} ${f.unit ?? ""} nằm ngoài dải hợp lý ${f.range[0]}–${f.range[1]} (kiểm tra gõ nhầm/đơn vị)` });
        return new Dec(v);
      });
    } else {
      if (isNum(raw)) {
        if (f.range && (raw < f.range[0] || raw > f.range[1])) flags.push({ level: "chan", code: "K01", message: `${f.label} = ${raw} ngoài dải hợp lý ${f.range[0]}–${f.range[1]}` });
        scope[f.key] = new Dec(raw);
      } else if (typeof raw === "string" && raw !== "") scope[f.key] = raw;
      else {
        scope[f.key] = null;
        if (f.required !== false) complete = false;
      }
    }
  }

  // 2. Công thức theo từng viên
  const perRowKeys = new Set(spec.inputs.filter((f) => f.perRow).map((f) => f.key));
  for (const f of spec.formulas.filter((x) => x.perRow)) {
    rows[f.key] = Array.from({ length: n }, (_, i) => {
      const s: Scope = Object.create(scope);
      for (const k of perRowKeys) s[k] = rows[k][i];
      try {
        const v = evalExpr(f.expr, { scope: s, tables });
        return v instanceof Dec ? v : null;
      } catch (e) {
        if (!(e instanceof FormulaError && /Chưa (nhập|có giá trị)/.test(e.message))) errors.push(`${f.label ?? f.key} – ${spec.rows.label} ${i + 1}: ${(e as Error).message}`);
        return null;
      }
    });
    perRowKeys.add(f.key);
  }
  for (const k of perRowKeys) scope[k] = rows[k].filter((x): x is DecT => x != null);

  // 3. Loại mẫu lệch theo tiêu chuẩn
  let rejected: number[] = [];
  let deviations: (number | null)[] = Array(n).fill(null);
  let retest = false;
  const o = spec.outlier;
  // Số đo ngoài dải hợp lý (K01) → dừng, sửa số đo trước rồi mới xét loại mẫu và tính kết quả
  const blocked = flags.some((f) => f.code === "K01");
  if (o && complete && !blocked) {
    const vals = rows[o.var];
    const present = vals.map((v, i) => ({ v, i })).filter((x): x is { v: DecT; i: number } => x.v != null);
    if (present.length) {
      const mean = present.reduce((t, x) => t.plus(x.v), new Dec(0)).div(present.length);
      deviations = vals.map((v) => (v == null || mean.isZero() ? null : v.minus(mean).abs().div(mean).times(100).toNumber()));
      rejected = present.filter((x) => deviations[x.i]! > o.thresholdPct).map((x) => x.i);
      if (rejected.length > o.maxReject || present.length - rejected.length < o.minKeep) {
        retest = true;
        flags.push({ level: "chan", code: "THU_LAI", message: `${rejected.length} ${spec.rows.label.toLowerCase()} lệch > ${o.thresholdPct} % so với trung bình → phải thử lại bằng mẫu khác (${o.basis})` });
      } else
        for (const i of rejected)
          flags.push({ level: "thong_tin", code: "LOAI_MAU", row: i, message: `${spec.rows.label} ${i + 1} lệch ${vn(deviations[i]!, 0)} % > ${o.thresholdPct} % → loại, tính trung bình các ${spec.rows.label.toLowerCase()} còn lại (${o.basis})` });
    }
    scope[`${o.var}_hop_le`] = present.filter((x) => !rejected.includes(x.i)).map((x) => x.v);
  }

  // 4. Công thức chung + kết quả
  const results: ResultOut[] = [];
  const resultFull: Record<string, DecT> = {};
  const resultPub: Record<string, DecT> = {};
  if (complete && !blocked && !retest && !errors.length) {
    for (const f of spec.formulas.filter((x) => !x.perRow)) {
      try {
        scope[f.key] = evalExpr(f.expr, { scope, tables });
      } catch (e) {
        errors.push(`${f.label ?? f.key}: ${(e as Error).message}`);
      }
    }
    for (const r of spec.results) {
      try {
        const v: Value = evalExpr(r.expr, { scope, tables });
        if (!(v instanceof Dec)) throw new FormulaError("kết quả không phải số");
        const pub = roundStep(v, r.step);
        resultFull[r.key] = v;
        resultPub[r.key] = pub;
        results.push({ key: r.key, label: r.label, unit: r.unit, full: v.toSignificantDigits(12).toString(), published: vn(pub, decimals(r.step)), step: r.step });
      } catch (e) {
        errors.push(`${r.label}: ${(e as Error).message}`);
      }
    }
  }

  // 5. So mức yêu cầu
  const checks: CheckOut[] = [];
  const req = opts.requirements;
  if (req && results.length) {
    for (const rule of req.rules) {
      const v = (opts.decisionRule === "gia_tri_day_du" ? resultFull : resultPub)[rule.result];
      if (!v) continue;
      checks.push(checkRule(rule, v, input.sample));
    }
  }
  const evaluated = checks.filter((c) => c.pass !== null);
  const pass = evaluated.length ? evaluated.every((c) => c.pass) : null;

  const rowsOut: Record<string, (string | null)[]> = {};
  for (const [k, arr] of Object.entries(rows)) rowsOut[k] = arr.map((x) => (x == null ? null : x.toSignificantDigits(12).toString()));
  return { complete, retest, rows: rowsOut, rejected, deviations, results, checks, pass, flags, errors };
}

/** So một kết quả với một quy tắc mức yêu cầu */
export function checkRule(rule: RequirementRule, v: DecT, sample: RunInput["sample"]): CheckOut {
  let value = rule.value, min = rule.min, max = rule.max;
  if (rule.by) {
    const key = sample[rule.by];
    const hit = key == null ? undefined : rule.table?.[String(key)];
    if (hit == null) return { key: rule.key, label: rule.label, result: rule.result, print: rule.print, pass: null, reason: `Không có mức yêu cầu cho ${rule.by} = ${key ?? "(chưa khai)"}` };
    if (Array.isArray(hit)) [min, max] = hit;
    else value = hit;
  }
  const fill = (s: string) => s.replace("{v}", fmt(value)).replace("{min}", fmt(min)).replace("{max}", fmt(max));
  const print = fill(rule.print);
  const t = (x: number | string | undefined) => new Dec(x as number);
  let pass: boolean;
  switch (rule.op) {
    case ">=": pass = v.gte(t(value)); break;
    case "<=": pass = v.lte(t(value)); break;
    case ">": pass = v.gt(t(value)); break;
    case "<": pass = v.lt(t(value)); break;
    case "between": pass = v.gte(t(min)) && v.lte(t(max)); break;
    case "=": pass = v.eq(t(value)); break;
  }
  return { key: rule.key, label: rule.label, result: rule.result, print, pass };
}
const fmt = (x: number | string | undefined) => (x == null ? "" : typeof x === "number" ? String(x).replace(".", ",") : x);

/** Chạy toàn bộ ca kiểm tra của một biểu mẫu – dùng trước khi phát hành */
export function runCases(spec: FormSpec, opts: Parameters<typeof runForm>[2] = {}) {
  return spec.cases.map((c) => {
    const out = runForm(spec, { sample: c.sample, inputs: c.inputs }, opts);
    const diffs: string[] = [];
    for (const [k, exp] of Object.entries(c.expect)) {
      if (k === "retest") { if (out.retest !== exp) diffs.push(`thử lại: mong đợi ${exp ? "có" : "không"}, được ${out.retest ? "có" : "không"}`); continue; }
      if (k === "pass") { if (out.pass !== exp) diffs.push(`đạt: mong đợi ${exp}, được ${out.pass}`); continue; }
      if (k === "rejected") { if (String(out.rejected.map((i) => i + 1)) !== String(exp)) diffs.push(`viên bị loại: mong đợi ${exp}, được ${out.rejected.map((i) => i + 1).join(",") || "không"}`); continue; }
      const r = out.results.find((x) => x.key === k);
      if (!r) { diffs.push(`${k}: không tính được (${out.errors.join("; ") || (out.retest ? "phải thử lại" : "thiếu số liệu")})`); continue; }
      const expStr = typeof exp === "number" ? vn(exp, decimals(r.step)) : String(exp);
      if (r.published !== expStr) diffs.push(`${r.label}: mong đợi ${expStr}, được ${r.published}`);
    }
    return { name: c.name, source: c.source, ok: diffs.length === 0, diffs, out };
  });
}

/** Kiểm tra cấu hình: biến chưa khai báo, trùng tên, công thức sai cú pháp */
export function lintForm(spec: FormSpec, tables: Record<string, LookupTable> = {}): string[] {
  const problems: string[] = [];
  const known = new Set<string>([...Object.keys(spec.constants ?? {}), ...(spec.sampleParams ?? []).map((p) => p.key), ...spec.inputs.map((i) => i.key), ...Object.keys(tables)]);
  const seen = new Set<string>();
  const add = (k: string) => {
    if (seen.has(k)) problems.push(`Trùng tên biến: ${k}`);
    seen.add(k);
    known.add(k);
  };
  for (const k of known) seen.add(k);
  const checkExpr = (label: string, expr: string) => {
    try {
      for (const s of symbolsOf(expr)) if (!known.has(s) && s !== "PI") problems.push(`${label}: biến "${s}" chưa được khai báo`);
    } catch (e) {
      problems.push(`${label}: ${(e as Error).message}`);
    }
  };
  for (const f of spec.formulas.filter((x) => x.perRow)) { checkExpr(f.key, f.expr); add(f.key); }
  if (spec.outlier) known.add(`${spec.outlier.var}_hop_le`);
  for (const f of spec.formulas.filter((x) => !x.perRow)) { checkExpr(f.key, f.expr); add(f.key); }
  for (const r of spec.results) checkExpr(r.key, r.expr);
  if (!spec.cases.length) problems.push("Chưa có ca kiểm tra nào");
  return problems;
}
