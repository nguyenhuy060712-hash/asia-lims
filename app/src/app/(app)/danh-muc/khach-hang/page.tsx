import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { asc, ilike, or } from "drizzle-orm";
import { db } from "@/db/client";
import { customer } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { ObjIcon } from "@/components/icons";
import { PageLoading } from "@/components/page-loading";
import { Crumb, Empty, SearchBar } from "@/components/catalog-ui";

export const metadata: Metadata = { title: "Khách hàng" };

async function Content({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const u = await requirePermission("danh_muc.khach_hang.xem");
  const { q } = await searchParams;
  const like = q?.trim() ? `%${q.trim()}%` : null;
  const rows = await db.query.customer.findMany({
    where: like ? or(ilike(customer.code, like), ilike(customer.name, like), ilike(customer.taxCode, like)) : undefined,
    orderBy: asc(customer.code),
    with: { contacts: true },
  });
  const canEdit = u.access.permissions.has("danh_muc.khach_hang");
  return (
    <div className="page">
      <Crumb items={[["Danh mục"], ["Khách hàng"]]} />
      <div className="phead">
        <ObjIcon kind="khach" />
        <div className="t"><h1>Khách hàng</h1><p>Mã viết tắt dùng trong số phiếu yêu cầu (…/VLXD.ASIA-<b>MÃ</b>). Cài đặt khách tự điền khi lập phiếu.</p></div>
        {canEdit && <div className="acts"><Link href="/danh-muc/khach-hang/moi" className="btn pri">Thêm khách hàng</Link></div>}
      </div>
      <SearchBar q={q} placeholder="Mã, tên hoặc mã số thuế" />
      <section className="card tbl-wrap">
        {rows.length === 0 ? <Empty>{q ? "Không tìm thấy khách hàng phù hợp." : "Chưa có khách hàng. Bấm “Thêm khách hàng” để bắt đầu."}</Empty> : (
          <table>
            <thead><tr><th>Mã</th><th>Tên khách hàng</th><th>Người liên hệ</th><th>Email nhận kết quả</th><th>Kết luận trên phiếu</th><th>Trạng thái</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="mono"><Link href={`/danh-muc/khach-hang/${r.id}`}>{r.code}</Link></td>
                  <td className="wrap"><Link href={`/danh-muc/khach-hang/${r.id}`}>{r.name}</Link></td>
                  <td>{r.contacts.find((x) => x.isDefault)?.name ?? r.contacts[0]?.name ?? <span className="muted">—</span>}</td>
                  <td className="mono sm">{r.resultEmail ?? <span className="muted">—</span>}</td>
                  <td>{r.printConclusion ? <span className="badge info">Có in</span> : <span className="badge">Không in</span>}</td>
                  <td>{r.active ? <span className="badge ok">Đang giao dịch</span> : <span className="badge">Ngừng</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default function Page(props: { searchParams: Promise<{ q?: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
