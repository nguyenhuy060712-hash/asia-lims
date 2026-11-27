import { Fragment, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { asc, ne } from "drizzle-orm";
import { db } from "@/db/client";
import { configVersion, verificationItem } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { todayVN, fmtDate } from "@/lib/catalog-core";
import type { FormSpec, LookupTable, RequirementSet } from "@/engine/types";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { PrintButton } from "@/components/print-button";

export const metadata: Metadata = { title: "Phiếu đối chiếu căn cứ" };
type SP = { ma?: string; tat_ca?: string };
const LEVEL: Record<string, string> = { g: "🟢 Đã xác minh bản gốc", y: "🟡 Nguồn thứ cấp", r: "🔴 Chưa xác minh", k: "⚫ Quyết định nội bộ" };
const dec = (n: unknown) => (typeof n === "number" ? String(n).replace(".", ",") : String(n ?? ""));
const OPS: Record<string, string> = { ">=": "≥", "<=": "≤", ">": ">", "<": "<", "=": "=", between: "trong khoảng", envelope: "bao cấp phối" };

/**
 * A12 – PHIẾU ĐỐI CHIẾU cho Quản lý kỹ thuật: mỗi mục V… một trang in, liệt kê đúng công thức / mức / bảng tra phần mềm
 * đang dùng để so với BẢN GỐC tiêu chuẩn; QLKT ghi kết quả, ký, rồi cập nhật mức xác minh trên Sổ xác minh.
 */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("cau_hinh.xem");
  const sp = await searchParams;
  const all = await db.select().from(verificationItem).orderBy(asc(verificationItem.code));
  const items = sp.ma ? all.filter((v) => v.code === sp.ma) : sp.tat_ca ? all : all.filter((v) => v.level !== "g");
  // Bản mới nhất chưa bị thay thế của mỗi cấu hình
  const cfgRows = (await db.select().from(configVersion).where(ne(configVersion.status, "ngung"))).sort((a, b) => b.version - a.version);
  const latest = new Map<string, typeof cfgRows[number]>();
  for (const c of cfgRows) if (!latest.has(`${c.kind}|${c.code}`)) latest.set(`${c.kind}|${c.code}`, c);
  const cfgs = [...latest.values()];
  const using = (code: string) => cfgs.filter((c) => ((c.content as { verification?: string[] }).verification ?? []).includes(code));

  return (
    <div className="page">
      <div className="no-print">
        <Crumb items={[["Cấu hình kỹ thuật", "/cau-hinh"], ["Sổ xác minh căn cứ", "/cau-hinh/xac-minh"], ["Phiếu đối chiếu"]]} />
        <div className="phead">
          <div className="t"><h1>Phiếu đối chiếu căn cứ ({items.length})</h1><p>In ra, mở bản gốc tiêu chuẩn đặt cạnh, đánh dấu từng dòng; sau đó cập nhật mức xác minh trên Sổ xác minh.</p></div>
          <div className="acts">
            <Link className={`btn sm ${!sp.tat_ca && !sp.ma ? "pri" : ""}`} href="/cau-hinh/xac-minh/phieu">Chưa xác minh bản gốc</Link>
            <Link className={`btn sm ${sp.tat_ca ? "pri" : ""}`} href="/cau-hinh/xac-minh/phieu?tat_ca=1">Tất cả {all.length}</Link>
            <PrintButton label="🖨 In phiếu" />
          </div>
        </div>
      </div>
      {items.map((v, idx) => {
        const list = using(v.code);
        return (
          <section key={v.code} className="card card-b" style={{ marginBottom: 16, pageBreakAfter: idx < items.length - 1 ? "always" : "auto", breakInside: "avoid-page" }}>
            <div className="acts" style={{ alignItems: "baseline" }}>
              <h2 style={{ margin: 0 }}>PHIẾU ĐỐI CHIẾU CĂN CỨ KỸ THUẬT · <span className="mono">{v.code}</span></h2>
              <span className="r sm muted">In ngày {fmtDate(todayVN())}</span>
            </div>
            <dl className="sm" style={{ display: "grid", gridTemplateColumns: "150px 1fr", gap: "4px 12px", margin: "10px 0" }}>
              <dt className="muted">Nội dung</dt><dd style={{ margin: 0 }}><b>{v.title}</b></dd>
              <dt className="muted">Nguồn đang ghi</dt><dd style={{ margin: 0 }}>{v.source || "—"}</dd>
              <dt className="muted">Việc cần kiểm</dt><dd style={{ margin: 0 }}>{v.action || "Đối chiếu từng dòng dưới đây với bản gốc"}</dd>
              <dt className="muted">Mức hiện tại</dt><dd style={{ margin: 0 }}>{LEVEL[v.level] ?? v.level}{v.verifiedOn ? ` · ${fmtDate(v.verifiedOn)}` : ""}</dd>
            </dl>
            {list.length === 0 && <p className="sm muted">Chưa cấu hình nào dùng mục này.</p>}
            {list.map((c) => (
              <div key={c.id} style={{ marginTop: 10 }}>
                <div className="sm" style={{ fontWeight: 600 }}>{c.code} – {c.name} <span className="muted">(phiên bản {c.version})</span></div>
                <table className="paper" style={{ width: "100%", borderCollapse: "collapse", marginTop: 4 }}>
                  <thead><tr><th style={{ width: "28%" }}>Mục</th><th>Phần mềm đang dùng</th><th style={{ width: 70 }}>Đúng</th><th style={{ width: 70 }}>Sai</th></tr></thead>
                  <tbody>
                    {c.kind === "bieu_mau" && (() => { const f = c.content as FormSpec; return (
                      <>
                        <tr><td>Tiêu chuẩn</td><td>{f.standard}</td><td /><td /></tr>
                        {f.constants && Object.entries(f.constants).map(([k, x]) => <tr key={k}><td>Hằng số {k}</td><td className="mono">{dec(x)}</td><td /><td /></tr>)}
                        {f.formulas.map((x) => <tr key={x.key}><td>{x.label ?? x.key}{x.unit ? ` (${x.unit})` : ""}</td><td className="mono">{x.key} = {x.expr}</td><td /><td /></tr>)}
                        {f.outlier && <tr><td>Loại mẫu lệch</td><td className="mono">{JSON.stringify(f.outlier)}</td><td /><td /></tr>}
                        {f.results.map((x) => <tr key={x.key}><td>Kết quả: {x.label}</td><td className="mono">{x.expr} · làm tròn {dec(x.step)}{x.unit ? ` ${x.unit}` : ""}</td><td /><td /></tr>)}
                      </>
                    ); })()}
                    {c.kind === "muc_yeu_cau" && (() => { const r = c.content as RequirementSet; return (
                      <>
                        <tr><td>Văn bản</td><td>{r.document}</td><td /><td /></tr>
                        {r.rules.map((x) => <tr key={x.key}><td>{x.label}</td><td>{OPS[x.op] ?? x.op} {x.value != null ? dec(x.value) : ""}{x.min != null ? ` ${dec(x.min)}` : ""}{x.max != null ? ` – ${dec(x.max)}` : ""}{x.by ? ` theo ${x.by}: ${Object.entries((x as { table?: Record<string, unknown> }).table ?? {}).map(([k, y]) => `${dec(k)}→${Array.isArray(y) ? y.map(dec).join("–") : dec(y)}`).join("; ")}` : ""}</td><td /><td /></tr>)}
                      </>
                    ); })()}
                    {c.kind === "bang_tra" && (() => { const t = c.content as LookupTable; return (
                      <tr><td>{t.name}</td><td className="mono" style={{ fontSize: 11 }}>
                        {t.kind === "2d" ? <>{t.yLabel} × {t.xLabel}: {t.ys.map((y, i) => <Fragment key={i}><br />{dec(y)}: {t.values[i].map((z) => (z == null ? "–" : dec(z))).join(" · ")}</Fragment>)}</>
                          : t.kind === "1d" ? t.points.map(([a, b]) => `${dec(a)}→${dec(b)}`).join("; ")
                          : t.bands.map((b) => `${b.from != null ? dec(b.from) : "…"}–${b.to != null ? dec(b.to) : "…"}: ${dec(b.value)}`).join("; ")}
                      </td><td /><td /></tr>
                    ); })()}
                    {c.kind === "so_mau" && <tr><td>Bảng số mẫu</td><td>Xem chi tiết trên phần mềm (mở cấu hình {c.code})</td><td /><td /></tr>}
                  </tbody>
                </table>
              </div>
            ))}
            <div className="sm" style={{ marginTop: 14, display: "grid", gap: 10 }}>
              <div>Văn bản gốc đã đối chiếu (số hiệu, năm, điều/mục, trang): ………………………………………………………………………</div>
              <div>Kết luận: ☐ Đúng hoàn toàn → 🟢 &nbsp;&nbsp; ☐ Sai/thiếu – cần sửa cấu hình &nbsp;&nbsp; ☐ Không có bản gốc – quyết định nội bộ (Giám đốc)</div>
              <div>Ghi chú: ……………………………………………………………………………………………………………………………</div>
              <div className="acts" style={{ marginTop: 18 }}><span style={{ flex: 1 }}>Người đối chiếu (ký, họ tên): ………………………</span><span style={{ flex: 1 }}>Ngày: ……/……/………</span></div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
