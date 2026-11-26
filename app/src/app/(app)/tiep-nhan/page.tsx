import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, ilike, inArray, or, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { customer, materialGroup, request, sample } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { Crumb, Empty, SearchBar } from "@/components/catalog-ui";

export const metadata: Metadata = { title: "Tiếp nhận" };
type SP = { q?: string; tt?: string };
const ST: Record<string, [string, string]> = { nhap: ["Nháp", ""], da_tiep_nhan: ["Đã tiếp nhận", "ok"], huy: ["Đã hủy", "bad"] };

async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("tiep_nhan.tao");
  const { q, tt } = await searchParams;
  const conds: SQL[] = [];
  if (tt && ST[tt]) conds.push(eq(request.status, tt));
  if (q?.trim()) {
    const like = `%${q.trim()}%`;
    const custIds = (await db.select({ id: customer.id }).from(customer).where(or(ilike(customer.name, like), ilike(customer.code, like)))).map((x) => x.id);
    const sIds = (await db.select({ r: sample.requestId }).from(sample).where(or(ilike(sample.code, like), ilike(sample.nameRaw, like), ilike(sample.sealNo, like)))).map((x) => x.r);
    conds.push(or(ilike(request.no, like), ilike(request.customerRef, like), ilike(request.deliveryRecord, like), ...(custIds.length ? [inArray(request.customerId, custIds)] : []), ...(sIds.length ? [inArray(request.id, sIds)] : []))!);
  }
  const rows = await db.query.request.findMany({ where: conds.length ? and(...conds) : undefined, orderBy: [desc(request.createdAt)], limit: 100, with: { customer: { columns: { name: true, code: true } }, samples: { columns: { id: true, status: true } } } });
  const groups = new Map((await db.select().from(materialGroup)).map((g) => [g.no, g.name]));
  const today = todayVN();

  return (
    <div className="page">
      <Crumb items={[["Tiếp nhận"]]} />
      <div className="phead">
        <div className="t"><h1>Phiếu yêu cầu</h1><p>Nhận yêu cầu qua email, phần mềm, trực tiếp hoặc Grab – khai mẫu hàng loạt, kiểm đủ số lượng, phân viên, in tem.</p></div>
        <div className="acts"><Link href="/tiep-nhan/moi" className="btn pri">+ Phiếu mới</Link></div>
      </div>
      <SearchBar q={q} placeholder="Số phiếu, khách hàng, mã mẫu, tên mẫu, số tem, biên bản giao mẫu" extra={
        <div className="field"><label htmlFor="tt">Trạng thái</label>
          <select id="tt" name="tt" className="inp" defaultValue={tt ?? ""}><option value="">Tất cả</option>{Object.entries(ST).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select></div>
      } />
      <section className="card tbl-wrap">
        {rows.length === 0 ? <Empty>Chưa có phiếu nào.</Empty> : (
          <table>
            <thead><tr><th>Số phiếu</th><th>Khách hàng</th><th>Nhóm vật liệu</th><th className="num">Mẫu</th><th>Ngày nhận</th><th>Hạn trả</th><th>Trạng thái</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="mono sm"><Link href={`/tiep-nhan/${r.id}`}>{r.no ?? "(nháp)"}</Link>{r.customerRef && <div className="muted">KH: {r.customerRef}</div>}</td>
                  <td className="wrap">{r.customer.name}</td>
                  <td className="sm">{groups.get(r.groupNo)}</td>
                  <td className="num">{r.samples.length}</td>
                  <td className="sm">{fmtDate(r.receivedOn)}</td>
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
