"use client";

import { useState, useTransition } from "react";
import type { RunOut } from "@/engine/run";
import type { FormSpec } from "@/engine/types";
import { trialRunAction } from "../actions";

type Props = { id: string; spec: Pick<FormSpec, "rows" | "sampleParams" | "inputs" | "formulas">; example?: FormSpec["cases"][number] };

const parse = (v: string) => {
  const t = v.trim().replace(/\s/g, "").replace(",", ".");
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
};
const show = (v: string | null | undefined, dp = 2) => (v == null ? "—" : Number(v).toLocaleString("vi-VN", { minimumFractionDigits: dp, maximumFractionDigits: dp }));
const MAX_ROWS = 30;

/** Thử tính: nhập số đo như thử nghiệm viên, xem máy tính từng bước – không lưu dữ liệu */
export function TrialCalc({ id, spec, example }: Props) {
  const sampleParams = spec.sampleParams ?? [];
  const [sample, setSample] = useState<Record<string, string>>(() => Object.fromEntries(sampleParams.map((p) => [p.key, ""])));
  const labels = spec.rows.by ? spec.rows.sets?.[sample[spec.rows.by]] ?? [] : spec.rows.labels ?? Array.from({ length: spec.rows.count }, (_, i) => String(i + 1));
  const rowFields = spec.inputs.filter((f) => f.perRow);
  const oneFields = spec.inputs.filter((f) => !f.perRow);
  const shownFormulas = spec.formulas.filter((f) => f.perRow || f.series);
  const blank = () => Object.fromEntries(spec.inputs.map((f) => [f.key, f.perRow ? Array(MAX_ROWS).fill("") : ""])) as Record<string, string | string[]>;
  const [vals, setVals] = useState<Record<string, string | string[]>>(blank);
  const [out, setOut] = useState<RunOut | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const rowWord = spec.rows.label.toLowerCase();

  function run(v = vals, smp = sample) {
    const n = spec.rows.by ? (spec.rows.sets?.[smp[spec.rows.by]] ?? []).length : labels.length;
    const bad: string[] = [];
    const payload: Record<string, (number | null)[] | number | string | null> = {};
    for (const f of spec.inputs) {
      const raw = v[f.key];
      if (Array.isArray(raw)) {
        payload[f.key] = raw.slice(0, n).map((x, i) => {
          const p = parse(x);
          if (Number.isNaN(p)) bad.push(`${f.label} – ${rowWord} ${i + 1}`);
          return Number.isNaN(p) ? null : p;
        });
      } else if (f.kind === "chon" || f.kind === "chu") payload[f.key] = raw || null;
      else {
        const p = parse(raw);
        if (Number.isNaN(p)) bad.push(f.label);
        payload[f.key] = Number.isNaN(p) ? null : p;
      }
    }
    if (bad.length) { setErr(`Không phải số: ${bad.slice(0, 3).join("; ")}`); return; }
    setErr(null);
    const sp = Object.fromEntries(sampleParams.map((p) => {
      const x = smp[p.key] ?? "";
      if (p.options || x.trim() === "") return [p.key, x.trim() === "" ? null : x];
      const n2 = parse(x);
      return [p.key, Number.isNaN(n2) || n2 == null ? x : n2];
    }));
    start(async () => {
      const r = await trialRunAction(id, sp, payload);
      if ("error" in r) setErr(r.error);
      else setOut(r);
    });
  }

  function loadExample() {
    if (!example) return;
    const v = blank();
    for (const f of spec.inputs) {
      const src = example.inputs[f.key];
      v[f.key] = Array.isArray(src) ? Array.from({ length: MAX_ROWS }, (_, i) => (src[i] == null ? "" : String(src[i]).replace(".", ","))) : src == null ? "" : f.kind === "chon" ? String(src) : String(src).replace(".", ",");
    }
    const smp = Object.fromEntries(sampleParams.map((p) => {
      const x = example.sample[p.key];
      return [p.key, x == null ? "" : p.options ? String(x) : String(x).replace(".", ",")];
    }));
    setVals(v);
    setSample(smp);
    run(v, smp);
  }

  const setCell = (k: string, i: number, x: string) => setVals((p) => ({ ...p, [k]: (p[k] as string[]).map((y, j) => (j === i ? x : y)) }));
  const rowFlag = (i: number) => out?.flags.filter((f) => f.row === i) ?? [];
  const showDev = out?.deviations.some((d) => d != null);
  const seriesResults = out?.results.filter((r) => r.values) ?? [];
  const scalarResults = out?.results.filter((r) => !r.values) ?? [];

  return (
    <div>
      <div className="card-b acts" style={{ alignItems: "flex-end", borderBottom: "1px solid var(--line)" }}>
        {sampleParams.map((p) => (
          <div className="field" key={p.key} style={{ width: 200 }}>
            <label htmlFor={`sp-${p.key}`}>{p.label}{p.unit ? ` (${p.unit})` : ""}</label>
            {p.options ? (
              <select id={`sp-${p.key}`} className="inp" value={sample[p.key]} onChange={(e) => { setSample({ ...sample, [p.key]: e.target.value }); setOut(null); }}>
                <option value="">— Chọn —</option>
                {p.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : <input id={`sp-${p.key}`} className="inp num" value={sample[p.key]} onChange={(e) => setSample({ ...sample, [p.key]: e.target.value })} />}
          </div>
        ))}
        {oneFields.map((f) => (
          <div className="field" key={f.key} style={{ width: 180 }}>
            <label htmlFor={`one-${f.key}`}>{f.label}{f.unit ? ` (${f.unit})` : ""}</label>
            {f.kind === "chon" ? (
              <select id={`one-${f.key}`} className="inp" value={vals[f.key] as string} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}>
                <option value="">— Chọn —</option>
                {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : <input id={`one-${f.key}`} className="inp num" inputMode="decimal" value={vals[f.key] as string} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") run(); }} />}
          </div>
        ))}
        <div className="acts" style={{ marginLeft: "auto" }}>
          {example && <button type="button" className="btn" onClick={loadExample}>Điền số liệu ca mẫu</button>}
          <button type="button" className="btn ghost" onClick={() => { setVals(blank()); setOut(null); setErr(null); }}>Xóa</button>
          <button type="button" className="btn pri" onClick={() => run()} disabled={pending}>{pending ? "Đang tính…" : "Tính"}</button>
        </div>
      </div>
      {rowFields.length > 0 && (labels.length === 0 ? (
        <div className="card-b muted">Chọn {sampleParams.find((p) => p.key === spec.rows.by)?.label.toLowerCase()} để hiện các {rowWord}.</div>
      ) : (
        <div className="tbl-wrap">
          <table className="calc">
            <thead>
              <tr>
                <th>{spec.rows.label}</th>
                {rowFields.map((f) => <th key={f.key} className="num">{f.label}{f.unit ? <span className="muted"> ({f.unit})</span> : null}</th>)}
                {shownFormulas.map((f) => <th key={f.key} className="num calc-out">{f.label ?? f.key}{f.unit ? <span className="muted"> ({f.unit})</span> : null}</th>)}
                {showDev && <th className="num calc-out">Lệch TB</th>}
              </tr>
            </thead>
            <tbody>
              {labels.map((label, i) => {
                const rejected = out?.rejected.includes(i);
                const flags = rowFlag(i);
                return (
                  <tr key={label + i} style={rejected && !out?.retest ? { textDecoration: "line-through", color: "var(--fg-3)" } : undefined}>
                    <td className="sm">{label}{rejected && <span className={`badge ${out?.retest ? "bad" : "warn"}`} style={{ marginLeft: 6, textDecoration: "none" }}>{out?.retest ? "Lệch" : "Loại"}</span>}{flags.some((f) => f.level === "canh_bao") && <span className="badge warn" style={{ marginLeft: 6 }}>!</span>}</td>
                    {rowFields.map((f) => (
                      <td key={f.key} className="num" style={{ padding: "4px 6px" }}>
                        <input aria-label={`${f.label} ${rowWord} ${label}`} className="inp num" style={{ height: 32, width: 76, textAlign: "right", borderColor: flags.some((x) => x.code === "K01" && x.message.includes(f.label)) ? "var(--bad)" : undefined }}
                          inputMode="decimal" value={(vals[f.key] as string[])[i]} onChange={(e) => setCell(f.key, i, e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") run(); }} />
                      </td>
                    ))}
                    {shownFormulas.map((f) => <td key={f.key} className="num calc-out">{show(out?.rows[f.key]?.[i])}</td>)}
                    {showDev && <td className="num calc-out sm">{out!.deviations[i] == null ? "—" : `${out!.deviations[i]!.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} %`}</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
      <div className="card-b" style={{ borderTop: "1px solid var(--line)", display: "grid", gap: 12 }}>
        {err && <p className="err" role="alert">{err}</p>}
        {out && (
          <>
            {out.flags.filter((f) => f.level === "chan").map((f, i) => <div key={i} className="banner bad" role="alert"><b>⛔ {f.code === "THU_LAI" ? "Phải thử lại" : "Kiểm tra số đo"}</b><span>{f.message}</span></div>)}
            {out.flags.filter((f) => f.level === "canh_bao").map((f, i) => <div key={i} className="banner warn"><b>Cảnh báo</b><span>{f.message}</span></div>)}
            {out.flags.filter((f) => f.level === "thong_tin").map((f, i) => <div key={i} className="banner info"><span>{f.message}</span></div>)}
            {out.errors.map((e, i) => <div key={i} className="banner warn"><span>{e}</span></div>)}
            {!out.complete && !out.flags.length && <p className="muted">Nhập đủ số đo để máy tính kết quả.</p>}
            {seriesResults.map((r) => {
              const env = out.checks.find((c) => c.result === r.key && c.rows);
              return (
                <div key={r.key} className="tbl-wrap card">
                  <table>
                    <thead><tr><th>{spec.rows.label}</th><th className="num">{r.label}{r.unit ? ` (${r.unit})` : ""}</th>{env && <th className="num">{env.print}</th>}{env && <th />}</tr></thead>
                    <tbody>{out.rowLabels.map((l, i) => {
                      const er = env?.rows?.find((x) => x.label === l);
                      return <tr key={l}><td>{l}</td><td className="num"><b style={{ fontWeight: 600 }}>{r.values![i]}</b></td>{env && <td className="num sm">{er ? `${String(er.min).replace(".", ",")} – ${String(er.max).replace(".", ",")}` : "—"}</td>}{env && <td>{er ? (er.pass ? <span className="badge ok">✓</span> : <span className="badge bad">✗</span>) : null}</td>}</tr>;
                    })}</tbody>
                  </table>
                </div>
              );
            })}
            {scalarResults.length > 0 && (
              <div className="grid g-3">
                {scalarResults.map((r) => {
                  const ch = out.checks.filter((c) => c.result === r.key);
                  return (
                    <div key={r.key} className="card kpi">
                      <div className="l">{r.label}</div>
                      <div className="v">{r.published} <span style={{ fontSize: 15, fontWeight: 500 }}>{r.unit}</span></div>
                      <div className="sm muted">Giá trị đầy đủ: <span className="mono">{Number(r.full).toLocaleString("vi-VN", { maximumFractionDigits: 6 })}</span> · làm tròn {String(r.step).replace(".", ",")}</div>
                      {ch.map((c) => (
                        <div key={c.key} className="sm" style={{ marginTop: 6 }}>
                          {c.label !== r.label && <span className="muted">{c.label}: </span>}Yêu cầu {c.print}: {c.pass === null ? <span className="badge warn" style={{ whiteSpace: "normal", height: "auto" }}>{c.reason}</span> : c.pass ? <span className="badge ok">✓ Đạt</span> : <span className="badge bad">✗ Không đạt</span>}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
            {out.pass !== null && <p className="sm muted">Kết luận nội bộ: <b style={{ color: out.pass ? "var(--ok)" : "var(--bad)" }}>{out.pass ? "Đạt" : "Không đạt"}</b> (so trên giá trị công bố; khách chứng nhận không in kết luận).</p>}
          </>
        )}
      </div>
    </div>
  );
}
