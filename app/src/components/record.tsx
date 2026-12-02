/**
 * KHUÔN TÀI LIỆU CHUNG (Tài liệu 12 mục 3 ① – học Odoo): mọi trang Phiếu / Mẫu / Chỉ tiêu cùng một bố cục
 *   hàng 1: ô biểu tượng màu theo loại + tên + nhãn · bên phải: nút việc tiếp theo (+ menu ⋯)
 *   hàng 2: thông tin chính (khách, ngày nhận, hạn, tiền…)
 *   hàng 3: thanh tiến trình mũi tên của tầng đó
 * Cột phải (Tài liệu 05 bản 2): RelatedCard = NÚT ĐẾM hồ sơ liên quan – đi lên/xuống tầng; dưới là nhật ký (ActivityPanel, neo #nhat-ky).
 */
import Link from "next/link";
import { fmtDate } from "@/lib/catalog-core";
import { DUE_VIEW, dueKind } from "@/lib/due";
import { StepBar, StatusTag } from "./workbench-ui";
import { Icon, ObjIcon, type IconName, type ObjKind } from "./icons";

/** kind = màu ô đếm theo loại hồ sơ; không có số đếm thì hiện biểu tượng `icon` */
export type Smart = { label: string; href: string; count?: number | string; tone?: "bad" | "ok"; up?: boolean; title?: string; kind?: ObjKind | "ok" | "bad"; icon?: IconName };
export type Fact = { label: string; value: React.ReactNode; tone?: "bad" | "ok" };

/** Thẻ "Liên quan": mỗi dòng = ô số (hoặc biểu tượng) màu theo loại + tên hồ sơ; dòng mũi tên lên là tầng cha */
export function RelatedCard({ items }: { items: Smart[] }) {
  if (!items.length) return null;
  return (
    <nav className="card card-b stack-12 rel-card" aria-label="Hồ sơ liên quan">
      <h2>Liên quan</h2>
      <div className="rel">
        {items.map((i) => {
          const o = i.kind ?? i.tone;
          const body = <><span className={`cnt${o ? ` o-${o}` : ""}`}>{i.count ?? <Icon name={i.up ? "len" : i.icon ?? "tep"} size={16} />}</span><span className="tx">{i.label}</span><Icon name="phai" size={16} /></>;
          return i.href.startsWith("#") ? <a key={i.href + i.label} className={i.tone} href={i.href} title={i.title}>{body}</a> : <Link key={i.href + i.label} className={i.tone} href={i.href} title={i.title} scroll={false}>{body}</Link>;
        })}
      </div>
    </nav>
  );
}

/** Đầu trang hồ sơ theo khuôn chung */
export function RecordHead({ kind, eyebrow, title, mono, tags, sub, facts, actions, steps, current, stepLabel, children }: {
  kind: ObjKind; eyebrow: React.ReactNode; title: React.ReactNode; mono?: boolean; tags?: React.ReactNode; sub?: React.ReactNode; facts?: Fact[]; actions?: React.ReactNode;
  steps?: readonly string[]; current?: number; stepLabel?: string; children?: React.ReactNode;
}) {
  return (
    <header className="rec-head">
      <div className="row1">
        <div className="id">
          <ObjIcon kind={kind} size="lg" />
          <div className="t">
            <div className="eyebrow">{eyebrow}</div>
            <h1 className={mono ? "mono" : undefined}>{title}</h1>
            {(tags || sub) && <div className="acts sm muted">{tags}{sub}</div>}
          </div>
        </div>
        {actions && <div className="primary-zone">{actions}</div>}
      </div>
      {facts && <dl className="facts">{facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd className={f.tone}>{f.value}</dd></div>)}</dl>}
      {steps && current != null && current >= 0 && <StepBar steps={steps} current={current} label={stepLabel} />}
      {children}
    </header>
  );
}

/** Hạn theo quy ước 3 màu; `open=false` (đã xong/hủy/tạm dừng) thì chỉ hiện ngày, không tô màu */
export function DueTag({ date, today, open = true, prefix }: { date: string | null | undefined; today: string; open?: boolean; prefix?: string }) {
  if (!date) return <span className="muted">—</span>;
  const k = dueKind(date, today, open);
  if (!k) return <span>{prefix}{fmtDate(date)}</span>;
  const v = DUE_VIEW[k];
  return <StatusTag tone={v.tone} sym={v.sym} text={`${prefix ?? ""}${fmtDate(date)}${k === "con_han" ? "" : ` – ${v.text}`}`} title={`Hạn ${fmtDate(date)} – ${v.text}`} />;
}
