import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { report } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { fmtMoney } from "@/lib/catalog-core";
import { batchOverview } from "@/lib/intake-core";
import { SEND_VIA } from "@/lib/report-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { PrimaryHotkey } from "@/components/wb-client";
import { sendReportsAction } from "../../../../ket-qua/actions";

export const metadata: Metadata = { title: "Trả kết quả gộp" };

/** Trả kết quả gộp theo đợt (M10 cho cả đợt): một lần ghi nhận nhiều phiếu của nhiều phiếu yêu cầu + tải một gói PDF */
async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("tiep_nhan.tao");
  const { id } = await params;
  const ov = await batchOverview(db, id);
  if (!ov) notFound();
  const reps = ov.unsent.length ? await db.select({ id: report.id, no: report.no, sampleId: report.sampleId }).from(report).where(inArray(report.id, ov.unsent.map((x) => x.id))) : [];
  const code = (sid: string) => ov.rows.flatMap((x) => x.samples).find((s) => s.id === sid)?.code ?? "";
  const reqNo = (sid: string) => ov.rows.find((x) => x.samples.some((s) => s.id === sid))?.r.no ?? "";
  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <PrimaryHotkey />
      <Crumb items={[["Phiếu yêu cầu", "/tiep-nhan"], [`Lần nhận ${ov.b.code}`, `/tiep-nhan/dot/${id}`], ["Trả kết quả gộp"]]} />
      <div className="phead"><div className="t"><h1>Trả kết quả gộp · {ov.b.code}</h1><p>{ov.b.customer.name}{ov.b.project ? ` · ${ov.b.project}` : ""}</p></div>
        {reps.length > 0 && <div className="acts"><a className="btn" href={`/api/dot/${id}/goi`}>⬇ Tải một gói PDF ({reps.length} phiếu)</a></div>}
      </div>
      {reps.length === 0 ? <section className="card card-b">Không còn phiếu kết quả nào chưa trả trong lần nhận. <Link href={`/tiep-nhan/dot/${id}`}>Về lần nhận</Link></section> : (
        <ActionForm action={sendReportsAction}>
          <section className="card">
            <div className="card-h"><h2>Phiếu chưa trả ({reps.length})</h2></div>
            <div className="card-b" style={{ display: "grid", gap: 8 }}>
              {reps.map((x) => <label key={x.id} className="check"><input type="checkbox" name="reportId" value={x.id} defaultChecked /> <span><span className="mono">{x.no}</span> · mẫu <span className="mono">{code(x.sampleId)}</span> · phiếu YC <span className="mono">{reqNo(x.sampleId)}</span> · <a href={`/api/phieu/${x.id}`} target="_blank" rel="noopener">xem PDF</a></span></label>)}
            </div>
          </section>
          <section className="card">
            <div className="card-h"><h2>Cách trả</h2></div>
            <div className="card-b" style={{ display: "grid", gap: 12 }}>
              <div className="acts" role="radiogroup" aria-label="Cách trả kết quả">{Object.entries(SEND_VIA).map(([k, v], i) => <label key={k} className="check"><input type="radio" name="via" value={k} defaultChecked={i === 0} /> {v}</label>)}</div>
              <div className="field"><label htmlFor="recipient">Người nhận</label><input id="recipient" name="recipient" className="inp" placeholder="Tên, email hoặc số Zalo người nhận" /></div>
              {ov.due > 0 && (
                <div className="banner warn" style={{ margin: 0, display: "grid", gap: 8 }}>
                  <span>⚠ <b>Lần nhận chưa thu đủ tiền</b> – còn {fmtMoney(ov.due)} đ. <Link href={`/tiep-nhan/dot/${id}`}>Thu tiền gộp trước</Link> hoặc ghi lý do vẫn trả.</span>
                  <div className="field"><label htmlFor="debtReason">Lý do vẫn trả khi chưa thu đủ (bắt buộc)</label><input id="debtReason" name="debtReason" className="inp" /></div>
                </div>
              )}
              <div className="acts"><button type="submit" className="btn pri" data-primary>Ghi nhận đã trả</button><span className="hint">Một lần ghi nhận cho mọi phiếu đã chọn; nhật ký ghi từng phiếu.</span></div>
            </div>
          </section>
        </ActionForm>
      )}
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
