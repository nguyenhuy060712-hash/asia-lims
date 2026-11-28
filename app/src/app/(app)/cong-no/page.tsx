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

export const metadata: Metadata = { title: "Công nợ" };

/** S14 – Công nợ theo khách, tuổi nợ; xuất Excel. Thu tiền ghi ở từng phiếu yêu cầu. */
async function Content() {
  const u = await requirePermission("tai_chinh.cong_no");
  const today = todayVN();
  const rows = await debtByCustomer(db, today);
  const total = rows.reduce((t, c) => t + c.due, 0);
  const sum = (k: string) => rows.reduce((t, c) => t + c.aging[k], 0);
  return (
    <div className="page">
      <Crumb items={[["Trả kết quả và thu tiền"], ["Công nợ"]]} />
      <div className="phead">
        <div className="t"><h1>Công nợ</h1><p>Thành tiền theo giá áp dụng trên phiếu; tuổi nợ tính từ ngày nhận mẫu. Ghi thu tiền trong từng phiếu yêu cầu.</p></div>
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
                    <div className="sm" style={{ display: "grid", gap: 2, marginTop: 6 }}>{c.requests.sort((a, b) => b.age - a.age).map((r) => <div key={r.id}><Link href={`/tiep-nhan/${r.id}`} className="mono">{r.no}</Link> · {fmtDate(r.receivedOn)} · {r.age} ngày · <b>{fmtMoney(r.due)}</b></div>)}{!c.requests.length && <span className="muted">Không còn nợ.</span>}</div>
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
