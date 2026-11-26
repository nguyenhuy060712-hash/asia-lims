import Link from "next/link";
import { CALIB_LABEL, type CalibState } from "@/lib/catalog-core";

/** Ô tìm kiếm dạng GET – giữ kết quả trên đường dẫn để gửi/bấm lại được */
export function SearchBar({ q, placeholder, extra }: { q?: string; placeholder: string; extra?: React.ReactNode }) {
  return (
    <form className="card card-b acts" style={{ marginBottom: 16, alignItems: "flex-end" }} role="search">
      <div className="field" style={{ flex: 1, minWidth: 220 }}>
        <label htmlFor="q">Tìm kiếm</label>
        <input id="q" name="q" className="inp" defaultValue={q} placeholder={placeholder} />
      </div>
      {extra}
      <button className="btn pri">Tìm</button>
    </form>
  );
}

const CALIB_CLASS: Record<CalibState, string> = { con_han: "ok", sap_het_han: "warn", het_han: "bad", chua_co: "", khong_dat: "bad" };
export function CalibBadge({ state, daysLeft }: { state: CalibState; daysLeft?: number | null }) {
  const extra = state === "sap_het_han" && daysLeft != null ? ` · còn ${daysLeft} ngày` : state === "het_han" && daysLeft != null ? ` · quá ${-daysLeft} ngày` : "";
  return <span className={`badge ${CALIB_CLASS[state]}`}>{state === "con_han" ? "✓ " : state === "het_han" || state === "khong_dat" ? "⛔ " : ""}{CALIB_LABEL[state]}{extra}</span>;
}

export function Crumb({ items }: { items: [string, string?][] }) {
  return (
    <div className="crumb">
      {items.map(([label, href], i) => (
        <span key={i}>{i > 0 && " › "}{href ? <Link href={href}>{label}</Link> : label}</span>
      ))}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="card-b muted" style={{ textAlign: "center", padding: 32 }}>{children}</div>;
}
