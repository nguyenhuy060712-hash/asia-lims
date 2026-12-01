"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { parseVN, vnNumberProblem } from "@/lib/vn-number";
import { useRouter } from "next/navigation";
import { rowLabelsOf, runForm, type RunOut } from "@/engine/run";
import type { FormSpec, LookupTable, RequirementSet } from "@/engine/types";
import type { StoredResult } from "@/lib/lab-core";
import { prepNoteAction, saveDataAction } from "../actions";

export type EntryItem = {
  id: string;
  code: string;
  name: string;
  attrs: Record<string, string | number>;
  attrText: string;
  allocation: string | null;
  attempt: number;
  status: string;
  formConfigId: string | null;
  reqConfigId: string | null;
  inputs: Record<string, unknown> | null;
  result: StoredResult | null;
  paramName: string;
  paramUnit: string;
  decisionRule: string;
  reviewNote: string | null; // soát xét trả lại: lý do để TNV sửa
  /** Bước chuẩn bị theo tiêu chuẩn (sấy, ngâm, dưỡng hộ…) + ghi chú thực tế – Tài liệu 12: chỉ ghi lại, không bấm giờ */
  prep: { label: string; note: string }[];
};
type Props = {
  sessionId: string; open: boolean; items: EntryItem[]; forms: Record<string, FormSpec>; reqs: Record<string, RequirementSet>; tables: Record<string, LookupTable>;
  /** Thao tác phụ theo từng việc do máy chủ dựng sẵn (Không thử được, Bỏ ra khỏi mẻ) */
  extras?: Record<string, React.ReactNode>;
  /** Người có quyền "Làm trọn quy trình": mẻ xong thì đi thẳng sang Tự kiểm (M14) */
  nextHref?: string | null;
};
const ALL_DONE = "lims-xong-tat-ca";

