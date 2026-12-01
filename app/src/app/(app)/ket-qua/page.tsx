import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db/client";
import { requireAnyPermission } from "@/lib/dal";
import { LAB_VIEW } from "@/lib/menu";
import { listResults, RESULT_STATUS, type ResultFilter } from "@/lib/results-core";
import { PageLoading } from "@/components/page-loading";
import { Crumb, Empty, SearchBar } from "@/components/catalog-ui";
import { StepTabs } from "@/components/step-tabs";

export const metadata: Metadata = { title: "Kết quả" };
type SP = { q?: string; tt?: string; kq?: string; trang?: string };

const fmtAt = (d: Date | null) => (d ? new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d) : "—");
const TONE: Record<string, string> = { da_nhap: "warn", da_soat_xet: "", da_phat_hanh: "ok" };

/** Bước 2 – thẻ Kết quả: xem mọi kết quả đã nhập ở một chỗ; bấm một dòng mở khung việc (số đo gốc, kiểm, sửa có lý do) */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireAnyPermission(LAB_VIEW);
  const sp = await searchParams;
  const f: ResultFilter = { q: sp.q, tt: sp.tt, kq: sp.kq, page: Number(sp.trang) || 1 };
  const { rows, total, page, pages } = await listResults(db, f);
  const link = (n: number) => `/ket-qua?${new URLSearchParams(Object.entries({ q: sp.q, tt: sp.tt, kq: sp.kq, trang: String(n) }).filter(([, v]) => v) as [string, string][])}`;
  return (
    <div className="page">
      <Crumb items={[["Thử nghiệm"], ["Kết quả"]]} />
      <div className="phead">
        <div className="t"><h1>Kết quả · {total.toLocaleString("vi-VN")} việc</h1><p>Mọi kết quả đã nhập, mới nhất lên đầu. Bấm một dòng để xem số đo gốc, kiểm, hoặc sửa (có lý do). Muốn nhập kết quả: vào Bảng công việc, bấm vào thẻ việc ở cột Tới hạn thử.</p></div>
      </div>
      <StepTabs step="thu" current="/ket-qua" access={u.access} />
      <SearchBar q={sp.q} placeholder="Mã mẫu, số phiếu, khách hàng, chỉ tiêu" extra={<>
        <div className="field" style={{ width: 170 }}><label htmlFor="tt">Bước</label><select id="tt" name="tt" className="inp" defaultValue={sp.tt ?? ""}><option value="">Tất cả</option>{Object.entries(RESULT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div className="field" style={{ width: 150 }}><label htmlFor="kq">Đạt / không</label><select id="kq" name="kq" className="inp" defaultValue={sp.kq ?? ""}><option value="">Tất cả</option><option value="dat">Đạt</option><option value="khong_dat">Không đạt</option></select></div>
      </>} />
      <section className="card tbl-wrap">
        {rows.length === 0 ? <Empty>{sp.q || sp.tt || sp.kq ? "Không có kết quả nào khớp." : "Chưa có kết quả nào được nhập."}</Empty> : (
          <table>
            <thead><tr><th>Mẫu</th><th>Chỉ tiêu</th><th>Kết quả</th><th>Đánh giá</th><th>Người nhập · lúc</th><th>Bước</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => {
                const href = `/tiep-nhan/${r.reqId}?the=tien-do&viec=${r.id}`;
                return (
                  <tr key={r.id}>
                    <td className="mono sm"><Link href={href}>{r.code}</Link><div className="muted">{r.reqNo}</div></td>
                    <td className="wrap sm"><b style={{ fontWeight: 500 }}>{r.param}</b><div className="muted">{r.cust}</div></td>
                    <td className="wrap sm">{r.values.length ? r.values.slice(0, 4).map((x, i) => <div key={i}>{x.label}: <b>{x.value}</b> {x.unit}</div>) : <span className="muted">—</span>}{r.values.length > 4 && <span className="muted">+{r.values.length - 4}</span>}</td>
                    <td className="sm">{r.pass === true ? <span className="badge ok">Đạt</span> : r.pass === false ? <span className="badge bad">Không đạt</span> : <span className="muted">—</span>}{r.warn && <div><span className="badge warn" title="Có cờ cần lưu ý khi kiểm">⚠ Cờ</span></div>}</td>
                    <td className="sm">{r.by ?? "—"}<div className="muted">{fmtAt(r.at)}</div></td>
                    <td className="sm"><span className={`badge ${TONE[r.status] ?? ""}`}>{RESULT_STATUS[r.status as keyof typeof RESULT_STATUS] ?? r.status}</span></td>
                    <td><Link className="btn sm" href={href}>Xem</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
      {pages > 1 && (
        <nav className="acts" aria-label="Phân trang" style={{ marginTop: 10, alignItems: "center" }}>
          {page > 1 && <Link className="btn sm" href={link(page - 1)}>‹ Trang trước</Link>}
          <span className="sm muted">Trang {page}/{pages} · {total.toLocaleString("vi-VN")} việc</span>
          {page < pages && <Link className="btn sm" href={link(page + 1)}>Trang sau ›</Link>}
        </nav>
      )}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
