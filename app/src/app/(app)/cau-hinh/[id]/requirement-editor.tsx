"use client";

import { useState } from "react";
import { ActionForm } from "@/components/action-form";
import type { RequirementSet, RequirementRule } from "@/engine/types";
import { saveRequirementAction } from "../actions";

const OP_LABEL: Record<RequirementRule["op"], string> = { ">=": "≥", "<=": "≤", ">": ">", "<": "<", between: "trong khoảng", "=": "=", envelope: "nằm trong bao" };
const str = (v: unknown) => (v == null ? "" : String(v).replace(".", ","));
const BY_LABEL: Record<string, string> = { mac: "Mác", cap_bt: "Cấp bê tông", co_hat: "Cỡ hạt", muc_dich: "Mục đích sử dụng", loai_cat: "Loại cát" };

/** Một dòng bảng ngưỡng: khóa · ngưỡng (hoặc cận dưới) · cận trên (nếu là khoảng) */
type Row = [string, string, string | null];
type EditRule = Omit<RequirementRule, "table"> & { rows?: Row[]; lo?: string; hi?: string; val?: string };

const toEdit = (r: RequirementRule): EditRule => ({
  ...r,
  rows: r.table ? Object.entries(r.table).map(([k, v]) => (Array.isArray(v) ? [str(k), str(v[0]), str(v[1])] : [str(k), str(v), null])) : undefined,
  val: str(r.value),
  lo: str(r.min),
  hi: str(r.max),
});
const fromEdit = (r: EditRule) => {
  const { rows, lo, hi, val, ...rest } = r;
  return {
    ...rest,
    value: r.op === "between" || rows ? undefined : val,
    min: r.op === "between" && !rows ? lo : undefined,
    max: r.op === "between" && !rows ? hi : undefined,
    table: rows ? Object.fromEntries(rows.filter(([k]) => k.trim()).map(([k, a, b]) => [k.replace(",", "."), b == null ? a : [a, b]])) : undefined,
  };
};

