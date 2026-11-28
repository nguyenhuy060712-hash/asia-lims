import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db/client";
import { listRequests } from "@/lib/request-list";
import { requireAnyPermission } from "@/lib/dal";
import { fmtDate } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { Crumb, Empty, SearchBar } from "@/components/catalog-ui";
import { StepTabs } from "@/components/step-tabs";

export const metadata: Metadata = { title: "Trả kết quả" };
type SP = { q?: string; trang?: string };

/** Bước 4 – Chờ trả: mọi phiếu yêu cầu có phiếu kết quả đã phát hành mà chưa trả khách (cùng bộ lọc "Chờ trả" của M2) */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireAnyPermission(["tiep_nhan.tao", "tai_chinh.cong_no"]);
  const sp = await searchParams;
  const q = sp.q;
  const { rows, total, page, pages } = await listRequests(db, { q, loc: "cho_tra", page: Number(sp.trang) || 1 });
  const canReturn = u.access.permissions.has("tiep_nhan.tao");
  const link = (n: number) => `/tra-ket-qua?${new URLSearchParams(Object.entries({ q, trang: String(n) }).filter(([, v]) => v) as [string, string][])}`;
  return (
    <div className="page">
      <Crumb items={[["Trả kết quả và thu tiền"], ["Chờ trả"]]} />
      <div className="phead">
        <div className="t"><h1>Chờ trả · {total.toLocaleString("vi-VN")} phiếu yêu cầu</h1><p>Phiếu yêu cầu có phiếu kết quả đã phát hành nhưng chưa trả khách. Bấm Trả kết quả để chọn phiếu, cách trả, người nhận; còn nợ thì phần mềm nhắc và hỏi lý do. Thu tiền ghi trong từng phiếu yêu cầu.</p></div>
      </div>
      <StepTabs step="tra" current="/tra-ket-qua" access={u.access} />
      <SearchBar q={q} placeholder="Số phiếu, khách hàng, mã mẫu, tên mẫu" />
      <section className="card tbl-wrap">
        {rows.length === 0 ? <Empty>{q ? "Không có phiếu chờ trả nào khớp." : "Không có phiếu nào chờ trả."}</Empty> : (
          <table>
            <thead><tr><th>Số phiếu</th><th>Khách hàng</th><th className="num">Mẫu</th><th>Ngày nhận</th><th>Hạn trả</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="mono sm"><Link href={`/tiep-nhan/${r.id}`}>{r.no}</Link></td>
                  <td className="wrap">{r.customer.name}</td>
                  <td className="num">{r.samples.length}</td>
                  <td className="sm">{fmtDate(r.receivedOn)}</td>
                  <td className="sm">{r.dueOn ? fmtDate(r.dueOn) : "—"}</td>
                  <td>{canReturn ? <Link className="btn sm pri" href={`/tiep-nhan/${r.id}/tra`}>Trả kết quả</Link> : <Link className="btn sm" href={`/tiep-nhan/${r.id}`}>Mở phiếu</Link>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {pages > 1 && (
        <nav className="acts" aria-label="Phân trang" style={{ marginTop: 10, alignItems: "center" }}>
          {page > 1 && <Link className="btn sm" href={link(page - 1)}>‹ Trang trước</Link>}
          <span className="sm muted">Trang {page}/{pages} · {total.toLocaleString("vi-VN")} phiếu</span>
          {page < pages && <Link className="btn sm" href={link(page + 1)}>Trang sau ›</Link>}
        </nav>
      )}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
