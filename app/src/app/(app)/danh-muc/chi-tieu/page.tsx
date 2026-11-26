import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, eq, ilike, inArray, or, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { materialGroup, testParameter } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { fmtMoney, nextPrice, priceOn, todayVN, fmtDate } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { Crumb, Empty, SearchBar } from "@/components/catalog-ui";

export const metadata: Metadata = { title: "Chỉ tiêu & đơn giá" };
type SP = { q?: string; nhom?: string };

async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("danh_muc.chi_tieu.xem");
  const { q, nhom } = await searchParams;
  const groups = await db.select().from(materialGroup).orderBy(asc(materialGroup.no));
  const conds: SQL[] = [];
  // Tìm theo từng từ (không cần đúng thứ tự): "cường độ nén" khớp "cường độ chịu nén"
  // và tìm cả theo tên nhóm vật liệu: "nén gạch" khớp chỉ tiêu nén trong nhóm Gạch
  for (const w of (q ?? "").trim().split(/\s+/).filter(Boolean).slice(0, 8)) {
    const like = `%${w}%`;
    const gids = groups.filter((g) => g.name.toLocaleLowerCase("vi").includes(w.toLocaleLowerCase("vi"))).map((g) => g.id);
    conds.push(or(ilike(testParameter.name, like), ilike(testParameter.code, like), ilike(testParameter.normCode, like), ilike(testParameter.standards, like), ...(gids.length ? [inArray(testParameter.groupId, gids)] : []))!);
  }
  if (nhom) conds.push(eq(testParameter.groupId, nhom));
  const rows = await db.query.testParameter.findMany({
    where: conds.length ? and(...conds) : undefined,
    orderBy: [asc(testParameter.code)],
    with: { prices: true, subcontractor: { columns: { name: true } } },
  });
  const today = todayVN();
  const byGroup = groups.map((g) => ({ g, items: rows.filter((r) => r.groupId === g.id) })).filter((x) => x.items.length);
  const noPrice = rows.filter((r) => !priceOn(r.prices, today)).length;

  return (
    <div className="page">
      <Crumb items={[["Danh mục"], ["Chỉ tiêu & đơn giá"]]} />
      <div className="phead">
        <div className="t"><h1>Chỉ tiêu &amp; đơn giá</h1><p>{rows.length} chỉ tiêu · {groups.length} nhóm{noPrice ? ` · ${noPrice} chỉ tiêu chưa có giá` : ""}. Nạp từ bảng đơn giá chốt; đổi giá theo ngày hiệu lực, có lịch sử.</p></div>
        <div className="acts"><Link href="/danh-muc/tieu-chuan" className="btn">Văn bản theo dõi</Link><Link href="/danh-muc/thau-phu" className="btn">Nhà thầu phụ</Link></div>
      </div>
      <SearchBar q={q} placeholder="Tên chỉ tiêu, mã CT-…, mã định mức DA.…, tiêu chuẩn" extra={
        <div className="field"><label htmlFor="nhom">Nhóm vật liệu</label>
          <select id="nhom" name="nhom" className="inp" defaultValue={nhom ?? ""}><option value="">Tất cả nhóm</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.no}. {g.name}</option>)}</select></div>
      } />
      {byGroup.length === 0 ? <section className="card"><Empty>Không có chỉ tiêu phù hợp.</Empty></section> : byGroup.map(({ g, items }) => (
        <section key={g.id} className="card tbl-wrap" style={{ marginBottom: 16 }}>
          <div className="card-h"><h2>{g.no}. {g.name}</h2><span className="r sm muted">{items.length} chỉ tiêu</span></div>
          <table>
            <thead><tr><th>Mã</th><th>Tên chỉ tiêu</th><th>Tiêu chuẩn thử</th><th>Đơn vị tính</th><th className="num">Đơn giá (đ)</th><th>Ghi chú</th></tr></thead>
            <tbody>
              {items.map((r) => {
                const cur = priceOn(r.prices, today);
                const nx = nextPrice(r.prices, today);
                return (
                  <tr key={r.id} style={r.active ? undefined : { opacity: 0.55 }}>
                    <td className="mono sm"><Link href={`/danh-muc/chi-tieu/${r.id}`}>{r.code}</Link>{r.normCode && <div className="muted">{r.normCode}</div>}</td>
                    <td className="wrap"><Link href={`/danh-muc/chi-tieu/${r.id}`}>{r.name}</Link></td>
                    <td className="wrap sm">{r.standards ?? <span className="muted">—</span>}</td>
                    <td>{r.unit}</td>
                    <td className="num">{cur ? fmtMoney(cur.price) : <span className="badge warn">Chưa có giá</span>}{nx && <div className="sm" style={{ color: "var(--info)" }}>{fmtMoney(nx.price)} từ {fmtDate(nx.effectiveFrom)}</div>}</td>
                    <td className="sm">
                      {r.outsourced && <span className="badge info">Thuê ngoài{r.subcontractor ? `: ${r.subcontractor.name}` : ""}</span>}
                      {!r.active && <span className="badge">Ngừng</span>}
                      {r.note && <span className="muted"> {r.note}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
