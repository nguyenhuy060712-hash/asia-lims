"use client";

import { useState } from "react";
import { ActionForm } from "@/components/action-form";
import type { RequirementSet, RequirementRule } from "@/engine/types";
import { saveRequirementAction } from "../actions";

const OP_LABEL: Record<RequirementRule["op"], string> = { ">=": "≥", "<=": "≤", ">": ">", "<": "<", between: "trong khoảng", "=": "=" };
const str = (v: unknown) => (v == null ? "" : String(v).replace(".", ","));

/** Sửa bảng mức yêu cầu như bảng tính – lưu thành bản nháp, không ảnh hưởng bản đang dùng */
export function RequirementEditor({ id, set, results, canEdit, status }: { id: string; set: RequirementSet; results: { key: string; label: string }[]; canEdit: boolean; status: string }) {
  const [rules, setRules] = useState(() => set.rules.map((r) => ({ ...r, table: r.table ? Object.entries(r.table).map(([k, v]) => [str(k), str(v)] as [string, string]) : undefined })));
  const [document, setDocument] = useState(set.document);
  const [editing, setEditing] = useState(false);
  const upd = (i: number, patch: Partial<(typeof rules)[number]>) => setRules((p) => p.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const content = JSON.stringify({
    name: set.name,
    document,
    rules: rules.map((r) => ({ ...r, table: r.table ? Object.fromEntries(r.table.filter(([k]) => k.trim()).map(([k, v]) => [k.replace(",", "."), v])) : undefined })),
  });
  const ro = !editing;
  const resultLabel = (k: string) => results.find((r) => r.key === k)?.label ?? k;

  return (
    <ActionForm action={saveRequirementAction} className="">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="content" value={content} />
      <div className="card-b" style={{ display: "grid", gap: 12 }}>
        <div className="field"><label htmlFor="doc">Căn cứ văn bản</label><input id="doc" className="inp" value={document} readOnly={ro} onChange={(e) => setDocument(e.target.value)} /></div>
        {rules.map((r, i) => (
          <div key={r.key} className="perm-grp">
            <div className="acts" style={{ alignItems: "baseline" }}>
              <b style={{ fontWeight: 600 }}>{r.label}</b>
              <span className="sm muted">so <span className="mono">{resultLabel(r.result)}</span> {OP_LABEL[r.op]} ngưỡng{r.by ? ` theo ${r.by === "mac" ? "mác" : r.by}` : ""} · in: “{r.print.replace("{v}", "…")}”</span>
            </div>
            {r.table ? (
              <div className="tbl-wrap">
                <table style={{ width: "auto" }}>
                  <thead><tr><th>{r.by === "mac" ? "Mác" : r.by}</th><th className="num">Ngưỡng</th>{!ro && <th />}</tr></thead>
                  <tbody>
                    {r.table.map(([k, v], j) => (
                      <tr key={j}>
                        <td style={{ padding: "4px 6px" }}><input aria-label={`${r.label} – mác dòng ${j + 1}`} className="inp num" style={{ height: 30, width: 90 }} value={k} readOnly={ro} onChange={(e) => upd(i, { table: r.table!.map((x, y) => (y === j ? [e.target.value, x[1]] : x)) })} /></td>
                        <td style={{ padding: "4px 6px" }}><input aria-label={`${r.label} – ngưỡng mác ${k}`} className="inp num" style={{ height: 30, width: 90 }} value={v} readOnly={ro} onChange={(e) => upd(i, { table: r.table!.map((x, y) => (y === j ? [x[0], e.target.value] : x)) })} /></td>
                        {!ro && <td><button type="button" className="btn ghost sm" onClick={() => upd(i, { table: r.table!.filter((_, y) => y !== j) })} aria-label={`Bỏ dòng mác ${k}`}>Bỏ</button></td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!ro && <button type="button" className="btn ghost sm" onClick={() => upd(i, { table: [...r.table!, ["", ""]] })}>+ Thêm mác</button>}
              </div>
            ) : (
              <div className="acts">
                <span className="sm">{OP_LABEL[r.op]}</span>
                <input aria-label={`${r.label} – ngưỡng`} className="inp num" style={{ width: 110, height: 32 }} value={str(r.value)} readOnly={ro} onChange={(e) => upd(i, { value: e.target.value })} />
              </div>
            )}
          </div>
        ))}
        {canEdit && !editing && <div className="acts"><button type="button" className="btn" onClick={() => setEditing(true)}>{status === "nhap" ? "Sửa bản nháp" : "Sửa → tạo bản mới"}</button></div>}
        {editing && (
          <>
            <div className="field"><label htmlFor="changeNote">Lý do / căn cứ thay đổi</label><input id="changeNote" name="changeNote" className="inp" required placeholder="Ví dụ: theo QCVN 16:2026/BXD Bảng 3, hiệu lực 01/01/2027" /></div>
            <div className="acts">
              <button type="submit" className="btn pri">Lưu bản nháp</button>
              <button type="button" className="btn ghost" onClick={() => { setEditing(false); setRules(set.rules.map((r) => ({ ...r, table: r.table ? Object.entries(r.table).map(([k, v]) => [str(k), str(v)] as [string, string]) : undefined }))); setDocument(set.document); }}>Hủy</button>
            </div>
            <span className="hint">Lưu xong, phần mềm chạy lại toàn bộ ca kiểm tra của các biểu mẫu dùng bộ này; bản đang dùng giữ nguyên đến khi bản mới được duyệt.</span>
          </>
        )}
      </div>
    </ActionForm>
  );
}