/** Sửa bảng mức yêu cầu như bảng tính – lưu thành bản nháp, không ảnh hưởng bản đang dùng */
export function RequirementEditor({ id, set, results, canEdit, status }: { id: string; set: RequirementSet; results: { key: string; label: string }[]; canEdit: boolean; status: string }) {
  const [rules, setRules] = useState(() => set.rules.map(toEdit));
  const [document, setDocument] = useState(set.document);
  const [editing, setEditing] = useState(false);
  const upd = (i: number, patch: Partial<EditRule>) => setRules((p) => p.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const setRow = (i: number, j: number, col: 0 | 1 | 2, v: string) => setRules((p) => p.map((r, x) => (x === i ? { ...r, rows: r.rows!.map((row, y) => (y === j ? (row.map((c, z) => (z === col ? v : c)) as Row) : row)) } : r)));
  const content = JSON.stringify({ name: set.name, document, rules: rules.map(fromEdit) });
  const ro = !editing;
  const resultLabel = (k: string) => results.find((r) => r.key === k)?.label ?? k;
  const cell = (label: string, value: string, onChange: (v: string) => void) => (
    <td style={{ padding: "4px 6px" }}><input aria-label={label} className="inp num" style={{ height: 30, width: 90 }} value={value} readOnly={ro} onChange={(e) => onChange(e.target.value)} /></td>
  );

  return (
    <ActionForm action={saveRequirementAction} className="">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="content" value={content} />
      <div className="card-b" style={{ display: "grid", gap: 12 }}>
        <div className="field"><label htmlFor="doc">Căn cứ văn bản</label><input id="doc" className="inp" value={document} readOnly={ro} onChange={(e) => setDocument(e.target.value)} /></div>
        {rules.map((r, i) => {
          const byLabel = r.by ? BY_LABEL[r.by] ?? r.by : "";
          const ranged = r.rows?.some((x) => x[2] != null);
          return (
            <div key={r.key} className="perm-grp">
              <div className="acts" style={{ alignItems: "baseline" }}>
                <b style={{ fontWeight: 600 }}>{r.label}</b>
                <span className="sm muted">so <span className="mono">{resultLabel(r.result)}</span> {OP_LABEL[r.op]}{r.op !== "envelope" ? " ngưỡng" : ""}{r.by ? ` theo ${byLabel.toLowerCase()}` : ""}{r.printAll ? " · chưa khai thì in đủ các mức" : ""}</span>
              </div>
              {r.op === "envelope" ? (
                <div className="tbl-wrap">
                  <table style={{ width: "auto" }}>
                    <thead><tr><th>{byLabel}</th><th>Sàng (mm) → sót tích lũy cho phép (%)</th></tr></thead>
                    <tbody>{Object.entries(r.envelope ?? {}).map(([k, env]) => (
                      <tr key={k}><td className="mono">{k}</td><td className="wrap sm">{Object.entries(env).map(([s, [a, b]]) => `${s}: ${str(a)}–${str(b)}`).join(" · ")}</td></tr>
                    ))}</tbody>
                  </table>
                  <span className="hint">Bao cấp phối sửa qua tệp cấu hình (nhiều số) – liên hệ người phụ trách phần mềm.</span>
                </div>
              ) : r.rows ? (
                <div className="tbl-wrap">
                  <table style={{ width: "auto" }}>
                    <thead><tr><th>{byLabel}</th><th className="num">{ranged ? "Từ" : "Ngưỡng"}</th>{ranged && <th className="num">Đến</th>}{!ro && <th />}</tr></thead>
                    <tbody>
                      {r.rows.map(([k, a, b], j) => (
                        <tr key={j}>
                          {cell(`${r.label} – ${byLabel} dòng ${j + 1}`, k, (v) => setRow(i, j, 0, v))}
                          {cell(`${r.label} – ngưỡng ${k}`, a, (v) => setRow(i, j, 1, v))}
                          {ranged && cell(`${r.label} – cận trên ${k}`, b ?? "", (v) => setRow(i, j, 2, v))}
                          {!ro && <td><button type="button" className="btn ghost sm" onClick={() => upd(i, { rows: r.rows!.filter((_, y) => y !== j) })} aria-label={`Bỏ dòng ${k}`}>Bỏ</button></td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!ro && <button type="button" className="btn ghost sm" onClick={() => upd(i, { rows: [...r.rows!, ["", "", ranged ? "" : null]] })}>+ Thêm dòng</button>}
                </div>
              ) : r.op === "between" ? (
                <div className="acts">
                  <span className="sm">từ</span>
                  <input aria-label={`${r.label} – cận dưới`} className="inp num" style={{ width: 100, height: 32 }} value={r.lo} readOnly={ro} onChange={(e) => upd(i, { lo: e.target.value })} />
                  <span className="sm">đến</span>
                  <input aria-label={`${r.label} – cận trên`} className="inp num" style={{ width: 100, height: 32 }} value={r.hi} readOnly={ro} onChange={(e) => upd(i, { hi: e.target.value })} />
                </div>
              ) : (
                <div className="acts">
                  <span className="sm">{OP_LABEL[r.op]}</span>
                  <input aria-label={`${r.label} – ngưỡng`} className="inp num" style={{ width: 110, height: 32 }} value={r.val} readOnly={ro} onChange={(e) => upd(i, { val: e.target.value })} />
                </div>
              )}
              <span className="sm muted">In trên phiếu: “{r.print.replace("{v}", "…").replace("{min}", "…").replace("{max}", "…")}”</span>
            </div>
          );
        })}
        {canEdit && !editing && <div className="acts"><button type="button" className="btn" onClick={() => setEditing(true)}>{status === "nhap" ? "Sửa bản nháp" : "Sửa → tạo bản mới"}</button></div>}
        {editing && (
          <>
            <div className="field"><label htmlFor="changeNote">Lý do / căn cứ thay đổi</label><input id="changeNote" name="changeNote" className="inp" required placeholder="Ví dụ: theo QCVN 16:2026/BXD Bảng 3, hiệu lực 01/01/2027" /></div>
            <div className="acts">
              <button type="submit" className="btn pri">Lưu bản nháp</button>
              <button type="button" className="btn ghost" onClick={() => { setEditing(false); setRules(set.rules.map(toEdit)); setDocument(set.document); }}>Hủy</button>
            </div>
            <span className="hint">Lưu xong, phần mềm chạy lại toàn bộ ca kiểm tra của các biểu mẫu dùng bộ này; bản đang dùng giữ nguyên đến khi bản mới được duyệt.</span>
          </>
        )}
      </div>
    </ActionForm>
  );
}
