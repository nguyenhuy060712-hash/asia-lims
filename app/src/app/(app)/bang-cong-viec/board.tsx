"use client";
/**
 * Bảng công việc (M6) – phần chạy trên trình duyệt: kéo thả bằng chuột, ngón tay (Pointer Events) và bàn phím
 * (Space nhấc thẻ · ←/→ chọn cột · Enter thả · Esc bỏ). Không cần thư viện ngoài.
 * Kéo không hợp lệ → thẻ bật về + lý do (kiểm ngay ở trình duyệt bằng moveCheck, máy chủ kiểm lại).
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { BOARD_COLS, moveCheck, type ColKey } from "@/lib/board-rules";
import type { PauseInfo } from "@/lib/lab-core";
import { ActionForm } from "@/components/action-form";
import { moveCardAction } from "./actions";
import { assignAction, startBatchAction } from "../phien-thu/actions";
import { checkAction } from "../ket-qua/workflow-actions";

type St = { name: string; hours?: number; days?: number; startedAt?: string | null; doneAt?: string | null };
export type Card = {
  id: string; col: ColKey; status: string; sampleId: string; sampleCode: string; requestId: string; reqNo: string; cust: string; param: string;
  tech: string | null; techId: string | null; absent: boolean; due: string | null; late: "xanh" | "cam" | "do" | null; priority: string; attempt: number; reviewNote: string | null;
  pause: PauseInfo | null; outsourced: boolean; stages: St[]; enteredBy: string | null;
};
export type Col = { key: ColKey; label: string; sym: string; tone: string; total: number; cards: Card[] };

const fmt = (d: string | null) => (d ? `${d.slice(8, 10)}/${d.slice(5, 7)}` : "");
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(-2).map((w) => w[0]).join("").toUpperCase();
/** Viền màu theo mẫu: thẻ cùng mẫu cùng màu */
const hue = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };

