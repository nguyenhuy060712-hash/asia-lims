import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/dal";
import { fmtDate, fmtMoney, todayVN } from "@/lib/catalog-core";
import { AGING, debtByCustomer } from "@/lib/money-core";
import { db } from "@/db/client";
import { PageLoading } from "@/components/page-loading";
import { StepTabs } from "@/components/step-tabs";
import { Crumb, Empty } from "@/components/catalog-ui";
import { ActionForm } from "@/components/action-form";
import { customerPaymentAction } from "./actions";

export const metadata: Metadata = { title: "Công nợ" };

/** S14 – Công nợ theo khách, tuổi nợ; xuất Excel. Thu tiền ghi ở từng phiếu yêu cầu. */
async function Content() {
  const u = await requirePermission("tai_chinh.cong_no");
  const today = todayVN();
  const rows = await debtByCustomer(db, today);
  const canPay = u.access.permissions.has("tai_chinh.cong_no");
  const total = rows.reduce((t, c) => t + c.due, 0);
  const sum = (k: string) => rows.reduce((t, c) => t + c.aging[k], 0);
  return (
    <div className="page">
      <Crumb items={[["5 · Trả và thu tiền"], ["Công nợ"]]} />
      <div className="phead">
        <div className="t"><h1>Công nợ</h1><p>Thành tiền theo giá áp dụng trên phiếu; tuổi nợ tính từ ngày nhận mẫu. Thu theo từng phiếu: thẻ Tiền của phiếu. Khách trả gộp nhiều phiếu: bấm tên khách → tick các phiếu → nhập tổng số tiền → Thu – phần mềm tự chia vào phiếu nợ cũ nhất trước.</p></div>
        <div className="acts"><a className="btn" href="/api/xuat/cong-no">⬇ Xuất Excel</a></div>
      </div>
      <StepTabs step="tra" current="/cong-no" access={u.access} />
      <div className="grid g-4" style={{ marginBottom: 16 }}>
        <div className="card kpi"><div className="l">Tổng còn nợ</div><div className="v">{fmtMoney(total)}</div></div>
        {AGING.slice(1).map((a) => <div key={a.key} className="card kpi"><div className="l">{a.label}</div><div className="v" style={sum(a.key) ? { color: a.key === "d90p" ? "var(--bad)" : "var(--warn)" } : undefined}>{fmtMoney(sum(a.key))}</div></div>)}
      </div>
      <section className="card tbl-wrap">
        {rows.length === 0 ? <Empty>Chưa có phiếu đã tiếp nhận.</Empty> : (
          <table>
            <thead><tr><th>Khách hàng</th><th className="num">Thành tiền</th><th className="num">Đã thu</th><th className="num">Còn nợ</th>{AGING.map((a) => <th key={a.key} className="num">{a.label}</th>)}</tr></thead>
            <tbody>{rows.map((c) => (
              <tr key={c.customerId}>
                <td className="wrap">
                  <details><summary style={{ cursor: "pointer" }}><b style={{ fontWeight: 500 }}>{c.name}</b> <span className="mono sm muted">{c.code}</span></summary>
                    {!c.requests.length ? <div className="sm muted" style={{ marginTop: 6 }}>Không còn nợ.</div> : (
                      <ActionForm action={customerPaymentAction} resetOnOk>
                        <input type="hidden" name="customerId" value={c.customerId} />
                        <div className="sm" style={{ display: "grid", gap: 2, marginTop: 6 }}>{c.requests.sort((a, b) => b.age - a.age).map((r) => (
                          <label key={r.id} className="check sm"><input type="checkbox" name="requestId" value={r.id} defaultChecked aria-label={`Thu phiếu ${r.no ?? ""}`} /> <span><Link href={`/tiep-nhan/${r.id}`} className="mono">{r.no}</Link> · {fmtDate(r.receivedOn)} · {r.age} ngày · <b>{fmtMoney(r.due)}</b></span></label>
                        ))}</div>
                        {canPay && <div className="acts" style={{ marginTop: 6 }}>
                          <input name="amount" className="inp num" aria-label="Tổng số tiền khách trả" placeholder={`Số tiền (tối đa ${fmtMoney(c.due)})`} style={{ height: 32, width: 190 }} required />
                          <input name="paidOn" type="date" className="inp" aria-label="Ngày thu" defaultValue={today} style={{ height: 32, width: 150 }} />
                          <select name="method" className="inp" aria-label="Cách thu" defaultValue="chuyen_khoan" style={{ height: 32, width: 140 }}><option value="chuyen_khoan">Chuyển khoản</option><option value="tien_mat">Tiền mặt</option><option value="khac">Khác</option></select>
                          <input name="note" className="inp" aria-label="Ghi chú" placeholder="Ghi chú (số UNC…)" style={{ height: 32, width: 160 }} />
                          <button type="submit" className="btn sm pri">Thu gộp</button>
                        </div>}
                      </ActionForm>
                    )}
                  </details>
                </td>
                <td className="num">{fmtMoney(c.billed)}</td>
                <td className="num">{fmtMoney(c.paid)}</td>
                <td className="num"><b>{fmtMoney(c.due)}</b></td>
                {AGING.map((a) => <td key={a.key} className="num sm">{c.aging[a.key] ? fmtMoney(c.aging[a.key]) : "—"}</td>)}
              </tr>
            ))}</tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
