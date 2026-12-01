/**
 * KHUÔN TÀI LIỆU CHUNG (Tài liệu 12 mục 3 ① – học Odoo): mọi trang Phiếu / Mẫu / Chỉ tiêu cùng một bố cục
 *   hàng 1: tiêu đề + nhãn · bên phải: nút việc tiếp theo (+ menu ⋯)
 *   hàng 2: thanh trạng thái của tầng đó
 *   hàng 3: NÚT ĐẾM tài liệu liên quan – đi lên/xuống tầng (↑ Phiếu · 3 mẫu · 12 chỉ tiêu · 2 phiếu KQ · Còn nợ …)
 * Nhật ký (ActivityPanel) luôn đặt cạnh phải / cuối trang, neo #nhat-ky.
 */
import Link from "next/link";
import { fmtDate } from "@/lib/catalog-core";
import { DUE_VIEW, dueKind } from "@/lib/due";
import { StepBar, StatusTag } from "./workbench-ui";

export type Smart = { label: string; href: string; count?: number | string; tone?: "bad" | "ok"; up?: boolean; title?: string };

/** Hàng nút đếm: mỗi nút = số + tên tài liệu liên quan; nút ↑ là tầng cha */
export function SmartBar({ items }: { items: Smart[] }) {
  if (!items.length) return null;
  return (
    <nav className="row2" aria-label="Tài liệu liên quan">
      {items.map((i) => {
        const body = <>{i.up && <span aria-hidden="true">↑ </span>}{i.count != null && <b>{i.count}</b>} {i.label}</>;
        const cls = `smart${i.tone ? ` ${i.tone}` : ""}${i.up ? " up" : ""}`;
        return i.href.startsWith("#") ? <a key={i.href + i.label} className={cls} href={i.href} title={i.title}>{body}</a> : <Link key={i.href + i.label} className={cls} href={i.href} title={i.title} scroll={false}>{body}</Link>;
      })}
    </nav>
  );
}

/** Đầu trang tài liệu theo khuôn chung */
export function RecordHead({ title, mono, tags, sub, actions, steps, current, stepLabel, smart, children }: {
  title: React.ReactNode; mono?: boolean; tags?: React.ReactNode; sub?: React.ReactNode; actions?: React.ReactNode;
  steps?: readonly string[]; current?: number; stepLabel?: string; smart?: Smart[]; children?: React.ReactNode;
}) {
  return (
    <header className="rec-head">
      <div className="row1">
        <div className="t">
          <div className="acts" style={{ gap: 8 }}><h1 className={mono ? "mono" : undefined}>{title}</h1>{tags}</div>
          {sub && <p>{sub}</p>}
        </div>
        {actions && <div className="primary-zone">{actions}</div>}
      </div>
      {steps && current != null && current >= 0 && <StepBar steps={steps} current={current} label={stepLabel} />}
      {children}
      {smart && <SmartBar items={smart} />}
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
