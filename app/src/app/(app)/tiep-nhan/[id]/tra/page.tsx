import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { contact, report, request, sample } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { fmtMoney } from "@/lib/catalog-core";
import { requestMoney } from "@/lib/money-core";
import { REPORT_KIND, SEND_VIA, type ReportKind } from "@/lib/report-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { PrimaryHotkey } from "@/components/wb-client";
import { sendReportsAction } from "../../../ket-qua/actions";

export const metadata: Metadata = { title: "Trả kết quả" };
const dt = (d: Date) => d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

/**
 * M10 – TRẢ KẾT QUẢ (Tài liệu 09 mục 11.10): chọn phiếu kết quả chưa trả · cách trả · người nhận · cảnh báo còn nợ (R07) · Ghi nhận đã trả.
 * (Gửi email/Zalo cho khách – A8 – sau này cũng dùng màn hình này.)
 */
async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("tiep_nhan.tao");
  const { id } = await params;
  const r = await db.query.request.findFirst({ where: eq(request.id, id), with: { customer: true } });
  if (!r) notFound();
  const samples = await db.select().from(sample).where(eq(sample.requestId, id)).orderBy(asc(sample.seq));
  const reports = samples.length ? await db.select().from(report).where(inArray(report.sampleId, samples.map((s) => s.id))).orderBy(asc(report.issuedAt)) : [];
  const unsent = reports.filter((x) => x.status === "hieu_luc" && !x.sentAt);
  const sent = reports.filter((x) => x.sentAt);
  const money = (await requestMoney(db, [id])).get(id);
  const ct = r.contactId ? await db.query.contact.findFirst({ where: eq(contact.id, r.contactId) }) : null;
  const code = (sid: string) => samples.find((s) => s.id === sid)?.code ?? "";

  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <PrimaryHotkey />
      <Crumb items={[["Phiếu yêu cầu", "/tiep-nhan"], [r.no ?? "Phiếu", `/tiep-nhan/${id}?the=phieu`], ["Trả kết quả"]]} />
      <div className="phead"><div className="t"><h1>Trả kết quả · {r.no}</h1><p>{r.customer.name}{ct ? ` · liên hệ ${ct.name}${ct.phone ? ` (${ct.phone})` : ""}` : ""}</p></div></div>
      {unsent.length === 0 ? (
        <section className="card card-b">Không còn phiếu kết quả nào chưa trả. <Link href={`/tiep-nhan/${id}?the=phieu`}>Về bàn làm việc phiếu</Link></section>
      ) : (
        <ActionForm action={sendReportsAction}>
          <section className="card">
            <div className="card-h"><h2>Phiếu chưa trả ({unsent.length})</h2></div>
            <div className="card-b" style={{ display: "grid", gap: 8 }}>
              {unsent.map((x) => (
                <label key={x.id} className="check">
                  <input type="checkbox" name="reportId" value={x.id} defaultChecked />
                  <span><span className="mono">{x.no}</span> · mẫu <span className="mono">{code(x.sampleId)}</span> · {x.revision ? "Bản thay thế" : REPORT_KIND[x.kind as ReportKind]} · phát hành {dt(x.issuedAt)} · <a href={`/api/phieu/${x.id}`} target="_blank" rel="noopener">xem PDF</a></span>
                </label>
              ))}
            </div>
          </section>
          <section className="card">
            <div className="card-h"><h2>Cách trả</h2></div>
            <div className="card-b" style={{ display: "grid", gap: 12 }}>
              <div className="acts" role="radiogroup" aria-label="Cách trả kết quả">
                {Object.entries(SEND_VIA).map(([k, v], i) => <label key={k} className="check"><input type="radio" name="via" value={k} defaultChecked={i === 0} /> {v}</label>)}
              </div>
              <div className="field"><label htmlFor="recipient">Người nhận</label><input id="recipient" name="recipient" className="inp" defaultValue={ct ? `${ct.name}${ct.email ? ` <${ct.email}>` : ""}` : ""} placeholder="Tên, email hoặc số Zalo người nhận" /></div>
              {money && money.due > 0 && (
                <div className="banner warn" style={{ margin: 0, display: "grid", gap: 8 }}>
                  <span>⚠ <b>Phiếu yêu cầu chưa thu đủ tiền</b> – còn {fmtMoney(money.due)} đ (đã thu {fmtMoney(money.paid)} / {fmtMoney(money.billed)} đ). <Link href={`/tiep-nhan/${id}?the=tien`}>Thu tiền trước</Link> hoặc ghi lý do vẫn trả.</span>
                  <div className="field"><label htmlFor="debtReason">Lý do vẫn trả khi chưa thu đủ (bắt buộc)</label><input id="debtReason" name="debtReason" className="inp" placeholder="Khách quen, thanh toán cuối tháng theo hợp đồng" /></div>
                </div>
              )}
              <div className="acts"><button type="submit" className="btn pri" data-primary>Ghi nhận đã trả</button><span className="hint">Ghi nhật ký: phiếu nào, cách trả, người nhận, ai ghi.</span></div>
            </div>
          </section>
        </ActionForm>
      )}
      {sent.length > 0 && (
        <section className="card" style={{ marginTop: 16 }}>
          <div className="card-h"><h2>Đã trả ({sent.length})</h2></div>
          <div className="tbl-wrap"><table className="stack-sm"><tbody>{sent.map((x) => (
            <tr key={x.id}><td className="mono">{x.no}</td><td className="sm">{SEND_VIA[x.sentVia ?? ""] ?? x.sentVia}{x.sentTo ? ` · ${x.sentTo}` : ""}</td><td className="sm muted">{x.sentAt ? dt(x.sentAt) : ""}</td></tr>
          ))}</tbody></table></div>
        </section>
      )}
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