const parse = (v: string) => parseVN(v);
const show = (v: string | null | undefined) => (v == null ? "—" : Number(v).toLocaleString("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
/* Nháp tạm trên máy (A10): mất mạng không mất số – lưu trong trình duyệt tới khi máy chủ nhận */
const draftKey = (id: string) => `lims-nhap-tam-${id}`;
const readDraft = (id: string) => { try { return localStorage.getItem(draftKey(id)); } catch { return null; } };
const writeDraft = (id: string, v: unknown) => { try { localStorage.setItem(draftKey(id), JSON.stringify({ v, at: Date.now() })); } catch { /* bộ nhớ đầy/chặn */ } };
const clearDraft = (id: string) => { try { localStorage.removeItem(draftKey(id)); } catch { /* bỏ qua */ } };
const toStr = (v: unknown) => (v == null ? "" : typeof v === "number" ? String(v).replace(".", ",") : String(v));

export function SessionEntry(p: Props) {
  const done = p.items.filter((i) => i.status === "da_nhap" || i.status === "thu_lai").length;
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="sm muted">Tab/Enter để sang ô · số kiểu 78,96 hoặc 78.96 đều được · dán cả cột/khối số từ máy thử hoặc Excel vào ô đầu · tự lưu khi rời ô</div>
      {p.items.map((it) => <Card key={it.id} it={it} {...p} />)}
      {p.open && p.items.length > 0 && (
        <section className="card card-b acts" style={{ alignItems: "center", position: "sticky", bottom: 8, zIndex: 5, boxShadow: "var(--shadow)" }}>
          <b>Xong {done}/{p.items.length}</b>
          <span className="sm muted">Mẻ tự đóng khi mọi việc đã Xong hoặc bị bỏ ra.</span>
          {done < p.items.length && <button type="button" className="btn pri" data-primary style={{ marginLeft: "auto" }} onClick={() => window.dispatchEvent(new Event(ALL_DONE))}>Xong tất cả mẫu đủ số ✓</button>}
        </section>
      )}
    </div>
  );
}

function Card({ it, sessionId, open, forms, reqs, tables, extras, nextHref }: Props & { it: EntryItem }) {
  const spec = it.formConfigId ? forms[it.formConfigId] : null;
  const labels = spec ? rowLabelsOf(spec, it.attrs) ?? [] : [];
  const init = () => {
    const v: Record<string, string | string[]> = {};
    for (const f of spec?.inputs ?? []) {
      const src = it.inputs?.[f.key];
      v[f.key] = f.perRow ? labels.map((_, i) => toStr(Array.isArray(src) ? src[i] : "")) : toStr(src);
    }
    return v;
  };
  const [vals, setVals] = useState(init);
  // Bản nháp còn trên máy từ lần trước (chưa gửi được) – hỏi người dùng có khôi phục không
  const [draftHandled, setDraftHandled] = useState(false);
  const [stored, setStored] = useState<{ v: Record<string, string | string[]>; at: number } | null>(null);
  useEffect(() => {
    // Chỉ đọc được bộ nhớ trình duyệt sau khi trang đã chạy trên máy người dùng
    const raw = readDraft(it.id);
    if (!raw) return;
    try {
      const d = JSON.parse(raw) as { v: Record<string, string | string[]>; at: number };
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (JSON.stringify(d.v) !== JSON.stringify(init())) setStored(d);
    } catch { /* hỏng thì bỏ qua */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [it.id]);
  const [direct, setDirect] = useState(String((it.result?.direct && it.result.results[0]?.published) || ""));
  const [status, setStatus] = useState(it.status);
  const [server, setServer] = useState<StoredResult | null>(it.result);
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const dirty = useRef(false);
  // Đang gửi "Xong" – chặn gửi trùng; KHÔNG chặn vì lần lưu nháp khi rời ô (bấm "Xong tất cả" ngay sau khi gõ ô cuối)
  const finalSending = useRef(false);
  const [finalBusy, setFinalBusy] = useState(false);
  // K10: mẫu đã "Xong" thì khóa; muốn sửa phải ghi lý do (máy chủ lưu lại bản trước)
  const [editReason, setEditReason] = useState<string | null>(null);
  const [reasonDraft, setReasonDraft] = useState<string | null>(null);
  const locked = !open || status === "thu_lai" || (status === "da_nhap" && editReason == null);

  const payload = () => {
    const out: Record<string, (number | null)[] | number | string | null> = {};
    for (const f of spec?.inputs ?? []) {
      const raw = vals[f.key];
      if (Array.isArray(raw)) out[f.key] = raw.map((x) => { const n = parse(x); return n == null || Number.isNaN(n) ? null : n; });
      else if (f.kind === "chon" || f.kind === "chu") out[f.key] = raw || null;
      else { const n = parse(raw); out[f.key] = n == null || Number.isNaN(n) ? null : n; }
    }
    return out;
  };
  const bad = useMemo(() => {
    const b: string[] = [];
    for (const f of spec?.inputs ?? []) {
      const raw = vals[f.key];
      if (f.kind === "chon" || f.kind === "chu") continue;
      (Array.isArray(raw) ? raw : [raw]).forEach((x, i) => { const pr = vnNumberProblem(x); if (pr) b.push(`${f.label}${Array.isArray(raw) ? ` (${spec?.rows.label.toLowerCase()} ${i + 1})` : ""}: ${pr}`); });
    }
    return b;
  }, [vals, spec]);
  const local: RunOut | null = useMemo(() => {
    if (!spec) return null;
    try {
      return runForm(spec, { sample: it.attrs, inputs: payload() }, { requirements: it.reqConfigId ? reqs[it.reqConfigId] : null, tables, decisionRule: it.decisionRule === "gia_tri_day_du" ? "gia_tri_day_du" : "gia_tri_cong_bo" });
    } catch { return null; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vals, spec]);

  // Có mạng trở lại → tự gửi phần chưa lưu
  useEffect(() => {
    const on = () => { if (dirty.current && !locked) save(false); };
    window.addEventListener("online", on);
    return () => window.removeEventListener("online", on);
  });

  function save(final: boolean) {
    if (bad.length) { setMsg({ error: bad[0] }); return; }
    if (final) { finalSending.current = true; setFinalBusy(true); }
    start(async () => {
      let r: Awaited<ReturnType<typeof saveDataAction>>;
      try {
        r = await saveDataAction({ assignmentId: it.id, sessionId, inputs: payload(), final, direct: spec ? null : { value: direct, unit: it.paramUnit }, reason: editReason });
      } catch {
        if (final) { finalSending.current = false; setFinalBusy(false); }
        setMsg({ error: "Không gửi được lên máy chủ (mất mạng?). Số liệu vẫn giữ tạm trên máy này – có mạng sẽ tự gửi, hoặc bấm lại." });
        return;
      }
      if (final) { finalSending.current = false; setFinalBusy(false); }
      if ("error" in r) { setMsg({ error: r.error }); return; }
      dirty.current = false;
      clearDraft(it.id);
      setServer(r.stored);
      setStatus(r.status);
      if (final) { setEditReason(null); if (r.closed && nextHref) router.push(nextHref); else router.refresh(); }
      setMsg({ ok: final ? (r.status === "thu_lai" ? (r.spareShort ? "Phải thử lại – ⚠ KHÔNG ĐỦ mẫu dự phòng: báo tiếp nhận/khách gửi bổ sung (đã tạo lần thử mới)." : "Phải thử lại – đã tạo lần thử mới với mẫu dự phòng (xem Việc của tôi).") : r.closed ? "Đã xong – mẻ đã đủ, tự đóng." : "Đã xong – chờ kiểm.") : "Đã lưu nháp." });
    });
  }
  const blur = () => { if (dirty.current && !locked) save(false); };
  // "Xong tất cả mẫu đủ số": chỉ mẫu đủ số liệu, không lỗi, không cờ chặn
  useEffect(() => {
    const on = () => {
      if (locked || finalSending.current || bad.length) return;
      const ready = spec ? !!local?.complete && !local.errors.length && !local.flags.some((f) => f.level === "chan" && f.code !== "THU_LAI") : direct.trim() !== "";
      if (ready) save(true);
    };
    window.addEventListener(ALL_DONE, on);
    return () => window.removeEventListener(ALL_DONE, on);
  });
  const set = (k: string, i: number | null, x: string) => {
    dirty.current = true;
    setVals((v) => { const nv = { ...v, [k]: i == null ? x : (v[k] as string[]).map((y, j) => (j === i ? x : y)) }; writeDraft(it.id, nv); return nv; });
  };
  // Dán khối từ máy thử / Excel: nhiều dòng → điền xuống; nhiều cột (Tab) → điền sang phải
  const pasteBlock = (e: React.ClipboardEvent<HTMLInputElement>, fi: number, i: number) => {
    const text = e.clipboardData.getData("text");
    if (!/[\r\n\t]/.test(text.trim())) return;
    e.preventDefault();
    const grid = text.replace(/\r/g, "").trim().split("\n").map((r) => r.split("\t"));
    const cols = (spec?.inputs ?? []).filter((f) => f.perRow);
    dirty.current = true;
    setVals((v) => {
      const nv = { ...v };
      grid.forEach((row, r) => row.forEach((cell, c) => {
        const f = cols[fi + c];
        if (!f || i + r >= labels.length) return;
        const arr = [...(nv[f.key] as string[])];
        arr[i + r] = cell.trim();
        nv[f.key] = arr;
      }));
      writeDraft(it.id, nv);
      return nv;
    });
    setMsg({ ok: `Đã dán ${grid.length} dòng × ${grid[0].length} cột – kiểm tra rồi bấm Xong.` });
  };
  const out = local ?? null;
  const rowFields = spec?.inputs.filter((f) => f.perRow) ?? [];
  const oneFields = spec?.inputs.filter((f) => !f.perRow) ?? [];
  const shown = spec?.formulas.filter((f) => f.perRow || f.series) ?? [];
  const isDone = status === "da_nhap";

  return (
    <section className="card" style={isDone ? { borderColor: "color-mix(in srgb, var(--ok) 50%, var(--line))" } : status === "thu_lai" ? { borderColor: "var(--warn)" } : undefined}>
      <div className="card-h">
        <h2 className="mono" style={{ fontSize: 15 }}>{it.code}</h2>
        <span className="sm muted">{it.attrText}{it.allocation ? ` · ${it.allocation}` : ""}</span>
        {it.attempt > 1 && <span className="st t-red"><b aria-hidden="true">⚠</b>Thử lại lần {it.attempt}</span>}
        <span className="r">{isDone ? <span className="st t-yellow"><b aria-hidden="true">◆</b>Xong – chờ kiểm</span> : status === "thu_lai" ? <span className="st t-red"><b aria-hidden="true">⚠</b>Phải thử lại</span> : <span className="st t-blue"><b aria-hidden="true">▲</b>Đang nhập</span>}</span>
      </div>
      {stored && !draftHandled && !locked && (
        <div className="banner warn" style={{ margin: "10px 16px 0" }}>
          <b>Còn số liệu chưa gửi trên máy này</b>
          <span>(ghi lúc {new Date(stored.at).toLocaleString("vi-VN")}).</span>
          <button type="button" className="btn sm pri" onClick={() => { setVals(stored.v); dirty.current = true; setDraftHandled(true); setMsg({ ok: "Đã khôi phục – kiểm tra rồi bấm Xong (hoặc rời ô để lưu nháp)." }); }}>Khôi phục</button>
          <button type="button" className="btn sm" onClick={() => { clearDraft(it.id); setDraftHandled(true); }}>Bỏ</button>
        </div>
      )}
      {it.reviewNote && <div className="banner bad" style={{ margin: "10px 16px 0" }}><b>Người kiểm trả lại:</b><span>{it.reviewNote}</span></div>}
      <div className="card-b sm muted" style={{ paddingBottom: 0 }}>{it.name}</div>
      {it.prep.length > 0 && <PrepNotes it={it} locked={locked || !open} />}
      {!spec ? (
        <div className="card-b acts" style={{ alignItems: "flex-end" }}>
          <div className="field" style={{ width: 260 }}><label htmlFor={`d-${it.id}`}>Kết quả {it.paramName} ({it.paramUnit})</label><input id={`d-${it.id}`} className="inp" value={direct} disabled={locked} onChange={(e) => { dirty.current = true; setDirect(e.target.value); }} onBlur={blur} /></div>
          <span className="badge warn">Chưa có biểu mẫu tính – kiểm kỹ</span>
        </div>
      ) : (
        <>
          {oneFields.length > 0 && (
            <div className="card-b acts" style={{ alignItems: "flex-end" }}>
              {oneFields.map((f) => (
                <div className="field" key={f.key} style={{ width: 170 }}>
                  <label htmlFor={`${it.id}-${f.key}`}>{f.label}{f.unit ? ` (${f.unit})` : ""}</label>
                  {f.kind === "chon" ? <select id={`${it.id}-${f.key}`} className="inp" value={vals[f.key] as string} disabled={locked} onChange={(e) => set(f.key, null, e.target.value)} onBlur={blur}><option value="">—</option>{f.options?.map((o) => <option key={o}>{o}</option>)}</select>
                    : <input id={`${it.id}-${f.key}`} className="inp num" inputMode="decimal" value={vals[f.key] as string} disabled={locked} onChange={(e) => set(f.key, null, e.target.value)} onBlur={blur} />}
                </div>
              ))}
            </div>
          )}
          {rowFields.length > 0 && (
            <div className="tbl-wrap"><table className="calc">
              <thead><tr><th>{spec.rows.label}</th>{rowFields.map((f) => <th key={f.key} className="num">{f.label}{f.unit ? <span className="muted"> ({f.unit})</span> : null}</th>)}{shown.map((f) => <th key={f.key} className="num calc-out">{f.label ?? f.key}{f.unit ? <span className="muted"> ({f.unit})</span> : null}</th>)}</tr></thead>
              <tbody>{labels.map((l, i) => {
                const rej = out?.rejected.includes(i);
                const k01 = out?.flags.some((f) => f.code === "K01" && f.row === i);
                return (
                  <tr key={l} style={rej && !out?.retest ? { textDecoration: "line-through", color: "var(--fg-3)" } : undefined}>
                    <td className="sm">{l}{rej && <span className={`badge ${out?.retest ? "bad" : "warn"}`} style={{ marginLeft: 6, textDecoration: "none" }}>{out?.retest ? "Lệch" : "Loại"}</span>}</td>
                    {rowFields.map((f, fi) => (
                      <td key={f.key} className="num" style={{ padding: "4px 6px" }}>
                        <input onPaste={(e) => pasteBlock(e, fi, i)} aria-label={`${it.code} ${f.label} ${spec.rows.label} ${l}`} className="inp num" style={{ height: 32, width: 78, textAlign: "right", borderColor: k01 ? "var(--bad)" : undefined }} inputMode="decimal"
                          value={(vals[f.key] as string[])[i]} disabled={locked} onChange={(e) => set(f.key, i, e.target.value)} onBlur={blur} />
                      </td>
                    ))}
                    {shown.map((f) => <td key={f.key} className="num calc-out">{show(out?.rows[f.key]?.[i])}</td>)}
                  </tr>
                );
              })}</tbody>
            </table></div>
          )}
        </>
      )}
      <div className="card-b" style={{ display: "grid", gap: 8, borderTop: "1px solid var(--line)" }}>
        {out?.flags.filter((f) => f.level === "chan").map((f, i) => <div key={i} className="banner bad" style={{ margin: 0 }}><b>⛔</b><span>{f.message}</span></div>)}
        {out?.flags.filter((f) => f.level !== "chan").map((f, i) => <div key={i} className={`banner ${f.level === "canh_bao" ? "warn" : "info"}`} style={{ margin: 0 }}><span>{f.message}</span></div>)}
        {out?.errors.map((e, i) => <div key={i} className="banner warn" style={{ margin: 0 }}><span>{e}</span></div>)}
        {out && out.results.length > 0 && (
          <div className="acts" style={{ gap: 18 }}>
            {out.results.map((r) => {
              const ch = out.checks.filter((c) => c.result === r.key);
              return (
                <div key={r.key}>
                  <div className="sm muted">{r.label}</div>
                  <b style={{ fontSize: 18 }}>{r.values ? r.values.join(" · ") : r.published}</b> <span className="sm">{r.unit}</span>
                  {ch.map((c) => <div key={c.key} className="sm">{c.rows ? c.print : `YC ${c.print}`} {c.pass === null ? <span className="badge warn">{c.reason ? "chưa so" : ""}</span> : c.pass ? <span className="badge ok">✓</span> : <span className="badge bad">✗</span>}</div>)}
                </div>
              );
            })}
          </div>
        )}
        <div className="acts" style={{ alignItems: "center" }}>
          {msg?.error && <span className="err" role="alert">{msg.error}</span>}
          {msg?.ok && <span className="okmsg" role="status">{msg.ok}</span>}
          {pending && <span className="sm muted">Đang lưu…</span>}
          {!locked && <button type="button" className="btn pri" style={{ marginLeft: "auto" }} disabled={finalBusy} onClick={() => save(true)}>{editReason != null ? "Lưu sửa & xong ✓" : "Xong ✓"}</button>}
          {open && isDone && editReason == null && reasonDraft == null && <button type="button" className="btn" style={{ marginLeft: "auto" }} onClick={() => setReasonDraft("")}>Sửa số liệu…</button>}
        </div>
        {open && isDone && editReason == null && reasonDraft != null && (
          <div className="acts" style={{ alignItems: "flex-end" }}>
            <div className="field" style={{ flex: 1, minWidth: 240 }}>
              <label htmlFor={`rs-${it.id}`}>Lý do sửa số liệu đã chốt (bắt buộc – lưu vào lịch sử, số cũ vẫn giữ)</label>
              <input id={`rs-${it.id}`} className="inp" autoFocus value={reasonDraft} onChange={(e) => setReasonDraft(e.target.value)} placeholder="Ví dụ: chép nhầm số từ phiếu giấy dòng viên 3" />
            </div>
            <button type="button" className="btn pri" disabled={reasonDraft.trim().length < 5} onClick={() => { setEditReason(reasonDraft.trim()); setReasonDraft(null); setMsg({ ok: "Đã mở sửa – sửa xong bấm “Lưu sửa & xong”." }); }}>Mở sửa</button>
            <button type="button" className="btn" onClick={() => setReasonDraft(null)}>Thôi</button>
          </div>
        )}
        {editReason != null && <div className="sm muted">Đang sửa – lý do: {editReason}</div>}
        {open && !isDone && status !== "thu_lai" && extras?.[it.id]}
        {server && isDone && server.results.length > 0 && <div className="sm muted">Máy chủ đã tính: {server.results.map((r) => `${r.label} ${r.published}`).join(" · ")}{server.configVersion ? ` (biểu mẫu phiên bản ${server.configVersion})` : ""}</div>}
      </div>
    </section>
  );
}

/** Ghi chú chuẩn bị: hiện yêu cầu theo tiêu chuẩn, người làm ghi thực tế (không bắt buộc) – tự lưu khi rời ô */
function PrepNotes({ it, locked }: { it: EntryItem; locked: boolean }) {
  const [notes, setNotes] = useState(() => it.prep.map((x) => x.note));
  const [state, setState] = useState<"" | "dang" | "ok" | string>("");
  const [, start] = useTransition();
  const saved = useRef(it.prep.map((x) => x.note).join("\u0001"));
  function save() {
    const key = notes.join("\u0001");
    if (key === saved.current) return;
    setState("dang");
    start(async () => {
      const r = await prepNoteAction({ assignmentId: it.id, notes });
      if ("error" in r) setState(r.error);
      else { saved.current = key; setState("ok"); }
    });
  }
  return (
    <div className="card-b" style={{ display: "grid", gap: 6, paddingBottom: 0 }}>
      {it.prep.map((x, i) => (
        <div key={i} className="acts" style={{ gap: 8, alignItems: "center" }}>
          <label htmlFor={`pp-${it.id}-${i}`} className="sm" style={{ minWidth: 220 }}><span className="muted">Chuẩn bị:</span> {x.label}</label>
          <input id={`pp-${it.id}-${i}`} className="inp" style={{ flex: 1, minWidth: 200, height: 34 }} value={notes[i] ?? ""} disabled={locked} maxLength={300}
            placeholder="Ghi thực tế (không bắt buộc), ví dụ: sấy từ 8h ngày 28/11, đủ 24 giờ, 105 °C"
            onChange={(e) => setNotes((n) => n.map((v, j) => (j === i ? e.target.value : v)))} onBlur={save} />
        </div>
      ))}
      {state === "dang" ? <span className="sm muted">Đang lưu ghi chú…</span> : state === "ok" ? <span className="sm" style={{ color: "var(--ok)" }}>✓ Đã lưu ghi chú chuẩn bị</span> : state ? <span className="err" style={{ margin: 0 }}>{state}</span> : null}
    </div>
  );
}
