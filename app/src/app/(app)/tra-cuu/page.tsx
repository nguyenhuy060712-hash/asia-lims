import { Suspense } from "react";
import { ReportLink } from "@/components/report-link";
import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { materialGroup } from "@/db/schema";
import { requireUser } from "@/lib/dal";
import { fmtDate } from "@/lib/catalog-core";
import { SAMPLE_STATUS } from "@/lib/lab-core";
import { SAMPLE_STEP_FILTER, quickJump, searchSamples, type SearchFilter } from "@/lib/search-core";
import { redirect } from "next/navigation";
import { ObjIcon } from "@/components/icons";
import { PageLoading } from "@/components/page-loading";
import { Crumb, Empty } from "@/components/catalog-ui";
import { LookupTabs } from "@/components/step-tabs";

export const metadata: Metadata = { title: "Tra cứu" };

/** S12 – Tra cứu & xuất Excel */
async function Content({ searchParams }: { searchParams: Promise<SearchFilter & { nhay?: string }> }) {
  await requireUser();
  const { nhay, ...f } = await searchParams;
  // Ctrl+K: gõ đúng một mã (mẫu, tem, phiếu, đợt) thì mở thẳng hồ sơ
  if (nhay === "1" && f.q) {
    const to = await quickJump(db, f.q);
    if (to) redirect(to);
  }
  const groups = await db.select().from(materialGroup).orderBy(asc(materialGroup.no));
  const searched = Object.values(f).some(Boolean);
  const rows = searched ? await searchSamples(db, f, 300) : [];
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <div className="page">
      <Crumb items={[["Tra cứu"], ["Mẫu"]]} />
      <div className="phead">
        <ObjIcon kind="mau" />
        <div className="t"><h1>Tra cứu</h1><p>Tìm mẫu theo mã mẫu, số phiếu yêu cầu/kết quả, khách hàng, tên mẫu, số tem, nguồn gốc; lọc theo ngày nhận, nhóm, trạng thái, đạt/không.</p></div>
        {searched && <div className="acts"><a className="btn" href={`/api/xuat/tra-cuu?${qs}`}>⬇ Xuất Excel ({rows.length})</a></div>}
      </div>
      <LookupTabs current="mau" />
      <form className="card card-b stack-12" role="search" style={{ marginBottom: 16 }}>
        <div className="field"><label htmlFor="q">Từ khóa</label><input id="q" name="q" className="inp" defaultValue={f.q} placeholder="M26-000123, KQ26-…, GreenCert, gạch 6 lỗ, số điện thoại khách…" /></div>
        <div className="grid g-4" style={{ gap: 12 }}>
          <div className="field"><label htmlFor="from">Nhận từ ngày</label><input id="from" name="from" type="date" className="inp" defaultValue={f.from} /></div>
          <div className="field"><label htmlFor="to">Đến ngày</label><input id="to" name="to" type="date" className="inp" defaultValue={f.to} /></div>
          <div className="field"><label htmlFor="nhom">Nhóm vật liệu</label><select id="nhom" name="nhom" className="inp" defaultValue={f.nhom ?? ""}><option value="">Tất cả</option>{groups.map((g) => <option key={g.id} value={g.no}>{g.no}. {g.name}</option>)}</select></div>
          <div className="field"><label htmlFor="tt">Trạng thái</label><select id="tt" name="tt" className="inp" defaultValue={f.tt ?? ""}><option value="">Tất cả</option>{Object.entries(SAMPLE_STEP_FILTER).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
        </div>
        <div className="acts">
          <div className="field" style={{ width: 200 }}><label htmlFor="kq">Kết quả (nội bộ)</label><select id="kq" name="kq" className="inp" defaultValue={f.kq ?? ""}><option value="">Tất cả</option><option value="dat">Đạt</option><option value="khong_dat">Không đạt</option></select></div>
          <button className="btn pri" style={{ alignSelf: "flex-end" }}>Tìm</button>
          {searched && <Link className="btn ghost" href="/tra-cuu" style={{ alignSelf: "flex-end" }}>Xóa lọc</Link>}
        </div>
      </form>
      {searched && (
        <section className="card tbl-wrap">
          {rows.length === 0 ? <Empty>Không tìm thấy mẫu phù hợp.</Empty> : (
            <table>
              <thead><tr><th>Mã mẫu</th><th>Khách hàng · tên mẫu</th><th>Nhận</th><th>Kết quả</th><th>Phiếu KQ</th><th>Trạng thái</th></tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r.s.id}>
                  <td className="mono sm"><Link href={`/mau/${r.s.id}`}>{r.s.code}</Link><div><Link className="muted" href={`/tiep-nhan/${r.reqId}?the=tien-do`}>{r.reqNo}</Link></div></td>
                  <td className="wrap sm"><b className="fw-5">{r.cust}</b><div>{r.s.nameRaw}</div></td>
                  <td className="sm">{fmtDate(r.receivedOn)}</td>
                  <td className="wrap sm">{r.results.slice(0, 4).map((x, i) => <div key={i}>{x.label}: <b>{x.value}</b> {x.unit}</div>)}{r.results.length > 4 && <span className="muted">+{r.results.length - 4}</span>}{r.pass === false && <span className="badge bad">Không đạt</span>}</td>
                  <td className="mono sm">{r.report ? <ReportLink id={r.report.id}>{r.report.no}</ReportLink> : "—"}</td>
                  <td className="sm">{SAMPLE_STATUS[r.s.status] ?? r.s.status}</td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </section>
      )}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SearchFilter & { nhay?: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
