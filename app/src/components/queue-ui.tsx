import Link from "next/link";
import type { QueueRow } from "@/lib/queue-data";
import { fmtDate } from "@/lib/catalog-core";

/** Thẻ một mẫu trong hàng đợi soát xét/duyệt: kết quả cạnh mức yêu cầu, vấn đề cần xem */
type Item = QueueRow["items"][number];
const LATE: Record<string, string> = { xanh: "ok", cam: "warn", do: "bad" };
/**
 * itemCheck: ô chọn TỪNG VIỆC (kiểm theo việc) – show(it) có ô chọn; disabled(it) khóa (ví dụ việc chính mình thử).
 */
export function SampleResultCard({ r, check, itemCheck, children, preview }: { r: QueueRow; preview?: boolean; check?: { name: string; disabled?: boolean; defaultChecked?: boolean }; itemCheck?: { name: string; show: (it: Item) => boolean; disabled?: (it: Item) => boolean; checked?: (it: Item) => boolean }; children?: React.ReactNode }) {
  const tone = r.bucket === "khong_dat" ? "bad" : r.bucket === "canh_bao" ? "warn" : "ok";
  return (
    <div className="card" style={{ borderLeft: `4px solid var(--${tone})` }}>
      <div className="card-h">
        {check && <input type="checkbox" name={check.name} value={r.s.id} disabled={check.disabled} defaultChecked={check.defaultChecked} aria-label={`Chọn ${r.s.code}`} style={{ width: 18, height: 18 }} />}
        <Link href={`/mau/${r.s.id}`} className="mono" style={{ fontWeight: 600 }}>{r.s.code}</Link>
        <span className="sm muted wrap">{r.cust} · {r.group} · hạn {fmtDate(r.due)}</span>
        {r.priority === "gap" && <span className="badge bad">Gấp</span>}
        {r.plan && <span className={`badge ${r.plan.pending.length ? "warn" : "info"}`}>Phiếu {r.plan.kindLabel.toLowerCase()}</span>}
        <span className="r">{r.bucket === "dat" ? <span className="badge ok">✓ Toàn đạt</span> : r.bucket === "khong_dat" ? <span className="badge bad">✗ Có chỉ tiêu không đạt</span> : <span className="badge warn">⚠ Có cảnh báo</span>}</span>
      </div>
      <div className="card-b sm" style={{ paddingBottom: 6 }}>{r.s.nameRaw}</div>
      <div className="tbl-wrap"><table>
        <tbody>
          {r.items.map((it) => (
            <tr key={it.id}>
              {itemCheck && <td style={{ width: 28 }}>{itemCheck.show(it) && <input type="checkbox" name={itemCheck.name} value={it.id} disabled={itemCheck.disabled?.(it)} defaultChecked={itemCheck.checked?.(it)} aria-label={`Chọn ${it.name}`} style={{ width: 18, height: 18 }} />}</td>}
              <td className="wrap sm" style={{ minWidth: 180 }}>
                {it.name}{it.attempt > 1 ? ` (thử lại lần ${it.attempt})` : ""}{it.outsourced ? " 🚚" : ""}
                <div><span className="badge">{it.statusLabel}</span>{it.pause && <span className="badge warn"> ⏸ {it.pause.label}</span>}{it.late && it.late !== "xanh" && <span className={`badge ${LATE[it.late]}`}>{it.late === "do" ? "Quá hạn" : "Hạn hôm nay"}</span>}</div>
              </td>
              <td className="wrap sm">
                {it.result?.results.map((x) => {
                  const ch = it.result!.checks.filter((c) => c.result === x.key);
                  const bad = ch.some((c) => c.pass === false);
                  return <div key={x.key}><span className="muted">{x.label}:</span> <b style={{ color: bad ? "var(--bad)" : undefined }}>{x.published}</b> {x.unit} {ch.map((c) => <span key={c.key} className="muted"> · YC {c.print}{c.pass === false ? " ✗" : c.pass ? " ✓" : ""}</span>)}</div>;
                }) ?? <span className="muted">Chưa có kết quả</span>}
              </td>
              <td className="wrap sm muted">{it.enteredName}{it.sessionId && <> · <Link href={`/phien-thu/${it.sessionId}`}>mẻ thử</Link></>}{it.result && <> · <Link href={`/tiep-nhan/${r.s.requestId}?the=tien-do&viec=${it.id}`}>số đo gốc</Link></>}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      {r.issues.length > 0 && (
        <div className="card-b" style={{ display: "grid", gap: 4, borderTop: "1px solid var(--line)" }}>
          {r.issues.map((i, k) => <div key={k} className="sm" style={{ color: i.level === "chan" ? "var(--bad)" : i.level === "canh_bao" ? "var(--warn)" : "var(--fg-2)" }}>{i.level === "chan" ? "⛔" : i.level === "canh_bao" ? "⚠" : "ℹ"} {i.code}: {i.text}</div>)}
        </div>
      )}
      {preview && r.items.some((i) => i.status === "da_soat_xet") && <div className="card-b sm" style={{ borderTop: "1px solid var(--line)" }}><a href={`/api/xem-truoc/${r.s.id}`} target="_blank" rel="noopener">📄 Xem trước PDF</a></div>}
      {children}
    </div>
  );
}

/** Kiểm và duyệt (M7): một màn hình, hai thẻ – Kiểm · Duyệt phát hành (theo quyền) */
export function ReviewTabs({ current, canCheck, canApprove, counts }: { current: "kiem" | "duyet"; canCheck: boolean; canApprove: boolean; counts: { kiem: number; duyet: number } }) {
  return (
    <nav className="tabs" aria-label="Kiểm và duyệt" style={{ marginBottom: 12 }}>
      {canCheck && <Link href="/cho-kiem" aria-current={current === "kiem" ? "page" : undefined}>◆ Kiểm ({counts.kiem})</Link>}
      {canApprove && <Link href="/duyet" aria-current={current === "duyet" ? "page" : undefined}>● Duyệt phát hành ({counts.duyet})</Link>}
    </nav>
  );
}

/** Phân trang hàng đợi Kiểm / Duyệt phát hành (50 mẫu/trang ở máy chủ – D05). href(n) trả đường dẫn trang n. */
export function QueuePager({ page, total, size, href }: { page: number; total: number; size: number; href: (n: number) => string }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (pages <= 1) return null;
  return (
    <nav className="acts" aria-label="Phân trang" style={{ marginTop: 10, alignItems: "center" }}>
      {page > 1 && <Link className="btn sm" href={href(page - 1)}>‹ Trang trước</Link>}
      <span className="sm muted">Trang {page}/{pages} · {total.toLocaleString("vi-VN")} mẫu (hạn sớm trước)</span>
      {page < pages && <Link className="btn sm" href={href(page + 1)}>Trang sau ›</Link>}
    </nav>
  );
}
