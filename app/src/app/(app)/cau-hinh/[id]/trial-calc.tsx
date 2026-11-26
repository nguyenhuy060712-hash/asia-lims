"use client";

import { useState, useTransition } from "react";
import type { RunOut } from "@/engine/run";
import { trialRunAction } from "../actions";

type Field = { key: string; label: string; unit?: string; perRow: boolean };
type Props = {
  id: string;
  rowLabel: string;
  rowCount: number;
  sampleParams: { key: string; label: string; unit?: string; options?: string[] }[];
  inputs: Field[];
  perRowFormulas: { key: string; label?: string; unit?: string }[];
  example?: { sample: Record<string, number | string>; inputs: Record<string, unknown> };
};

const parse = (v: string) => {
  const t = v.trim().replace(/\s/g, "").replace(",", ".");
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
};
const show = (v: string | null | undefined, dp = 2) => (v == null ? "—" : Number(v).toLocaleString("vi-VN", { minimumFractionDigits: dp, maximumFractionDigits: dp }));

/** Thử tính: nhập số đo như thử nghiệm viên, xem máy tính từng bước – không lưu dữ liệu */
export function TrialCalc({ id, rowLabel, rowCount, sampleParams, inputs, perRowFormulas, example }: Props) {
  const empty = () => Object.fromEntries(inputs.map((f) => [f.key, f.perRow ? Array(rowCount).fill("") : ""])) as Record<string, string | string[]>;
  const [vals, setVals] = useState<Record<string, string | string[]>>(empty);
  const [sample, setSample] = useState<Record<string, string>>(() => Object.fromEntries(sampleParams.map((p) => [p.key, ""])));
  const [out, setOut] = useState<RunOut | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const rowFields = inputs.filter((f) => f.perRow);
  const oneFields = inputs.filter((f) => !f.perRow);

  function run(v = vals, smp = sample) {
    const bad: string[] = [];
    const payload: Record<string, (number | null)[] | number | null> = {};
    for (const f of inputs) {
      const raw = v[f.key];
      if (Array.isArray(raw)) {
        payload[f.key] = raw.map((x, i) => {
          const n = parse(x);
          if (Number.isNaN(n)) bad.push(`${f.label} – ${rowLabel.toLowerCase()} ${i + 1}`);
          return Number.isNaN(n) ? null : n;
        });
      } else {
        const n = parse(raw);
        if (Number.isNaN(n)) bad.push(f.label);
        payload[f.key] = Number.isNaN(n) ? null : n;
      }
    }
    if (bad.length) { setErr(`Không phải số: ${bad.slice(0, 3).join("; ")}`); return; }
    setErr(null);
    const sp = Object.fromEntries(Object.entries(smp).map(([k, x]) => { const n = parse(x); return [k, x.trim() === "" ? null : Number.isNaN(n!) ? x : n]; }));
    start(async () => {
      const r = await trialRunAction(id, sp, payload);
      if ("error" in r) setErr(r.error);
      else setOut(r);
    });
  }

  function loadExample() {
    if (!example) return;
    const v = empty();
    for (const f of inputs) {
      const src = example.inputs[f.key];
      v[f.key] = Array.isArray(src) ? Array.from({ length: rowCount }, (_, i) => (src[i] == null ? "" : String(src[i]).replace(".", ","))) : src == null ? "" : String(src).replace(".", ",");
    }
    const smp = Object.fromEntries(sampleParams.map((p) => [p.key, example.sample[p.key] == null ? "" : String(example.sample[p.key]).replace(".", ",")]));
    setVals(v);
    setSample(smp);
    run(v, smp);
  }

  const setCell = (k: string, i: number, x: string) => setVals((p) => ({ ...p, [k]: (p[k] as string[]).map((y, j) => (j === i ? x : y)) }));
  const rowFlag = (i: number) => out?.flags.filter((f) => f.row === i) ?? [];

  return (
    <div>
      <div className="card-b acts" style={{ alignItems: "flex-end", borderBottom: "1px solid var(--line)" }}>
        {sampleParams.map((p) => (
          <div className="field" key={p.key} style={{ width: 200 }}>
            <label htmlFor={`sp-${p.key}`}>{p.label}{p.unit ? ` (${p.unit})` : ""}</label>
            <input id={`sp-${p.key}`} className="inp num" value={sample[p.key]} onChange={(e) => setSample({ ...sample, [p.key]: e.target.value })} placeholder="ví dụ 7,5" />
          </div>
        ))}
        {oneFields.map((f) => (
          <div className="field" key={f.key} style={{ width: 200 }}>
            <label htmlFor={`one-${f.key}`}>{f.label}{f.unit ? ` (${f.unit})` : ""}</label>
            <input id={`one-${f.key}`} className="inp num" inputMode="decimal" value={vals[f.key] as string} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })} />
          </div>
        ))}
        <div className="acts" style={{ marginLeft: "auto" }}>
          {example && <button type="button" className="btn" onClick={loadExample}>Điền số liệu ca mẫu</button>}
          <button type="button" className="btn ghost" onClick={() => { setVals(empty()); setOut(null); setErr(null); }}>Xóa</button>
          <button type="button" className="btn pri" onClick={() => run()} disabled={pending}>{pending ? "Đang tính…" : "Tính"}</button>
        </div>
      </div>
      <div className="tbl-wrap">
        <table className="calc">
          <thead>
            <tr>
              <th>{rowLabel}</th>
              {rowFields.map((f) => <th key={f.key} className="num">{f.label}{f.unit ? <span className="muted"> ({f.unit})</span> : null}</th>)}
              {perRowFormulas.map((f) => <th key={f.key} className="num calc-out">{f.label ?? f.key}{f.unit ? <span className="muted"> ({f.unit})</span> : null}</th>)}
              {out?.deviations.some((d) => d != null) && <th className="num calc-out">Lệch TB</th>}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rowCount }, (_, i) => {
              const rejected = out?.rejected.includes(i);
              const flags = rowFlag(i);
              return (
                <tr key={i} style={rejected && !out?.retest ? { textDecoration: "line-through", color: "var(--fg-3)" } : undefined}>
                  <td className="sm">{i + 1}{rejected && <span className={`badge ${out?.retest ? "bad" : "warn"}`} style={{ marginLeft: 6, textDecoration: "none" }}>{out?.retest ? "Lệch" : "Loại"}</span>}</td>
                  {rowFields.map((f) => (
                    <td key={f.key} className="num" style={{ padding: "4px 6px" }}>
                      <input aria-label={`${f.label} ${rowLabel.toLowerCase()} ${i + 1}`} className="inp num" style={{ height: 32, width: 76, textAlign: "right", borderColor: flags.some((x) => x.code === "K01" && x.message.includes(f.label)) ? "var(--bad)" : undefined }}
                        inputMode="decimal" value={(vals[f.key] as string[])[i]} onChange={(e) => setCell(f.key, i, e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") run(); }} />
                    </td>
                  ))}
                  {perRowFormulas.map((f) => <td key={f.key} className="num calc-out">{show(out?.rows[f.key]?.[i])}</td>)}
                  {out?.deviations.some((d) => d != null) && <td className="num calc-out sm">{out.deviations[i] == null ? "—" : `${out.deviations[i]!.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} %`}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="card-b" style={{ borderTop: "1px solid var(--line)", display: "grid", gap: 12 }}>
        {err && <p className="err" role="alert">{err}</p>}
        {out && (
          <>
            {out.flags.filter((f) => f.level === "chan").map((f, i) => <div key={i} className="banner bad" role="alert"><b>⛔ {f.code === "THU_LAI" ? "Phải thử lại" : "Kiểm tra số đo"}</b><span>{f.message}</span></div>)}
            {out.flags.filter((f) => f.level !== "chan").map((f, i) => <div key={i} className="banner info"><span>{f.message}</span></div>)}
            {out.errors.map((e, i) => <div key={i} className="banner warn"><span>{e}</span></div>)}
            {!out.complete && <p className="muted">Nhập đủ số đo để máy tính kết quả.</p>}
            {out.results.length > 0 && (
              <div className="grid g-3">
                {out.results.map((r) => {
                  const ch = out.checks.filter((c) => c.result === r.key);
                  return (
                    <div key={r.key} className="card kpi">
                      <div className="l">{r.label}</div>
                      <div className="v">{r.published} <span style={{ fontSize: 15, fontWeight: 500 }}>{r.unit}</span></div>
                      <div className="sm muted">Giá trị đầy đủ: <span className="mono">{Number(r.full).toLocaleString("vi-VN", { maximumFractionDigits: 6 })}</span> · làm tròn {String(r.step).replace(".", ",")}</div>
                      {ch.map((c) => (
                        <div key={c.key} className="sm" style={{ marginTop: 6 }}>
                          Yêu cầu {c.print}: {c.pass === null ? <span className="badge warn">{c.reason}</span> : c.pass ? <span className="badge ok">✓ Đạt</span> : <span className="badge bad">✗ Không đạt</span>}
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
