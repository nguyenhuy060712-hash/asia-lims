import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import type { Metadata } from "next";
import Link from "next/link";
import { and, count, desc, eq, gte, ilike, inArray, lt, or, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { auditLog } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { ENTITY_LABELS, actionLabel, entityLabel, isFailure } from "@/lib/audit-labels";

export const metadata: Metadata = { title: "Nhật ký hệ thống" };
const PAGE = 50;

async function AuditPageContent({ searchParams }: { searchParams: Promise<{ q?: string; from?: string; to?: string; trang?: string; dt?: string }> }) {
  await requirePermission("he_thong.nhat_ky");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.trang) || 1);
  const conds: SQL[] = [];
  if (sp.q?.trim()) {
    const q = `%${sp.q.trim()}%`;
    conds.push(or(ilike(auditLog.action, q), ilike(auditLog.entity, q), ilike(auditLog.actorName, q), eq(auditLog.entityId, sp.q.trim()), eq(auditLog.actorId, sp.q.trim()))!);
  }
  if (sp.dt && ENTITY_LABELS[sp.dt]) conds.push(inArray(auditLog.entity, Object.keys(ENTITY_LABELS).filter((k) => ENTITY_LABELS[k] === ENTITY_LABELS[sp.dt!])));
  if (sp.from) conds.push(gte(auditLog.at, new Date(sp.from)));
  if (sp.to) conds.push(lt(auditLog.at, new Date(new Date(sp.to).getTime() + 86400000)));
  const where = conds.length ? and(...conds) : undefined;
  const [{ n }] = await db.select({ n: count() }).from(auditLog).where(where);
  const rows = await db.select().from(auditLog).where(where).orderBy(desc(auditLog.at)).limit(PAGE).offset((page - 1) * PAGE);
  const pages = Math.max(1, Math.ceil(n / PAGE));
  const link = (p: number) => `?${new URLSearchParams({ ...(sp.q ? { q: sp.q } : {}), ...(sp.from ? { from: sp.from } : {}), ...(sp.to ? { to: sp.to } : {}), ...(sp.dt ? { dt: sp.dt } : {}), trang: String(p) })}`;
  const exportQs = new URLSearchParams({ ...(sp.q ? { q: sp.q } : {}), ...(sp.from ? { from: sp.from } : {}), ...(sp.to ? { to: sp.to } : {}), ...(sp.dt ? { dt: sp.dt } : {}) }).toString();
  const entityOpts = [...new Map(Object.entries(ENTITY_LABELS).map(([k, v]) => [v, k])).entries()];

  return (
    <div className="page">
      <div className="crumb">Quản trị › Nhật ký hệ thống</div>
      <div className="phead"><div className="t"><h1>Nhật ký hệ thống</h1><p>Mọi đăng nhập và thay đổi được ghi lại, không sửa hoặc xóa được. {n.toLocaleString("vi-VN")} sự kiện.</p></div><div className="acts"><a className="btn" href={`/api/xuat/nhat-ky?${exportQs}`}>⬇ Xuất Excel cho đánh giá viên</a></div></div>
      <form className="card card-b acts" style={{ marginBottom: 16, alignItems: "flex-end" }}>
        <div className="field" style={{ flex: 2, minWidth: 220 }}><label htmlFor="q">Tìm (người, hành động, đối tượng, mã)</label><input id="q" name="q" className="inp" defaultValue={sp.q} /></div>
        <div className="field"><label htmlFor="dt">Đối tượng</label><select id="dt" name="dt" className="inp" defaultValue={sp.dt ?? ""}><option value="">Tất cả</option>{entityOpts.map(([label, k]) => <option key={k} value={k}>{label}</option>)}</select></div>
        <div className="field"><label htmlFor="from">Từ ngày</label><input id="from" name="from" type="date" className="inp" defaultValue={sp.from} /></div>
        <div className="field"><label htmlFor="to">Đến ngày</label><input id="to" name="to" type="date" className="inp" defaultValue={sp.to} /></div>
        <button className="btn pri">Lọc</button>
        <Link href="/quan-tri/nhat-ky" className="btn ghost">Bỏ lọc</Link>
      </form>
      <section className="card tbl-wrap">
        <table>
          <thead><tr><th>Thời điểm</th><th>Người thực hiện</th><th>Hành động</th><th>Đối tượng</th><th>Chi tiết</th><th>IP</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={6} className="muted">Không có sự kiện phù hợp.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="mono sm">{r.at.toLocaleString("vi-VN")}</td>
                <td>{r.actorName ?? <span className="muted">—</span>}</td>
                <td>{isFailure(r.action) ? <span className="badge bad">{actionLabel(r.action)}</span> : actionLabel(r.action)}</td>
                <td className="sm">{entityLabel(r.entity)}{r.entityId && <span className="mono muted"> · {r.entityId.slice(0, 8)}</span>}</td>
                <td className="wrap sm">
                  {r.reason && <div>Lý do: {r.reason}</div>}
                  {(r.before != null || r.after != null) && (
                    <details><summary className="muted" style={{ cursor: "pointer" }}>Xem trước/sau</summary>
                      <pre className="mono" style={{ whiteSpace: "pre-wrap", margin: "6px 0 0", maxWidth: 520 }}>{JSON.stringify({ truoc: r.before, sau: r.after }, null, 2)}</pre>
                    </details>
                  )}
                </td>
                <td className="mono sm muted">{r.ip ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <div className="acts" style={{ marginTop: 12, justifyContent: "flex-end" }}>
        <span className="sm muted">Trang {page}/{pages}</span>
        {page > 1 && <Link className="btn sm" href={link(page - 1)}>Trang trước</Link>}
        {page < pages && <Link className="btn sm" href={link(page + 1)}>Trang sau</Link>}
      </div>
    </div>
  );
}

export default function AuditPage(props: Parameters<typeof AuditPageContent>[0]) {
  return (
    <Suspense fallback={<PageLoading />}>
      <AuditPageContent {...props} />
    </Suspense>
  );
}
