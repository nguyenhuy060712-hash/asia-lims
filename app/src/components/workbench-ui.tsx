/**
 * THÀNH PHẦN DÙNG CHUNG CỦA BÀN LÀM VIỆC (Tài liệu 09 mục 10.3, 12) – dùng được ở trang máy chủ:
 * thanh tiến trình, thanh nhiều đoạn, nhãn trạng thái (màu + ký hiệu + chữ), thẻ, menu ⋯, khung bên, hộp thoại tạm dừng.
 */
import Link from "next/link";
import { PAUSE_REASONS } from "@/lib/lab-core";
import { LEGEND, segments, taskView, type TaskLike, type Tone } from "@/lib/workbench-core";
import { ActionForm, type ActionResult } from "./action-form";
import { DrawerKeys } from "./wb-client";
import { Icon } from "./icons";

/** Thanh tiến trình mũi tên: bước đã qua xanh lá ✓, đang ở xanh dương, chưa tới xám */
export function StepBar({ steps, current, small, label }: { steps: readonly string[]; current: number; small?: boolean; label?: string }) {
  return (
    <ol className={`steps${small ? " sm" : ""}`} aria-label={label ?? "Tiến trình"}>
      {steps.map((s, i) => (
        <li key={s} className={i < current ? "done" : i === current ? "cur" : ""} aria-current={i === current ? "step" : undefined}>
          {i < current && <span aria-hidden="true">✓</span>}<span className="tx">{s}</span>
        </li>
      ))}
    </ol>
  );
}

/** Nhãn trạng thái: màu + ký hiệu + chữ (không chỉ màu) */
export function StatusTag({ tone, sym, text, late, href, title }: { tone: Tone; sym: string; text: string; late?: boolean; href?: string; title?: string }) {
  const cls = `st t-${tone}${late ? " late" : ""}`;
  const body = <><b aria-hidden="true">{sym === "🚚" ? <Icon name="xe" size={14} /> : sym}</b>{text}{late && <span className="sr-only"> – quá hạn</span>}{late && <span aria-hidden="true"> · trễ</span>}</>;
  return href ? <Link href={href} className={cls} title={title} scroll={false}>{body}</Link> : <span className={cls} title={title}>{body}</span>;
}
export function TaskTag({ a, today, href, short }: { a: TaskLike; today?: string; href?: string; short?: boolean }) {
  const v = taskView(a, today);
  return <StatusTag tone={v.tone} sym={v.sym} text={short ? v.text.split(" – ")[0] : v.text} late={v.late} href={href} title={v.text} />;
}

/** Thanh nhiều đoạn + chú giải bằng chữ */
export function SegBar({ tasks, legend = true }: { tasks: TaskLike[]; legend?: boolean }) {
  const seg = segments(tasks);
  const total = seg.reduce((t, s) => t + s.count, 0);
  const text = seg.map((s) => `${s.count} ${s.label.toLowerCase()}`).join(" · ");
  return (
    <div>
      <div className="segbar" role="img" aria-label={`Tiến độ: ${text || "chưa có việc"}`}>
        {seg.map((s) => <span key={s.tone} className={`t-${s.tone}`} style={{ width: `${(s.count / Math.max(total, 1)) * 100}%` }} />)}
      </div>
      {legend && total > 0 && <div className="seglegend">{seg.map((s) => <span key={s.tone}>{s.count} {s.label.toLowerCase()}</span>)}</div>}
    </div>
  );
}

export function Legend() {
  return <div className="seglegend"><span>Chú giải:</span>{LEGEND.map((l) => <StatusTag key={l.sym + l.text} tone={l.tone} sym={l.sym} text={l.text} />)}</div>;
}

/** Thẻ (tab) bằng đường dẫn – giữ được khi tải lại trang, gửi link cho đồng nghiệp */
export function Tabs({ base, current, items }: { base: string; current: string; items: { key: string; label: string; count?: number }[] }) {
  return (
    <nav className="tabs" aria-label="Thẻ">
      {items.map((t) => <Link key={t.key} href={`${base}?the=${t.key}`} aria-current={t.key === current ? "page" : undefined} scroll={false}>{t.label}{t.count != null ? ` (${t.count})` : ""}</Link>)}
    </nav>
  );
}

