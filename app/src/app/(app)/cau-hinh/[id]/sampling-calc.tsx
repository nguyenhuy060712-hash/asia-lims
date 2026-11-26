"use client";

import { useState } from "react";
import { computeSampling, type SamplingSpec } from "@/engine/sampling";

const n = (x: number) => x.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const SIZES = ["5-10", "5-20", "5-40", "5-70", "10-40", "10-70", "20-70"];

/** Máy tính số mẫu: chọn chỉ tiêu (và cỡ hạt) → số lượng tối thiểu cần nhận + phân viên. Tính ngay trên trình duyệt. */
export function SamplingCalc({ spec }: { spec: SamplingSpec }) {
  const [select, setSelect] = useState<string[]>(() => spec.cases[0]?.select ?? spec.items.map((i) => i.key));
  const [attrs, setAttrs] = useState<Record<string, string | boolean>>(() => ({ ...(spec.cases[0]?.attrs ?? {}) }));
  const out = computeSampling(spec, select, attrs);
  const toggle = (k: string) => setSelect((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));
  const sizes = Object.keys(spec.bandOf ?? {}).sort((a, b) => SIZES.indexOf(a) - SIZES.indexOf(b));

  return (
    <div className="card-b" style={{ display: "grid", gap: 16 }}>
      {spec.mode === "khoi_luong" && (
        <div className="field" style={{ maxWidth: 220 }}>
          <label htmlFor="co_hat">Cỡ hạt của mẫu</label>
          <select id="co_hat" className="inp" value={String(attrs.co_hat ?? "")} onChange={(e) => setAttrs({ ...attrs, co_hat: e.target.value })}>
            <option value="">— Chọn —</option>
            {sizes.map((s) => <option key={s} value={s}>{s} mm</option>)}
          </select>
        </div>
      )}
      <div className="perm-grp">
        <b style={{ fontWeight: 600 }}>Chỉ tiêu khách yêu cầu</b>
        {spec.items.map((it) => (
          <div key={it.key}>
            <label className="check"><input type="checkbox" checked={select.includes(it.key)} onChange={() => toggle(it.key)} />
              <span>{it.label}{it.parameter && <span className="mono sm muted"> {it.parameter}</span>}{spec.mode === "dem" && it.count ? <span className="sm muted"> · {it.count} {spec.unit}</span> : null}</span></label>
            {it.reuseOption && select.includes(it.key) && select.includes(it.reuseOption.of) && (
              <label className="check sm" style={{ marginLeft: 24, marginTop: 4 }}><input type="checkbox" checked={!!attrs[it.reuseOption.of]} onChange={(e) => setAttrs({ ...attrs, [it.reuseOption!.of]: e.target.checked })} /> {it.reuseOption.label}</label>
            )}
          </div>
        ))}
      </div>
      {out.warnings.map((w, i) => <div key={i} className="banner warn"><span>{w}</span></div>)}
      <div className="tbl-wrap card">
        <table>
          <thead><tr><th>Phần</th><th className="num">{spec.mode === "dem" ? `Số ${spec.unit}` : `Khối lượng (${spec.unit})`}</th>{spec.mode === "dem" && <th>Viên số</th>}<th>Ghi chú</th></tr></thead>
          <tbody>
            {out.allocation.map((a) => (
              <tr key={a.key}><td>{a.label}</td><td className="num">{a.amount ? n(a.amount) : "—"}</td>{spec.mode === "dem" && <td className="mono">{a.range ?? ""}</td>}<td className="sm muted wrap">{a.note ?? ""}</td></tr>
            ))}
            <tr><td><b>Tổng tối thiểu cần nhận</b></td><td className="num"><b style={{ fontSize: 16 }}>{n(out.total)} {spec.unit}</b></td>{spec.mode === "dem" && <td />}<td /></tr>
          </tbody>
        </table>
      </div>
      {spec.notes && <p className="sm muted" style={{ margin: 0 }}>{spec.notes}</p>}
    </div>
  );
}
