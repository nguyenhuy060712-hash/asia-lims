/**
 * KHUNG DANH SÁCH CHUNG – phần giao diện (Tài liệu 12 mục 3 ②, học Odoo):
 * hàng bộ lọc = Tất cả · bộ lọc sẵn · ★ bộ lọc đã lưu của tôi · ☆ Lưu bộ lọc này; nút xem dạng Bảng / Thẻ.
 * Tick nhiều → thao tác: components/bulk.tsx.
 */
import Link from "next/link";
import { ActionForm } from "./action-form";
import { Icon } from "./icons";
import { deleteFilterAction, saveFilterAction } from "@/app/(app)/bo-loc/actions";

export type Preset = { key: string; label: string; count?: number };
type Saved = { id: string; name: string; query: string };

/** Ghép đường dẫn: giữ các tham số hiện có, đè bằng `o`, bỏ ô trống */
export function hrefWith(base: string, cur: Record<string, string | undefined>, o: Record<string, string | undefined>) {
  const p = new URLSearchParams(Object.entries({ ...cur, ...o }).filter(([, v]) => v) as [string, string][]);
  const x = p.toString();
  return `${base}${x ? `?${x}` : ""}`;
}

export function ListFilters({ base, list, presets, current, query, saved, keep }: {
  base: string; list: string; presets: Preset[]; current?: string; query: string; saved: Saved[];
  /** tham số giữ lại khi đổi bộ lọc sẵn (ví dụ xem=the) */ keep?: Record<string, string | undefined>;
}) {
  const savedHit = saved.find((x) => x.query === query);
  return (
    <div className="lfilters" role="group" aria-label="Bộ lọc">
      <Link href={hrefWith(base, keep ?? {}, {})} className={`btn sm${!query ? " pri" : ""}`} aria-pressed={!query}>Tất cả</Link>
      {presets.map((p) => (
        <Link key={p.key} href={hrefWith(base, keep ?? {}, { loc: p.key })} className={`btn sm${current === p.key && !savedHit ? " pri" : ""}`} aria-pressed={current === p.key}>
          {p.label}{p.count != null && <span className="muted"> {p.count}</span>}
        </Link>
      ))}
      {saved.length > 0 && <span className="sep" aria-hidden="true" />}
      {saved.map((x) => (
        <span key={x.id} className="saved">
          <Link href={`${base}?${x.query}${keep?.xem ? `&xem=${keep.xem}` : ""}`} className={`btn sm${savedHit?.id === x.id ? " pri" : ""}`} title="Bộ lọc đã lưu của bạn">★ {x.name}</Link>
          <ActionForm action={deleteFilterAction} className="">
            <input type="hidden" name="id" value={x.id} />
            <button type="submit" className="btn sm x" aria-label={`Xóa bộ lọc ${x.name}`} title="Xóa bộ lọc này">×</button>
          </ActionForm>
        </span>
      ))}
      {query && !savedHit && (
        <details>
          <summary className="btn sm ghost">☆ Lưu bộ lọc này</summary>
          <ActionForm action={saveFilterAction} className="savebox" resetOnOk>
            <input type="hidden" name="list" value={list} />
            <input type="hidden" name="query" value={query} />
            <input name="name" className="inp sm" placeholder="Tên, ví dụ: Gạch – còn nợ" aria-label="Tên bộ lọc" maxLength={40} required />
            <button type="submit" className="btn sm pri">Lưu</button>
          </ActionForm>
        </details>
      )}
    </div>
  );
}

/** Nút chọn cách xem: Bảng (mặc định) / Thẻ */
export function ViewToggle({ base, cur, view }: { base: string; cur: Record<string, string | undefined>; view: "bang" | "the" }) {
  return (
    <div className="acts" role="group" aria-label="Cách xem" style={{ gap: 4 }}>
      <Link href={hrefWith(base, cur, { xem: undefined, trang: undefined })} className={`btn sm${view === "bang" ? " pri" : ""}`} aria-pressed={view === "bang"} title="Xem dạng bảng"><Icon name="bang" size={16} />Bảng</Link>
      <Link href={hrefWith(base, cur, { xem: "the", trang: undefined })} className={`btn sm${view === "the" ? " pri" : ""}`} aria-pressed={view === "the"} title="Xem dạng thẻ"><Icon name="the" size={16} />Thẻ</Link>
    </div>
  );
}

/** Phân trang chung */
export function Pager({ base, cur, page, pages, total, unit }: { base: string; cur: Record<string, string | undefined>; page: number; pages: number; total: number; unit: string }) {
  if (pages <= 1) return null;
  return (
    <nav className="acts" aria-label="Phân trang" style={{ marginTop: 12, alignItems: "center" }}>
      {page > 1 && <Link className="btn sm" href={hrefWith(base, cur, { trang: String(page - 1) })}>‹ Trang trước</Link>}
      <span className="sm muted">Trang {page}/{pages} · {total.toLocaleString("vi-VN")} {unit}</span>
      {page < pages && <Link className="btn sm" href={hrefWith(base, cur, { trang: String(page + 1) })}>Trang sau ›</Link>}
    </nav>
  );
}
