import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { asc, ilike, or } from "drizzle-orm";
import { db } from "@/db/client";
import { equipment } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { calibrationState, fmtDate, todayVN, type CalibState } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { CalibBadge, Crumb, Empty, SearchBar } from "@/components/catalog-ui";

export const metadata: Metadata = { title: "Thiết bị & hiệu chuẩn" };
const STATUS: Record<string, string> = { dang_dung: "Đang dùng", tam_ngung: "Tạm ngừng", hong: "Hỏng", thanh_ly: "Thanh lý" };

async function Content({ searchParams }: { searchParams: Promise<{ q?: string; loc?: string }> }) {
  const u = await requirePermission("danh_muc.thiet_bi.xem");
  const { q, loc } = await searchParams;
  const like = q?.trim() ? `%${q.trim()}%` : null;
  const rows = await db.query.equipment.findMany({
    where: like ? or(ilike(equipment.code, like), ilike(equipment.name, like), ilike(equipment.serial, like)) : undefined,
    orderBy: asc(equipment.code),
    with: { room: true, calibrations: true },
  });
  const today = todayVN();
  const all = rows.map((r) => ({ ...r, cal: calibrationState(r.calibrations, today) }));
  const counts = all.reduce<Record<CalibState, number>>((m, r) => ((m[r.cal.state] = (m[r.cal.state] ?? 0) + 1), m), { con_han: 0, sap_het_han: 0, het_han: 0, chua_co: 0, khong_dat: 0 });
  const shown = loc === "can_xu_ly" ? all.filter((r) => r.status === "dang_dung" && r.cal.state !== "con_han") : all;
  const canEdit = u.access.permissions.has("danh_muc.thiet_bi");

  return (
    <div className="page">
      <Crumb items={[["Danh mục"], ["Thiết bị & hiệu chuẩn"]]} />
      <div className="phead">
        <div className="t"><h1>Thiết bị &amp; hiệu chuẩn</h1><p>Thiết bị quá hạn, không đạt hoặc chưa có hồ sơ hiệu chuẩn sẽ <b>bị chặn</b> khi chọn trong phiên thử (từ B5).</p></div>
        <div className="acts">
          {canEdit && <Link href="/danh-muc/phong" className="btn">Phòng thử nghiệm</Link>}
          {canEdit && <Link href="/danh-muc/thiet-bi/moi" className="btn pri">Thêm thiết bị</Link>}
        </div>
      </div>
      <div className="grid g-4" style={{ marginBottom: 16 }}>
        <div className="card kpi"><div className="l">Còn hạn</div><div className="v" style={{ color: "var(--ok)" }}>{counts.con_han}</div></div>
        <div className="card kpi"><div className="l">Sắp hết hạn (≤ 30 ngày)</div><div className="v" style={{ color: "var(--warn)" }}>{counts.sap_het_han}</div></div>
        <div className="card kpi"><div className="l">Quá hạn / không đạt</div><div className="v" style={{ color: "var(--bad)" }}>{counts.het_han + counts.khong_dat}</div></div>
        <div className="card kpi"><div className="l">Chưa có hồ sơ</div><div className="v">{counts.chua_co}</div></div>
      </div>
      <SearchBar q={q} placeholder="Mã, tên hoặc số hiệu thiết bị" extra={
        <div className="field"><label htmlFor="loc">Hiển thị</label><select id="loc" name="loc" className="inp" defaultValue={loc ?? ""}><option value="">Tất cả</option><option value="can_xu_ly">Cần xử lý (đang dùng, chưa còn hạn)</option></select></div>
      } />
      <section className="card tbl-wrap">
        {shown.length === 0 ? <Empty>{all.length ? "Không có thiết bị phù hợp." : "Chưa có thiết bị. Bấm “Thêm thiết bị” để nhập danh sách thiết bị của phòng thí nghiệm."}</Empty> : (
          <table>
            <thead><tr><th>Mã</th><th>Tên thiết bị</th><th>Số hiệu</th><th>Phòng</th><th>Hạn hiệu chuẩn</th><th>Tình trạng hiệu chuẩn</th><th>Sử dụng</th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td className="mono"><Link href={`/danh-muc/thiet-bi/${r.id}`}>{r.code}</Link></td>
                  <td className="wrap"><Link href={`/danh-muc/thiet-bi/${r.id}`}>{r.name}</Link>{r.needsEnvLog && <span className="badge info" style={{ marginLeft: 6 }}>Ghi nhiệt độ</span>}</td>
                  <td className="mono sm">{r.serial ?? "—"}</td>
                  <td>{r.room?.name ?? <span className="muted">—</span>}</td>
                  <td className="mono sm">{fmtDate(r.cal.dueOn)}</td>
                  <td><CalibBadge state={r.cal.state} daysLeft={r.cal.daysLeft} /></td>
                  <td>{r.status === "dang_dung" ? <span className="badge ok">{STATUS[r.status]}</span> : <span className="badge">{STATUS[r.status]}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default function Page(props: { searchParams: Promise<{ q?: string; loc?: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
