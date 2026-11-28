import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db/client";
import { materialGroup } from "@/db/schema";
import { REQUEST_FILTERS, listRequests } from "@/lib/request-list";
import { LAB_VIEW, requireAnyPermission } from "@/lib/dal";
import { SegBar } from "@/components/workbench-ui";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { Crumb, Empty, SearchBar } from "@/components/catalog-ui";

export const metadata: Metadata = { title: "Phiếu yêu cầu" };
type SP = { q?: string; loc?: string; trang?: string };
const ST: Record<string, [string, string]> = { nhap: ["Nháp", ""], da_tiep_nhan: ["Đã tiếp nhận", "ok"], huy: ["Đã hủy", "bad"] };

/** M2 – Danh sách phiếu yêu cầu: lọc theo tình trạng, tìm, phân trang ở máy chủ (50 phiếu/trang) */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireAnyPermission(LAB_VIEW);
  const sp = await searchParams;
  const { q, loc } = sp;
  const { rows, asg, total, page, pages } = await listRequests(db, { q, loc, page: Number(sp.trang) || 1 });
  const groups = new Map((await db.select().from(materialGroup)).map((g) => [g.no, g.name]));
  const today = todayVN();
  const link = (o: Partial<SP>) => { const p = new URLSearchParams(Object.entries({ q, loc, ...o }).filter(([, v]) => v) as [string, string][]); const x = p.toString(); return `/tiep-nhan${x ? `?${x}` : ""}`; };

  return (
    <div className="page">
      <Crumb items={[["Phiếu yêu cầu"]]} />
      <div className="phead">
        <div className="t"><h1>Phiếu yêu cầu</h1><p>Nhận yêu cầu qua email, phần mềm, trực tiếp hoặc Grab – khai mẫu hàng loạt, kiểm đủ số lượng, phân viên, in tem.</p></div>
        {u.access.permissions.has("tiep_nhan.tao") && <div className="acts"><Link href="/tiep-nhan/dot/moi" className="btn">Nhận cùng đợt</Link><Link href="/tiep-nhan/moi" className="btn pri">+ Phiếu mới</Link></div>}
      </div>
      <div className="acts" style={{ flexWrap: "wrap", marginBottom: 10 }} role="group" aria-label="Lọc theo tình trạng">
        <Link href={link({ loc: undefined, trang: undefined })} className={`btn sm${!loc ? " pri" : ""}`}>Tất cả</Link>
        {Object.entries(REQUEST_FILTERS).map(([k, v]) => <Link key={k} href={link({ loc: k, trang: undefined })} className={`btn sm${loc === k ? " pri" : ""}`} aria-pressed={loc === k}>{v}</Link>)}
      </div>
      <SearchBar q={q} placeholder="Số phiếu, khách hàng, mã mẫu, tên mẫu, số tem, mã đợt, biên bản giao mẫu" extra={loc ? <input type="hidden" name="loc" value={loc} /> : undefined} />
      <section className="card tbl-wrap">
        {rows.length === 0 ? <Empty>{q || loc ? "Không có phiếu nào khớp bộ lọc." : "Chưa có phiếu nào – bấm “+ Phiếu mới” hoặc “Nhận cùng đợt”."}</Empty> : (
          <table>
            <thead><tr><th>Số phiếu</th><th>Khách hàng</th><th>Nhóm vật liệu</th><th className="num">Mẫu</th><th>Ngày nhận</th><th>Tiến độ</th><th>Hạn trả</th><th>Trạng thái</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="mono sm"><Link href={`/tiep-nhan/${r.id}`}>{r.no ?? "(nháp)"}</Link>{r.customerRef && <div className="muted">KH: {r.customerRef}</div>}{r.batch && <div><Link href={`/tiep-nhan/dot/${r.batch.id}`} className="muted">Đợt {r.batch.code}</Link></div>}</td>
                  <td className="wrap">{r.customer.name}</td>
                  <td className="sm">{groups.get(r.groupNo)}</td>
                  <td className="num">{r.samples.length}</td>
                  <td className="sm">{fmtDate(r.receivedOn)}</td>
                  <td style={{ minWidth: 130 }}>{r.status === "da_tiep_nhan" ? <SegBar tasks={asg.filter((a) => r.samples.some((s) => s.id === a.sampleId))} legend={false} /> : null}{r.priority === "gap" && <span className="st t-red" style={{ marginTop: 4 }}><b aria-hidden="true">!</b>Gấp</span>}</td>
                  <td className="sm">{r.dueOn ? <span className={r.status !== "huy" && r.dueOn < today && r.samples.some((s) => !["da_phat_hanh", "da_tra", "huy"].includes(s.status)) ? "badge bad" : ""}>{fmtDate(r.dueOn)}</span> : "—"}</td>
                  <td><span className={`badge ${ST[r.status]?.[1] ?? ""}`}>{ST[r.status]?.[0] ?? r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {pages > 1 && (
        <nav className="acts" aria-label="Phân trang" style={{ marginTop: 10, alignItems: "center" }}>
          {page > 1 && <Link className="btn sm" href={link({ trang: String(page - 1) })}>‹ Trang trước</Link>}
          <span className="sm muted">Trang {page}/{pages} · {total.toLocaleString("vi-VN")} phiếu</span>
          {page < pages && <Link className="btn sm" href={link({ trang: String(page + 1) })}>Trang sau ›</Link>}
        </nav>
      )}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
