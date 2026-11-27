"use client";

import { useEffect, useRef, useState } from "react";

type Attr = { key: string; label: string; unit?: string; options?: { value: string; label: string }[] };
type Props = { attrs: Attr[]; unit: string; example?: string };
const EMPTY_ROWS = 5;

/**
 * Lưới khai mẫu kiểu Excel (A9): gõ trực tiếp, Enter xuống dòng, Tab sang ô; dán cả khối từ Excel/email vào bất kỳ ô nào.
 * Gửi đi dưới dạng văn bản Tab (cùng định dạng ô dán cũ) – máy chủ đọc và kiểm lại.
 */
export function SampleGrid({ attrs, unit, example }: Props) {
  const cols = [{ key: "_name", label: "Tên mẫu (nguyên văn khách khai)" }, ...attrs.map((a) => ({ key: a.key, label: a.label + (a.unit ? ` (${a.unit})` : ""), options: a.options })), { key: "_qty", label: `SL nhận (${unit})` }, { key: "_seal", label: "Số tem" }] as { key: string; label: string; options?: Attr["options"] }[];
  const blank = () => cols.map(() => "");
  const [rows, setRows] = useState<string[][]>(() => Array.from({ length: EMPTY_ROWS }, blank));
  const wrap = useRef<HTMLDivElement>(null);

  // Khi biểu mẫu gửi thành công và tự đặt lại → xóa lưới (tránh thêm trùng)
  useEffect(() => {
    const form = wrap.current?.closest("form");
    if (!form) return;
    const onReset = () => setRows(Array.from({ length: EMPTY_ROWS }, () => cols.map(() => "")));
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [cols.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const filled = rows.filter((r) => r[0].trim());
  const text = filled.map((r) => r.map((c) => c.replace(/[\t\r\n]/g, " ").trim()).join("\t")).join("\n");

  const set = (ri: number, ci: number, v: string) => setRows((rs) => rs.map((r, i) => (i === ri ? r.map((c, j) => (j === ci ? v : c)) : r)));
  const focus = (ri: number, ci: number) => wrap.current?.querySelector<HTMLElement>(`[data-cell="${ri}-${ci}"]`)?.focus();

  const paste = (e: React.ClipboardEvent, ri: number, ci: number) => {
    const t = e.clipboardData.getData("text");
    if (!/[\t\n]/.test(t.trim())) return;
    e.preventDefault();
    const grid = t.replace(/\r/g, "").replace(/\n+$/, "").split("\n").map((l) => l.split(/\t|;/));
    setRows((rs) => {
      const out = rs.map((r) => [...r]);
      while (out.length < ri + grid.length) out.push(blank());
      grid.forEach((line, i) => line.forEach((cell, j) => {
        const c = ci + j;
        if (c >= cols.length) return;
        const col = cols[c];
        const v = cell.trim();
        // Ô chọn: khớp theo giá trị hoặc nhãn
        out[ri + i][c] = col.options ? col.options.find((o) => o.value.toLowerCase() === v.toLowerCase() || o.label.toLowerCase() === v.toLowerCase() || o.label.toLowerCase().startsWith(v.toLowerCase()))?.value ?? v : v;
      }));
      return out;
    });
  };
  const key = (e: React.KeyboardEvent, ri: number, ci: number) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (ri === rows.length - 1) setRows((rs) => [...rs, blank()]);
      setTimeout(() => focus(ri + 1, ci), 0);
    } else if (e.key === "ArrowDown" && ri < rows.length - 1) { e.preventDefault(); focus(ri + 1, ci); }
    else if (e.key === "ArrowUp" && ri > 0) { e.preventDefault(); focus(ri - 1, ci); }
  };

  return (
    <div ref={wrap} style={{ display: "grid", gap: 8 }}>
      <input type="hidden" name="paste" value={text} />
      <div className="tbl-wrap"><table className="grid-entry">
        <thead><tr><th style={{ width: 28 }}>#</th>{cols.map((c) => <th key={c.key} className={c.key === "_qty" ? "num" : undefined}>{c.label}</th>)}<th style={{ width: 28 }}><span className="sr-only">Bỏ dòng</span></th></tr></thead>
        <tbody>{rows.map((r, ri) => (
          <tr key={ri}>
            <td className="sm muted">{ri + 1}</td>
            {cols.map((c, ci) => (
              <td key={c.key} style={{ padding: "3px 4px", minWidth: c.key === "_name" ? 260 : c.options ? 130 : 90 }}>
                {c.options ? (
                  <select data-cell={`${ri}-${ci}`} aria-label={`${c.label} dòng ${ri + 1}`} className="inp" style={{ height: 32 }} value={r[ci]} onChange={(e) => set(ri, ci, e.target.value)} onKeyDown={(e) => key(e, ri, ci)}>
                    <option value="">—</option>{c.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    {r[ci] && !c.options.some((o) => o.value === r[ci]) && <option value={r[ci]}>{r[ci]} (?)</option>}
                  </select>
                ) : (
                  <input data-cell={`${ri}-${ci}`} aria-label={`${c.label} dòng ${ri + 1}`} className={`inp${c.key === "_qty" ? " num" : ""}`} style={{ height: 32 }} value={r[ci]} inputMode={c.key === "_qty" ? "decimal" : undefined}
                    placeholder={ri === 0 && ci === 0 ? example : undefined} onChange={(e) => set(ri, ci, e.target.value)} onPaste={(e) => paste(e, ri, ci)} onKeyDown={(e) => key(e, ri, ci)} />
                )}
              </td>
            ))}
            <td>{r.some((c) => c) && <button type="button" className="btn ghost sm" aria-label={`Bỏ dòng ${ri + 1}`} onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((_, i) => i !== ri) : [blank()]))}>✕</button>}</td>
          </tr>
        ))}</tbody>
      </table></div>
      <div className="acts" style={{ alignItems: "center" }}>
        <button type="button" className="btn sm" onClick={() => setRows((rs) => [...rs, ...Array.from({ length: 5 }, blank)])}>＋ 5 dòng</button>
        <span className="sm muted">Enter xuống dòng · Tab sang ô · dán cả bảng từ Excel vào ô đầu tiên · mác gạch ghi 7,5 hoặc M75 đều được</span>
        <button type="submit" className="btn pri" style={{ marginLeft: "auto" }} disabled={!filled.length}>Thêm {filled.length || ""} mẫu</button>
      </div>
    </div>
  );
}
