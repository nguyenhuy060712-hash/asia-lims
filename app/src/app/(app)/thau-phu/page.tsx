import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq, isNull } from "drizzle-orm";
import { db } from "@/db/client";
import { subcontract, subcontractor } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { subcontractQueue } from "@/lib/b13-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { StepTabs } from "@/components/step-tabs";
import { Crumb, Empty } from "@/components/catalog-ui";
import { receiveSubAction, sendSubAction } from "./actions";

export const metadata: Metadata = { title: "Thầu phụ" };

/** S24 – Gửi mẫu thầu phụ, nhận kết quả + phiếu gốc */
async function Content() {
  const u = await requirePermission("thu_nghiem.thue_ngoai");
  const rows = await subcontractQueue(db);
  const subs = await db.select().from(subcontractor).where(eq(subcontractor.active, true)).orderBy(asc(subcontractor.name));
  const pending = rows.filter((r) => r.a.status === "cho_gui");
  const sent = rows.filter((r) => r.a.status === "da_gui");
  const sends = sent.length ? await db.select().from(subcontract).where(isNull(subcontract.receivedOn)) : [];
  const today = todayVN();
  return (
    <div className="page">
      <Crumb items={[["Thử nghiệm"], ["Thuê ngoài"]]} />
      <div className="phead"><div className="t"><h1>Thuê ngoài</h1><p>Chỉ tiêu thuê ngoài (ASIA tự quyết khi nhận). Phiếu kết quả ghi rõ chỉ tiêu do thầu phụ thực hiện; lưu phiếu gốc của thầu phụ.</p></div></div>
      <StepTabs step="thu" current="/thau-phu" access={u.access} />
      <section className="card" style={{ marginBottom: 16 }}>
        <div className="card-h"><h2>Chờ gửi ({pending.length})</h2></div>
        {pending.length === 0 ? <Empty>Không có chỉ tiêu chờ gửi.</Empty> : subs.length === 0 ? <div className="card-b muted">Chưa có nhà thầu phụ – thêm ở <Link href="/danh-muc/thau-phu">Danh mục › Nhà thầu phụ</Link>.</div> : (
          <ActionForm action={sendSubAction} className="">
            <div className="tbl-wrap"><table><tbody>{pending.map((r) => (
              <tr key={r.a.id}><td style={{ width: 30 }}><input type="checkbox" name="assignmentId" value={r.a.id} defaultChecked aria-label={`Chọn ${r.code}`} /></td><td className="mono sm"><Link href={`/mau/${r.sampleId}`}>{r.code}</Link></td><td className="wrap sm">{r.pname}</td><td className="sm">hạn {fmtDate(r.dueOn)}</td></tr>
            ))}</tbody></table></div>
            <div className="card-b acts" style={{ alignItems: "flex-end", borderTop: "1px solid var(--line)" }}>
              <div className="field" style={{ minWidth: 240 }}><label htmlFor="subcontractorId">Nhà thầu phụ</label><select id="subcontractorId" name="subcontractorId" className="inp" defaultValue={pending[0]?.defaultSub ?? subs[0].id}>{subs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
              <div className="field"><label htmlFor="sentOn">Ngày gửi</label><input id="sentOn" name="sentOn" type="date" className="inp" defaultValue={today} /></div>
              <button type="submit" className="btn pri">Ghi đã gửi</button>
            </div>
          </ActionForm>
        )}
      </section>
      <section className="card">
        <div className="card-h"><h2>Đã gửi – chờ kết quả ({sent.length})</h2></div>
        {sent.length === 0 ? <Empty>Không có chỉ tiêu đang chờ thầu phụ.</Empty> : sent.map((r) => {
          const sc = sends.find((x) => x.assignmentId === r.a.id);
          const sub = subs.find((x) => x.id === sc?.subcontractorId);
          return (
            <ActionForm key={r.a.id} action={receiveSubAction} className="">
              <input type="hidden" name="assignmentId" value={r.a.id} />
              <input type="hidden" name="unit" value={r.unit} />
              <div className="card-b" style={{ borderTop: "1px solid var(--line)", display: "grid", gap: 8 }}>
                <div className="sm"><Link href={`/mau/${r.sampleId}`} className="mono">{r.code}</Link> · {r.pname} · gửi {sub?.name ?? ""} ngày {fmtDate(sc?.sentOn)}</div>
                <div className="acts" style={{ alignItems: "flex-end" }}>
                  <div className="field" style={{ width: 160 }}><label htmlFor={`r-${r.a.id}`}>Kết quả ({r.unit})</label><input id={`r-${r.a.id}`} name="result" className="inp" required /></div>
                  <div className="field" style={{ width: 180 }}><label htmlFor={`n-${r.a.id}`}>Số phiếu của thầu phụ</label><input id={`n-${r.a.id}`} name="reportNo" className="inp" required /></div>
                  <div className="field"><label htmlFor={`d-${r.a.id}`}>Ngày nhận</label><input id={`d-${r.a.id}`} name="receivedOn" type="date" className="inp" defaultValue={today} /></div>
                  <div className="field"><label htmlFor={`f-${r.a.id}`}>Phiếu gốc (PDF/ảnh)</label><input id={`f-${r.a.id}`} name="file" type="file" accept="application/pdf,image/*" className="inp" style={{ paddingTop: 6 }} /></div>
                  <button type="submit" className="btn pri">Nhận kết quả</button>
                </div>
              </div>
            </ActionForm>
          );
        })}
      </section>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