/** Menu ⋯ – thao tác ít dùng; thao tác nguy hiểm màu đỏ */
export function MoreMenu({ items }: { items: ({ label: string; href: string; danger?: boolean; external?: boolean } | "sep")[] }) {
  if (!items.some((i) => i !== "sep")) return null;
  return (
    <details className="more">
      <summary className="btn ico" aria-label="Thao tác khác"><Icon name="them" /></summary>
      <div className="menu" role="menu">
        {items.map((i, k) => i === "sep" ? <hr key={k} /> : i.external
          ? <a key={k} href={i.href} target="_blank" rel="noopener" role="menuitem" className={i.danger ? "danger" : ""}>{i.label}</a>
          : <Link key={k} href={i.href} role="menuitem" className={i.danger ? "danger" : ""} scroll={false}>{i.label}</Link>)}
      </div>
    </details>
  );
}

/** Khung bên phải (M4, hộp thoại): đóng bằng nút ✕, bấm nền, hoặc Esc */
export function Drawer({ closeHref, title, sub, children, head }: { closeHref: string; title: React.ReactNode; sub?: React.ReactNode; head?: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <Link href={closeHref} className="drawer-bg" aria-label="Đóng khung" scroll={false} tabIndex={-1} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : "Chi tiết"}>
        <DrawerKeys closeHref={closeHref} />
        <div className="drawer-h">
          <div className="t"><h2>{title}</h2>{sub && <div className="sm muted">{sub}</div>}{head}</div>
          <Link href={closeHref} className="icon-btn" aria-label="Đóng (Esc)" scroll={false}><Icon name="dong" /></Link>
        </div>
        <div className="drawer-b">{children}</div>
      </aside>
    </>
  );
}

/** Hộp thoại tạm dừng (M9): lý do · người theo dõi · ngày hẹn xem lại · ghi chú · đính kèm */
export function PauseForm({ action, hidden, staff, me, title, submitLabel = "Tạm dừng", children }: {
  action: (p: ActionResult, fd: FormData) => Promise<ActionResult>; hidden: Record<string, string | string[]>;
  staff: { id: string; name: string }[]; me: string; title?: string; submitLabel?: string; children?: React.ReactNode;
}) {
  return (
    <ActionForm action={action}>
      {title && <b className="sm">{title}</b>}
      {Object.entries(hidden).flatMap(([k, v]) => (Array.isArray(v) ? v : [v]).map((x) => <input key={k + x} type="hidden" name={k} value={x} />))}
      {children}
      <div className="field"><label htmlFor="pz-code">Lý do</label>
        <select id="pz-code" name="code" className="inp">{Object.entries(PAUSE_REASONS).filter(([k]) => k !== "cho_dong_y_thu_lai").map(([k, v]) => <option key={k} value={k}>{v.label} (thường do {v.watcher} theo dõi)</option>)}</select></div>
      <div className="field"><label htmlFor="pz-w">Người theo dõi</label>
        <select id="pz-w" name="watcherId" className="inp" defaultValue={me}>{staff.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
      <div className="field"><label htmlFor="pz-r">Ngày hẹn xem lại</label><input id="pz-r" name="reviewOn" type="date" className="inp" /></div>
      <div className="field"><label htmlFor="pz-n">Ghi chú</label><input id="pz-n" name="note" className="inp" placeholder="Khách hẹn gửi thêm 5 viên ngày 03/12" /></div>
      <div className="field"><label htmlFor="pz-f">Đính kèm (email khách, ảnh – không bắt buộc)</label><input id="pz-f" name="file" type="file" className="inp" accept="image/*,application/pdf,.eml,.msg,.txt,.doc,.docx,.xls,.xlsx" /></div>
      <div className="acts"><button type="submit" className="btn pri">{submitLabel}</button><span className="hint">Đồng hồ trễ hạn dừng lại; Tiếp tục thì việc về đúng bước cũ.</span></div>
    </ActionForm>
  );
}
