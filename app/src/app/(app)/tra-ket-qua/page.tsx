import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db/client";
import { listRequests } from "@/lib/request-list";
import { requireAnyPermission } from "@/lib/dal";
import { fmtDate } from "@/lib/catalog-core";
import { ObjIcon } from "@/components/icons";
import { PageLoading } from "@/components/page-loading";
import { Crumb, Empty, SearchBar } from "@/components/catalog-ui";
import { StepTabs } from "@/components/step-tabs";
import { Bulk } from "@/components/bulk";
import { requestMoney } from "@/lib/money-core";
import { fmtMoney } from "@/lib/catalog-core";
import { SEND_VIA } from "@/lib/report-core";
import { sendManyAction } from "../ket-qua/actions";

export const metadata: Metadata = { title: "Trả kết quả" };
type SP = { q?: string; trang?: string };

/** Bước 4 – Chờ trả: mọi phiếu yêu cầu có phiếu kết quả đã phát hành mà chưa trả khách (cùng bộ lọc "Chờ trả" của M2) */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireAnyPermission(["tiep_nhan.tao", "tai_chinh.cong_no"]);
  const sp = await searchParams;
  const q = sp.q;
  const { rows, total, page, pages } = await listRequests(db, { q, loc: "cho_tra", page: Number(sp.trang) || 1 });
  const canReturn = u.access.permissions.has("tiep_nhan.tao");
  const money = rows.length ? await requestMoney(db, rows.map((r) => r.id)) : new Map();
  const link = (n: number) => `/tra-ket-qua?${new URLSearchParams(Object.entries({ q, trang: String(n) }).filter(([, v]) => v) as [string, string][])}`;
  return (
    <div className="page">
      <Crumb items={[["5 · Trả và thu tiền"], ["Chờ trả"]]} />
      <div className="phead">
        <ObjIcon kind="phieu" />
        <div className="t"><h1>Chờ trả · {total.toLocaleString("vi-VN")} phiếu yêu cầu</h1><p>Phiếu yêu cầu có phiếu kết quả đã phát hành nhưng chưa trả khách. Trả một phiếu: bấm Trả kết quả. Trả nhiều phiếu một lần: tick các phiếu → chọn cách trả, người nhận → Trả. Còn nợ vẫn trả được – phần mềm nhắc số nợ, lý do không bắt buộc. Thu gộp nhiều phiếu: thẻ Công nợ.</p></div>
      </div>
      <StepTabs step="tra" current="/tra-ket-qua" access={u.access} />
      <SearchBar q={q} placeholder="Số phiếu, khách hàng, mã mẫu, tên mẫu" />
      <Bulk unit="phiếu" actions={canReturn ? [{ label: "Trả kết quả ✓", action: sendManyAction, field: "requestId", pri: true, extra: <>
        <select name="via" className="inp sm" aria-label="Cách trả" defaultValue="email" style={{ width: 140 }}>{Object.entries(SEND_VIA).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <input name="recipient" className="inp sm" aria-label="Người nhận" placeholder="Người nhận" style={{ width: 170 }} />
        <input name="debtReason" className="inp sm" aria-label="Ghi chú nếu còn nợ (không bắt buộc)" placeholder="Ghi chú nếu còn nợ (không bắt buộc)" style={{ width: 230 }} />
      </> }] : []}>
      <section className="card tbl-wrap">
        {rows.length === 0 ? <Empty>{q ? "Không có phiếu chờ trả nào khớp." : "Không có phiếu nào chờ trả."}</Empty> : (
          <table>
            <thead><tr>{canReturn && <th style={{ width: 32 }}><input type="checkbox" data-pick-all aria-label="Chọn tất cả" /></th>}<th>Số phiếu</th><th>Khách hàng</th><th className="num">Mẫu</th><th>Ngày nhận</th><th>Hạn trả</th><th className="num">Còn nợ</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  {canReturn && <td><input type="checkbox" name="pick" value={r.id} aria-label={`Chọn phiếu ${r.no}`} /></td>}
                  <td className="mono sm"><Link href={`/tiep-nhan/${r.id}`}>{r.no}</Link>{r.customerRef && <div className="muted">KH: {r.customerRef}</div>}</td>
                  <td className="wrap">{r.customer.name}</td>
                  <td className="num">{r.samples.length}</td>
                  <td className="sm">{fmtDate(r.receivedOn)}</td>
                  <td className="sm">{r.dueOn ? fmtDate(r.dueOn) : "—"}</td>
                  <td className="num sm">{(money.get(r.id)?.due ?? 0) > 0 ? <span className="text-bad">{fmtMoney(money.get(r.id)!.due)}</span> : "—"}</td>
                  <td>{canReturn ? <Link className="btn sm pri" href={`/tiep-nhan/${r.id}/tra`}>Trả kết quả</Link> : <Link className="btn sm" href={`/tiep-nhan/${r.id}`}>Mở phiếu</Link>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      </Bulk>
      {pages > 1 && (
        <nav className="acts" aria-label="Phân trang" style={{ marginTop: 12, alignItems: "center" }}>
          {page > 1 && <Link className="btn sm" href={link(page - 1)}>‹ Trang trước</Link>}
          <span className="sm muted">Trang {page}/{pages} · {total.toLocaleString("vi-VN")} phiếu</span>
          {page < pages && <Link className="btn sm" href={link(page + 1)}>Trang sau ›</Link>}
        </nav>
      )}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