export function Board({ cols, me, perms, staff, back, group, moreHref }: {
  cols: Col[]; me: string; perms: string[]; staff: { id: string; name: string }[]; back: string; group: boolean; moreHref: Record<string, string>;
}) {
  const router = useRouter();
  const permSet = useMemo(() => new Set(perms), [perms]);
  const all = useMemo(() => cols.flatMap((c) => c.cards), [cols]);
  const [sel, setSel] = useState<string[]>([]);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [bounce, setBounce] = useState<string | null>(null);
  const [held, setHeld] = useState<{ id: string; target: ColKey } | null>(null);
  const [over, setOver] = useState<ColKey | null>(null);
  const [pending, start] = useTransition();
  const drag = useRef<{ id: string; x: number; y: number; ghost: HTMLElement | null; el: HTMLElement } | null>(null);
  const dragged = useRef(false);
  const has = (p: string) => permSet.has(p);

  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(null), 8000); return () => clearTimeout(t); }, [msg]);

  function drop(id: string, to: ColKey) {
    const c = all.find((x) => x.id === id);
    if (!c || c.col === to) return;
    const chk = moveCheck(c, to, { userId: me, perms: permSet });
    if (!chk.ok) { reject(id, chk.reason); return; }
    start(async () => {
      const r = await moveCardAction(id, to, back);
      if (r.error) reject(id, r.error);
      else if (r.href) router.push(r.href, { scroll: false });
      else { setMsg({ kind: "ok", text: `${c.sampleCode} · ${c.param}: ${r.ok}` }); router.refresh(); }
    });
  }
  function reject(id: string, reason: string) {
    setBounce(id);
    setTimeout(() => setBounce(null), 600);
    setMsg({ kind: "err", text: reason });
  }

  /* ===== Kéo bằng chuột / ngón tay ===== */
  function onPointerDown(e: React.PointerEvent<HTMLElement>, id: string) {
    if ((e.target as HTMLElement).closest("a,input,button,label")) return;
    if (e.button !== 0) return;
    dragged.current = false;
    drag.current = { id, x: e.clientX, y: e.clientY, ghost: null, el: e.currentTarget };
  }
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      if (!d.ghost) {
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return;
        const g = d.el.cloneNode(true) as HTMLElement;
        const r = d.el.getBoundingClientRect();
        g.classList.add("kb-ghost");
        g.style.width = `${r.width}px`;
        document.body.appendChild(g);
        d.ghost = g;
        d.el.classList.add("kb-lift");
      }
      e.preventDefault();
      d.ghost.style.transform = `translate(${e.clientX - 20}px, ${e.clientY - 16}px)`;
      d.ghost.style.visibility = "hidden";
      const col = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-col]")?.dataset.col as ColKey | undefined;
      d.ghost.style.visibility = "visible";
      setOver(col ?? null);
    };
    const up = (e: PointerEvent) => {
      const d = drag.current;
      drag.current = null;
      if (!d?.ghost) return;
      dragged.current = true; // vừa kéo xong → cú bấm kèm theo không coi là mở thẻ
      d.ghost.style.visibility = "hidden";
      const col = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-col]")?.dataset.col as ColKey | undefined;
      d.ghost.remove();
      d.el.classList.remove("kb-lift");
      setOver(null);
      if (col) drop(d.id, col);
    };
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
  });

  /* ===== Bàn phím ===== */
  function onKey(e: React.KeyboardEvent, c: Card) {
    const keys = BOARD_COLS.map((x) => x.key);
    if (held?.id === c.id) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const i = keys.indexOf(held.target) + (e.key === "ArrowRight" ? 1 : -1);
        setHeld({ id: c.id, target: keys[(i + keys.length) % keys.length] });
      } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); const t = held.target; setHeld(null); drop(c.id, t); }
      else if (e.key === "Escape") { e.preventDefault(); setHeld(null); }
      return;
    }
    if (e.key === " ") { e.preventDefault(); setHeld({ id: c.id, target: c.col }); }
    else if (e.key === "Enter" && e.target === e.currentTarget) { e.preventDefault(); open(c); }
  }

  /* ===== Bấm vào thẻ (chỗ nào cũng được) → mở khung việc trên phiếu ===== */
  const cardHref = (c: Card) => `/tiep-nhan/${c.requestId}?the=tien-do&viec=${c.id}`;
  const open = (c: Card) => router.push(cardHref(c));
  function onCardClick(e: React.MouseEvent, c: Card) {
    if ((e.target as HTMLElement).closest("a,input,button,label,select,form")) return;
    if (dragged.current) { dragged.current = false; return; }
    open(c);
  }

  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const selCards = all.filter((c) => sel.includes(c.id));
  const hidden = (name = "assignmentId") => sel.map((id) => <input key={id} type="hidden" name={name} value={id} />);
  const sep = back.includes("?") ? "&" : "?";

  const renderCard = (c: Card) => {
    const lateCls = c.late === "do" ? "t-red" : c.late === "cam" ? "t-orange" : "t-green";
    const target = held?.id === c.id ? held.target : null;
    return (
      <article key={c.id} className={`kb-card${bounce === c.id ? " kb-bounce" : ""}${target ? " kb-held" : ""}${sel.includes(c.id) ? " kb-sel" : ""}`}
        style={{ borderLeftColor: `hsl(${hue(c.sampleId)} 60% 45%)` }} tabIndex={0} onPointerDown={(e) => onPointerDown(e, c.id)} onKeyDown={(e) => onKey(e, c)} onClick={(e) => onCardClick(e, c)}
        title="Bấm để mở việc · kéo sang cột khác để làm bước tiếp"
        aria-label={`${c.sampleCode} ${c.param}, ${c.cust}. Enter để mở việc. Nhấn Space để nhấc thẻ, mũi tên trái phải chọn cột, Enter để thả.`} aria-grabbed={!!target}>
        <div className="kb-top">
          <label className="kb-chk"><input type="checkbox" checked={sel.includes(c.id)} onChange={() => toggle(c.id)} aria-label={`Chọn ${c.sampleCode} ${c.param}`} /></label>
          <Link href={cardHref(c)} className="mono kb-code">{c.sampleCode}</Link>
          {c.due && <span className={`st ${lateCls}`} title={c.late === "do" ? "Quá hạn" : c.late === "cam" ? "Hạn hôm nay" : "Còn hạn"}>{c.late === "do" ? "⚠ " : ""}{fmt(c.due)}</span>}
        </div>
        <div className="kb-param">{c.param}</div>
        <div className="kb-meta">{c.cust} · <span className="mono">{c.reqNo}</span></div>
        <div className="kb-tags">
          {c.priority === "gap" && <span className="st t-red">⚡ Gấp</span>}
          {c.attempt > 1 && <span className="st t-red">⚠ Lần {c.attempt}</span>}
          {c.reviewNote && c.status === "den_han" && <span className="st t-red" title={c.reviewNote}>⚠ Bị trả lại</span>}
          {c.pause && <span className="st t-orange" title={c.pause.note ?? undefined}>⏸ {c.pause.label}</span>}
          {c.tech ? <span className={`kb-who${c.absent ? " absent" : ""}`} title={`${c.tech}${c.absent ? " – vắng" : ""}`}>{initials(c.tech)}{c.absent ? " · vắng" : ""}</span> : <span className="kb-who none" title="Chưa giao – ai có quyền cũng làm được">Chưa giao</span>}
        </div>
        {c.col === "den_han" && !c.pause && !c.outsourced && has("thu_nghiem.nhap") && (
          <ActionForm action={startBatchAction} className="kb-go"><input type="hidden" name="assignmentId" value={c.id} /><button className="btn sm pri">Nhập kết quả ▶</button></ActionForm>
        )}
        {target && <div className="kb-hint" role="status">Thả vào: <b>{BOARD_COLS.find((x) => x.key === target)!.label}</b> (Enter)</div>}
      </article>
    );
  };

  const renderCols = (filter?: (c: Card) => boolean, head = true) => (
    <div className="kb">
      {cols.map((col) => {
        const cards = filter ? col.cards.filter(filter) : col.cards;
        const isTarget = over === col.key || held?.target === col.key;
        return (
          <section key={col.key} className={`kb-col${isTarget ? " kb-over" : ""}`} data-col={col.key} aria-label={`${col.label}: ${col.total} việc`}>
            {head && <h3><span className={`st t-${col.tone}`}><b aria-hidden="true">{col.sym}</b>{col.label}</span><span className="kb-n">{col.total}</span></h3>}
            <div className="kb-list">
              {cards.map(renderCard)}
              {head && !cards.length && <p className="kb-empty">Không có việc</p>}
              {head && col.total > col.cards.length && <Link href={moreHref[col.key]} className="btn sm" scroll={false}>Xem thêm {col.total - col.cards.length} việc</Link>}
            </div>
          </section>
        );
      })}
    </div>
  );

  const reqs = group ? [...new Map(all.map((c) => [c.requestId, c])).values()] : [];
  return (
    <div aria-busy={pending}>
      {msg && <div className={`banner ${msg.kind === "ok" ? "ok" : "warn"} kb-toast`} role={msg.kind === "err" ? "alert" : "status"}><span>{msg.kind === "err" ? "↩ Thẻ bật về: " : "✓ "}{msg.text}</span><button type="button" className="btn ghost sm" onClick={() => setMsg(null)} aria-label="Đóng">✕</button></div>}
      {sel.length > 0 && (
        <div className="card card-b kb-bulk" role="region" aria-label="Thao tác với việc đã chọn">
          <b>{sel.length} việc đã chọn</b>
          {has("thu_nghiem.phan_cong") && (
            <ActionForm action={assignAction} className="acts">
              {hidden()}
              <select name="technicianId" className="inp" aria-label="Giao cho" defaultValue="" style={{ height: 34, width: 190 }}><option value="">— Bỏ giao —</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
              <button className="btn sm">Giao cho</button>
            </ActionForm>
          )}
          {has("thu_nghiem.nhap") && selCards.every((c) => c.col === "den_han") && (
            <ActionForm action={startBatchAction} className="acts">{hidden()}<button className="btn sm pri">Thử cùng lúc</button></ActionForm>
          )}
          {has("thu_nghiem.tam_dung") && selCards.every((c) => ["cho_chuan_bi", "dang_chuan_bi", "den_han", "thue_ngoai"].includes(c.col)) && (
            <Link className="btn sm" href={`${back}${sep}mo=tam-dung&viec=${sel.join(",")}`} scroll={false}>Tạm dừng</Link>
          )}
          {has("ket_qua.soat_xet") && selCards.every((c) => c.col === "da_nhap") && (
            <ActionForm action={checkAction} className="acts">{hidden()}<button className="btn sm" disabled={selCards.some((c) => c.enteredBy === me)} title={selCards.some((c) => c.enteredBy === me) ? "Có việc bạn tự thử – cần người khác kiểm" : undefined}>Kiểm</button></ActionForm>
          )}
          <button type="button" className="btn ghost sm" onClick={() => setSel([])}>Bỏ chọn</button>
          <span className="hint">Thao tác chỉ hiện khi mọi việc đã chọn cùng ở bước làm được.</span>
        </div>
      )}
      {!group ? renderCols() : (
        <>
          <div className="kb kb-heads">{cols.map((col) => <h3 key={col.key}><span className={`st t-${col.tone}`}><b aria-hidden="true">{col.sym}</b>{col.label}</span><span className="kb-n">{col.total}</span></h3>)}</div>
          {reqs.map((r) => (
            <div key={r.requestId} className="kb-lane">
              <div className="kb-lane-h"><Link href={`/tiep-nhan/${r.requestId}`} className="mono">{r.reqNo}</Link> · {r.cust}</div>
              {renderCols((c) => c.requestId === r.requestId, false)}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
