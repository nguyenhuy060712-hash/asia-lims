import { Suspense } from "react";
import type { Metadata } from "next";
import { requirePermission } from "@/lib/dal";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { rowLabelsOf } from "@/engine/run";
import { dueForKey, specsFor } from "@/lib/session-data";
import { PageLoading } from "@/components/page-loading";
import { Crumb, Empty } from "@/components/catalog-ui";
import { PrintButton } from "@/components/print-button";

export const metadata: Metadata = { title: "Phiếu ghi số liệu" };
type SP = { pt?: string };

/** Phiếu ghi giấy trắng (Tài liệu 03 mục 10.1): đúng ô theo biểu mẫu, đủ hàng cho số viên mỗi mẫu */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("thu_nghiem.nhap");
  const { pt } = await searchParams;
  const list = pt ? await dueForKey(pt) : [];
  const { forms } = await specsFor(list.map((r) => r.a.formConfigId), []);
  return (
    <div className="page">
      <Crumb items={[["Việc của tôi", "/viec"], ["Phiếu ghi số liệu"]]} />
      <div className="phead no-print">
        <div className="t"><h1>Phiếu ghi số liệu · {list[0]?.p.name ?? ""}</h1><p>In ra, ghi khi thử; sau đó mở phiên thử chế độ “từ phiếu giấy”, nhập lại và chụp ảnh phiếu đính kèm.</p></div>
        <div className="acts"><PrintButton /></div>
      </div>
      {!list.length ? <section className="card"><Empty>Không có mẫu.</Empty></section> : (
        <div style={{ display: "grid", gap: 16 }}>
          <div className="print-only"><b>ASIA – PHIẾU GHI SỐ LIỆU THỬ NGHIỆM</b> · {list[0].p.name} · In ngày {fmtDate(todayVN())}</div>
          {list.map((r) => {
            const spec = r.a.formConfigId ? forms[r.a.formConfigId] : null;
            const labels = spec ? rowLabelsOf(spec, r.s.attrs as Record<string, string>) ?? [] : [];
            const perRow = spec?.inputs.filter((i) => i.perRow) ?? [];
            const one = spec?.inputs.filter((i) => !i.perRow) ?? [];
            return (
              <section key={r.a.id} className="card" style={{ breakInside: "avoid" }}>
                <div className="card-h"><h2 className="mono">{r.s.code}</h2><span className="sm">{spec?.standard ?? r.p.name}</span><span className="r sm muted">{r.a.allocation ?? ""} · lần {r.a.attempt}</span></div>
                <div className="card-b sm">{r.s.nameRaw}</div>
                {one.length > 0 && <div className="card-b sm" style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>{one.map((i) => <span key={i.key}>{i.label}{i.unit ? ` (${i.unit})` : ""}: ______________</span>)}</div>}
                {perRow.length > 0 && (
                  <table className="paper"><thead><tr><th>{spec!.rows.label}</th>{perRow.map((i) => <th key={i.key}>{i.label}{i.unit ? ` (${i.unit})` : ""}</th>)}</tr></thead>
                    <tbody>{labels.map((l) => <tr key={l}><td>{l}</td>{perRow.map((i) => <td key={i.key} />)}</tr>)}</tbody></table>
                )}
                {!spec && <div className="card-b">Kết quả ({r.p.unit}): ______________</div>}
                <div className="card-b sm muted">Thiết bị: ____________ · Nhiệt độ/độ ẩm: ______ · Người thử: ____________ · Ngày giờ: ____________</div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
