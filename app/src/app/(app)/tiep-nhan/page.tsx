import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, ilike, inArray, or, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, customer, materialGroup, request, sample } from "@/db/schema";
import { LAB_VIEW, requireAnyPermission } from "@/lib/dal";
import { SegBar } from "@/components/workbench-ui";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { Crumb, Empty, SearchBar } from "@/components/catalog-ui";

export const metadata: Metadata = { title: "Phiếu yêu cầu" };
type SP = { q?: string; tt?: string };
const ST: Record<string, [string, string]> = { nhap: ["Nháp", ""], da_tiep_nhan: ["Đã tiếp nhận", "ok"], huy: ["Đã hủy", "bad"] };

async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireAnyPermission(LAB_VIEW);
  const { q, tt } = await searchParams;
  const conds: SQL[] = [];
  if (tt && ST[tt]) conds.push(eq(request.status, tt));
  if (q?.trim()) {
    const like = `%${q.trim()}%`;
    const custIds = (await db.select({ id: customer.id }).from(customer).where(or(ilike(customer.name, like), ilike(customer.code, like)))).map((x) => x.id);
    const sIds = (await db.select({ r: sample.requestId }).from(sample).where(or(ilike(sample.code, like), ilike(sample.nameRaw, like), ilike(sample.sealNo, like)))).map((x) => x.r);
    conds.push(or(ilike(request.no, like), ilike(request.customerRef, like), ilike(request.deliveryRecord, like), ...(custIds.length ? [inArray(request.customerId, custIds)] : []), ...(sIds.length ? [inArray(request.id, sIds)] : []))!);
  }
  const rows = await db.query.request.findMany({ where: conds.length ? and(...conds) : undefined, orderBy: [desc(request.createdAt)], limit: 100, with: { customer: { columns: { name: true, code: true } }, samples: { columns: { id: true, status: true } }, batch: { columns: { id: true, code: true } } } });
  const groups = new Map((await db.select().from(materialGroup)).map((g) => [g.no, g.name]));
  const today = todayVN();
  // Thanh tiến độ nhỏ theo việc (M2 – Tài liệu 09 mục 11.2): một truy vấn cho cả trang
  const sids = rows.flatMap((r) => r.samples.map((s) => s.id));
  const asg = sids.length ? await db.select({ sampleId: assignment.sampleId, status: assignment.status, pause: assignment.pause, attempt: assignment.attempt, reviewNote: assignment.reviewNote, dueOn: assignment.dueOn, expectedOn: assignment.expectedOn, priority: assignment.priority }).from(assignment).where(inArray(assignment.sampleId, sids)) : [];

  return (
    <div className="page">
      <Crumb items={[["Phiếu yêu cầu"]]} />
      <div className="phead">
        <div className="t"><h1>Phiếu yêu cầu</h1><p>Nhận yêu cầu qua email, phần mềm, trực tiếp hoặc Grab – khai mẫu hàng loạt, kiểm đủ số lượng, phân viên, in tem.</p></div>
        {u.access.permissions.has("tiep_nhan.tao") && <div className="acts"><Link href="/tiep-nhan/dot/moi" className="btn">Nhận cùng đợt</Link><Link href="/tiep-nhan/moi" className="btn pri">+ Phiếu mới</Link></div>}
      </div>
      <SearchBar q={q} placeholder="Số phiếu, khách hàng, mã mẫu, tên mẫu, số tem, biên bản giao mẫu" extra={
        <div className="field"><label htmlFor="tt">Trạng thái</label>
          <select id="tt" name="tt" className="inp" defaultValue={tt ?? ""}><option value="">Tất cả</option>{Object.entries(ST).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select></div>
      } />
      <section className="card tbl-wrap">
        {rows.length === 0 ? <Empty>Chưa có phiếu nào.</Empty> : (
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
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
