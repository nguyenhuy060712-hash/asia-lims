import { Dec, FormulaError, evalExpr, roundStep, symbolsOf, type Scope, type Value } from "./expr";
import type { FormSpec, LookupTable, RequirementRule, RequirementSet } from "./types";

type DecT = InstanceType<typeof Dec>;
export type Flag = { level: "chan" | "canh_bao" | "thong_tin"; code: string; message: string; row?: number };
export type ResultOut = { key: string; label: string; unit?: string; full: string; published: string; step: number; values?: (string | null)[] };
export type CheckRow = { label: string; value: string; min: number; max: number; pass: boolean };
export type CheckOut = { key: string; label: string; result: string; print: string; pass: boolean | null; reason?: string; rows?: CheckRow[] };
export type RunOut = {
  complete: boolean;
  retest: boolean;
  rowLabels: string[];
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
type RunOpts = { tables?: Record<string, LookupTable>; requirements?: RequirementSet | null; decisionRule?: "gia_tri_cong_bo" | "gia_tri_day_du" };

const decimals = (step: number) => {
  const s = String(step);
  return s.includes(".") ? s.split(".")[1].length : 0;
};
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const sig = (x: DecT) => x.toSignificantDigits(12).toString();

/** Định dạng số kiểu Việt Nam theo số chữ số thập phân */
export function vn(v: DecT | number, dp: number): string {
  const d = v instanceof Dec ? v : new Dec(v);
  const [i, f] = d.toFixed(dp).split(".");
  const neg = i.startsWith("-");
  const ii = (neg ? i.slice(1) : i).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (neg ? "-" : "") + ii + (f ? "," + f : "");
}

/** Nhãn các hàng nhập: cố định, hoặc theo thuộc tính mẫu (bộ sàng theo cỡ hạt) */
export function rowLabelsOf(spec: FormSpec, sample: RunInput["sample"]): string[] | null {
  const r = spec.rows;
  if (r.by) {
    const v = sample[r.by];
    return v == null || v === "" ? null : (r.sets?.[String(v)] ?? null);
  }
  return r.labels ?? Array.from({ length: r.count }, (_, i) => String(i + 1));
}

/**
 * CHẠY MỘT BIỂU MẪU TÍNH (Tài liệu 03 mục 4.2):
 * số đo gốc → công thức (theo đúng thứ tự khai báo: từng hàng hoặc chung) → loại mẫu lệch → kết quả → làm tròn → so mức yêu cầu.
 */
export function runForm(spec: FormSpec, input: RunInput, opts: RunOpts = {}): RunOut {
  const tables = opts.tables ?? {};
  const flags: Flag[] = [];
  const errors: string[] = [];
  const scope: Scope = Object.create(null);
  const rows: Record<string, (DecT | null)[]> = {};
  const lower = spec.rows.label.toLowerCase();

  for (const [k, v] of Object.entries(spec.constants ?? {})) scope[k] = new Dec(v);
  for (const p of spec.sampleParams ?? []) {
    const v = input.sample[p.key];
    scope[p.key] = v == null || v === "" ? null : isNum(v) ? new Dec(v) : String(v);
  }
  const labels = rowLabelsOf(spec, input.sample);
  if (!labels) {
    const p = spec.sampleParams?.find((x) => x.key === spec.rows.by);
    const v = input.sample[spec.rows.by!];
    return empty(v == null || v === "" ? `Chọn ${p?.label ?? spec.rows.by} để hiện các ${lower}` : `Chưa cấu hình ${lower} cho ${p?.label ?? spec.rows.by} = ${v}`);
  }
  const n = labels.length;
  const rowName = (i: number) => (spec.rows.labels || spec.rows.by ? `${spec.rows.label} ${labels[i]}` : `${spec.rows.label} ${i + 1}`);

  // 1. Số đo gốc + kiểm tra dải hợp lý (cờ K01 – chặn)
  let complete = true;
  for (const f of spec.inputs) {
    const raw = input.inputs[f.key];
    if (f.perRow) {
      rows[f.key] = Array.from({ length: n }, (_, i) => {
        const v = Array.isArray(raw) ? raw[i] : undefined;
        if (!isNum(v)) {
          if (f.required !== false) complete = false;
          return null;
        }
        if (f.range && (v < f.range[0] || v > f.range[1]))
          flags.push({ level: "chan", code: "K01", row: i, message: `${rowName(i)}: ${f.label} = ${vn(v, 2)} ${f.unit ?? ""} nằm ngoài dải hợp lý ${f.range[0]}–${f.range[1]} (kiểm tra gõ nhầm/đơn vị)` });
        return new Dec(v);
      });
      scope[f.key] = rows[f.key].filter((x): x is DecT => x != null);
    } else if (isNum(raw)) {
      if (f.range && (raw < f.range[0] || raw > f.range[1])) flags.push({ level: "chan", code: "K01", message: `${f.label} = ${vn(raw, 2)} ${f.unit ?? ""} ngoài dải hợp lý ${f.range[0]}–${f.range[1]} (kiểm tra gõ nhầm/đơn vị)` });
      scope[f.key] = new Dec(raw);
    } else if (typeof raw === "string" && raw !== "") scope[f.key] = raw;
    else {
      scope[f.key] = null;
      if (f.required !== false) complete = false;
    }
  }
  // Số đo ngoài dải hợp lý → dừng, sửa số đo trước rồi mới xét loại mẫu và tính kết quả
  const blocked = flags.some((f) => f.code === "K01");

  // 2. Công thức theo thứ tự khai báo + loại mẫu lệch ngay sau khi có biến cần xét
  const rowKeys = new Set(spec.inputs.filter((f) => f.perRow).map((f) => f.key));
  let rejected: number[] = [];
  let deviations: (number | null)[] = Array(n).fill(null);
  let retest = false;
  const o = spec.outlier;
  const ready = () => complete && !blocked && !retest;
  const rowScope = (i: number) => {
    const s: Scope = Object.create(scope);
    for (const k of rowKeys) s[k] = rows[k][i];
    return s;
  };
  const applyOutlier = () => {
    if (!o || !rowKeys.has(o.var) || !ready()) return;
    const vals = rows[o.var];
    const present = vals.map((v, i) => ({ v, i })).filter((x): x is { v: DecT; i: number } => x.v != null);
    if (!present.length) return;
    const mean = present.reduce((t, x) => t.plus(x.v), new Dec(0)).div(present.length);
    deviations = vals.map((v) => (v == null || mean.isZero() ? null : v.minus(mean).abs().div(mean).times(100).toNumber()));
    rejected = present.filter((x) => deviations[x.i]! > o.thresholdPct).map((x) => x.i);
    if (rejected.length > o.maxReject || present.length - rejected.length < o.minKeep) {
      retest = true;
      flags.push({ level: "chan", code: "THU_LAI", message: `${rejected.length} ${lower} lệch > ${o.thresholdPct} % so với trung bình → phải thử lại bằng mẫu khác (${o.basis})` });
    } else
      for (const i of rejected)
        flags.push({ level: "thong_tin", code: "LOAI_MAU", row: i, message: `${rowName(i)} lệch ${vn(deviations[i]!, 0)} % > ${o.thresholdPct} % → loại, tính trung bình các ${lower} còn lại (${o.basis})` });
    scope[`${o.var}_hop_le`] = present.filter((x) => !rejected.includes(x.i)).map((x) => x.v);
  };
  applyOutlier();

  for (const f of spec.formulas) {
    if (f.perRow) {
      rows[f.key] = Array.from({ length: n }, (_, i) => {
        try {
          const v = evalExpr(f.expr, { scope: rowScope(i), tables });
          return v instanceof Dec ? v : null;
        } catch (e) {
          if (!(e instanceof FormulaError && /Chưa (nhập|có giá trị)/.test(e.message))) errors.push(`${f.label ?? f.key} – ${rowName(i)}: ${(e as Error).message}`);
          return null;
        }
      });
      rowKeys.add(f.key);
      scope[f.key] = rows[f.key].filter((x): x is DecT => x != null);
      if (o?.var === f.key) applyOutlier();
    } else {
      if (!ready()) continue;
      try {
        const v = evalExpr(f.expr, { scope, tables });
        scope[f.key] = v;
        if (Array.isArray(v) && v.length === n) {
          rows[f.key] = v;
          rowKeys.add(f.key);
        }
      } catch (e) {
        errors.push(`${f.label ?? f.key}: ${(e as Error).message}`);
      }
    }
  }

  // 3. Kết quả (giá trị đầy đủ + giá trị công bố)
  const results: ResultOut[] = [];
  const full: Record<string, DecT | DecT[]> = {};
  const pub: Record<string, DecT | DecT[]> = {};
  if (ready() && !errors.length) {
    for (const r of spec.results) {
      try {
        const v: Value = evalExpr(r.expr, { scope, tables });
        const dp = decimals(r.step);
        if (r.perRow) {
          if (!Array.isArray(v)) throw new FormulaError("kết quả theo hàng phải là dãy");
          const p = v.map((x) => roundStep(x, r.step));
          full[r.key] = v;
          pub[r.key] = p;
          const values = p.map((x) => vn(x, dp));
          results.push({ key: r.key, label: r.label, unit: r.unit, full: v.map(sig).join("; "), published: values.join("; "), step: r.step, values });
        } else {
          if (!(v instanceof Dec)) throw new FormulaError("kết quả không phải số");
          const p = roundStep(v, r.step);
          full[r.key] = v;
          pub[r.key] = p;
          let published = r.text?.[p.toString()] ?? vn(p, dp);
          if (r.prefix) {
            try { const c = evalExpr(r.prefix.when, { scope, tables }); if (c === true || (c instanceof Dec && !c.isZero())) published = `${r.prefix.text}${published}`; } catch { /* bỏ qua tiền tố nếu không tính được */ }
          }
          results.push({ key: r.key, label: r.label, unit: r.unit, full: sig(v), published, step: r.step });
        }
      } catch (e) {
        errors.push(`${r.label}: ${(e as Error).message}`);
      }
    }
  }

  // 4. Cảnh báo tự động (sai lệch phương pháp…)
  if (complete && !blocked) {
    for (const w of spec.warnings ?? []) {
      const hit = (s: Scope) => {
        try { const v = evalExpr(w.when, { scope: s, tables }); return v === true || (v instanceof Dec && !v.isZero()); } catch { return false; }
      };
      if (w.perRow) for (let i = 0; i < n; i++) { if (hit(rowScope(i))) flags.push({ level: w.level, code: w.code, row: i, message: `${rowName(i)}: ${w.message}` }); }
      else if (hit(scope)) flags.push({ level: w.level, code: w.code, message: w.message });
    }
  }

  // 5. So mức yêu cầu
  const checks: CheckOut[] = [];
  const req = opts.requirements;
  if (req && results.length) {
    const src = opts.decisionRule === "gia_tri_day_du" ? full : pub;
    for (const rule of req.rules) {
      if (rule.onlyIf && Object.entries(rule.onlyIf).some(([k, x]) => !x.split("|").includes(String(input.sample[k] ?? "")))) continue;
      const v = src[rule.result];
      if (v == null) continue;
      checks.push(checkRule(rule, v, input.sample, labels));
    }
  }
  const evaluated = checks.filter((c) => c.pass !== null);
  const pass = evaluated.length ? evaluated.every((c) => c.pass) : null;

  const rowsOut: Record<string, (string | null)[]> = {};
  for (const [k, arr] of Object.entries(rows)) rowsOut[k] = arr.map((x) => (x == null ? null : sig(x)));
  return { complete, retest, rowLabels: labels, rows: rowsOut, rejected, deviations, results, checks, pass, flags, errors };

  function empty(msg: string): RunOut {
    return { complete: false, retest: false, rowLabels: [], rows: {}, rejected: [], deviations: [], results: [], checks: [], pass: null, flags: [{ level: "thong_tin", code: "THIEU", message: msg }], errors: [] };
  }
}

const fmt = (x: number | string | undefined) => (x == null ? "" : typeof x === "number" ? String(x).replace(".", ",") : x);

/** So một kết quả với một quy tắc mức yêu cầu */
export function checkRule(rule: RequirementRule, v: DecT | DecT[], sample: RunInput["sample"], labels: string[] = []): CheckOut {
  const base = { key: rule.key, label: rule.label, result: rule.result };
  const key = rule.by ? sample[rule.by] : undefined;
  const missing = rule.by && (key == null || key === "");

  if (rule.op === "envelope") {
    const env = key == null ? undefined : rule.envelope?.[String(key)];
    if (!env || !Array.isArray(v)) return { ...base, print: rule.print, pass: null, reason: `Không có bao cấp phối cho ${rule.by} = ${key ?? "(chưa khai)"}` };
    const out: CheckRow[] = [];
    for (const [label, [min, max]] of Object.entries(env)) {
      const i = labels.indexOf(label);
      if (i < 0 || v[i] == null) continue;
      out.push({ label, value: vn(v[i], 1), min, max, pass: v[i].gte(min) && v[i].lte(max) });
    }
    return { ...base, print: rule.print.replace("{v}", String(key)), pass: out.length ? out.every((r) => r.pass) : null, rows: out };
  }
  if (Array.isArray(v)) return { ...base, print: rule.print, pass: null, reason: "Kết quả dạng dãy – dùng kiểu so bao cấp phối" };

  let value = rule.value, min = rule.min, max = rule.max;
  const fill = (s: string, a = value, lo = min, hi = max) => s.replace("{v}", fmt(a)).replace("{min}", fmt(lo)).replace("{max}", fmt(hi));
  if (rule.by) {
    const hit = missing ? undefined : rule.table?.[String(key)];
    if (hit == null) {
      if (missing && rule.printAll && rule.table) {
        const all = Object.entries(rule.table).map(([k, t]) => `${k}: ${Array.isArray(t) ? fill(rule.print, undefined, t[0], t[1]) : fill(rule.print, t)}`).join("; ");
        return { ...base, print: all, pass: null, reason: `Chưa khai ${rule.by} – in đủ các mức, không tự kết luận` };
      }
      return { ...base, print: rule.print, pass: null, reason: `Không có mức yêu cầu cho ${rule.by} = ${key ?? "(chưa khai)"}` };
    }
    if (Array.isArray(hit)) [min, max] = hit;
    else value = hit;
  }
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
  return { ...base, print: fill(rule.print), pass };
}

/** Chạy toàn bộ ca kiểm tra của một biểu mẫu – dùng trước khi phát hành */
export function runCases(spec: FormSpec, opts: RunOpts = {}) {
  return spec.cases.map((c) => {
    const out = runForm(spec, { sample: c.sample, inputs: c.inputs }, opts);
    const diffs: string[] = [];
    for (const [k, exp] of Object.entries(c.expect)) {
      if (k === "retest") { if (out.retest !== exp) diffs.push(`thử lại: mong đợi ${exp ? "có" : "không"}, được ${out.retest ? "có" : "không"}`); continue; }
      if (k === "pass") { if (out.pass !== exp) diffs.push(`đạt: mong đợi ${exp}, được ${out.pass}`); continue; }
      if (k === "rejected") { if (String(out.rejected.map((i) => i + 1)) !== String(exp)) diffs.push(`viên bị loại: mong đợi ${exp}, được ${out.rejected.map((i) => i + 1).join(",") || "không"}`); continue; }
      if (k === "flags") { for (const code of String(exp).split(",").filter(Boolean)) if (!out.flags.some((f) => f.code === code)) diffs.push(`thiếu cờ ${code}`); continue; }
      const r = out.results.find((x) => x.key === k);
      if (!r) { diffs.push(`${k}: không tính được (${out.errors.join("; ") || (out.retest ? "phải thử lại" : out.flags.find((f) => f.level === "chan")?.message ?? "thiếu số liệu")})`); continue; }
      const dp = decimals(r.step);
      const expStr = Array.isArray(exp) ? exp.map((x) => vn(x, dp)).join("; ") : typeof exp === "number" ? vn(exp, dp) : String(exp);
      if (r.published !== expStr) diffs.push(`${r.label}: mong đợi ${expStr}, được ${r.published}`);
    }
    return { name: c.name, source: c.source, ok: diffs.length === 0, diffs, out };
  });
}

/** Kiểm tra cấu hình: biến chưa khai báo, trùng tên, công thức sai cú pháp, bộ hàng thiếu */
export function lintForm(spec: FormSpec, tables: Record<string, LookupTable> = {}): string[] {
  const problems: string[] = [];
  const known = new Set<string>([...Object.keys(spec.constants ?? {}), ...(spec.sampleParams ?? []).map((p) => p.key), ...spec.inputs.map((i) => i.key), ...Object.keys(tables)]);
  const seen = new Set<string>(known);
  if (spec.outlier) known.add(`${spec.outlier.var}_hop_le`);
  const checkExpr = (label: string, expr: string) => {
    try {
      for (const s of symbolsOf(expr)) if (!known.has(s) && s !== "PI") problems.push(`${label}: biến "${s}" chưa được khai báo`);
    } catch (e) {
      problems.push(`${label}: ${(e as Error).message}`);
    }
  };
  for (const f of spec.formulas) {
    checkExpr(f.key, f.expr);
    if (seen.has(f.key)) problems.push(`Trùng tên biến: ${f.key}`);
    seen.add(f.key);
    known.add(f.key);
  }
  for (const r of spec.results) { checkExpr(r.key, r.expr); if (r.prefix) checkExpr(`${r.key} (tiền tố)`, r.prefix.when); }
  for (const w of spec.warnings ?? []) checkExpr(`cảnh báo ${w.code}`, w.when);
  if (spec.rows.by) {
    if (!spec.sampleParams?.some((p) => p.key === spec.rows.by)) problems.push(`Hàng theo "${spec.rows.by}" nhưng chưa khai thuộc tính mẫu này`);
    if (!Object.keys(spec.rows.sets ?? {}).length) problems.push("Chưa khai bộ hàng (sets)");
  }
  if (!spec.cases.length) problems.push("Chưa có ca kiểm tra nào");
  return problems;
}
