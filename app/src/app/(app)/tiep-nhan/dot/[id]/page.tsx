import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { materialGroup } from "@/db/schema";
import { requireAnyPermission } from "@/lib/dal";
import { fmtDate, fmtMoney, todayVN } from "@/lib/catalog-core";
import { batchOverview } from "@/lib/intake-core";
import { REQUEST_STEPS, requestStep } from "@/lib/workbench-core";
import { ObjIcon } from "@/components/icons";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { SegBar, StatusTag } from "@/components/workbench-ui";
import { PrimaryHotkey } from "@/components/wb-client";
import { addGroupAction, batchPaymentAction, confirmBatchAction } from "../actions";

export const metadata: Metadata = { title: "Lần nhận" };

/** M11 – Tiến độ chung của đợt nhận: các phiếu, nhận mẫu tất cả, in tem tất cả, thu tiền gộp, trả kết quả gộp */
async function Content({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireAnyPermission(["tiep_nhan.tao", "tai_chinh.cong_no", "thu_nghiem.phan_cong", "ket_qua.duyet"]);
  const { id } = await params;
  const ov = await batchOverview(db, id);
  if (!ov) notFound();
  const has = (p: Parameters<typeof u.access.permissions.has>[0]) => u.access.permissions.has(p);
  const groups = await db.select().from(materialGroup).orderBy(asc(materialGroup.no));
  const drafts = ov.rows.filter((x) => x.r.status === "nhap");
  const received = ov.rows.filter((x) => x.r.status === "da_tiep_nhan");
  const gname = (n: number) => groups.find((g) => g.no === n)?.name ?? `Nhóm ${n}`;
  const today = todayVN();
  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <PrimaryHotkey />
      <Crumb items={[["Phiếu yêu cầu", "/tiep-nhan"], [`Lần nhận ${ov.b.code}`]]} />
      <div className="phead">
        <ObjIcon kind="phieu" />
        <div className="t"><h1>Lần nhận {ov.b.code}</h1><p>{ov.b.customer.name}{ov.b.project ? ` · công trình ${ov.b.project}` : ""} · {ov.rows.length} phiếu · tạo {fmtDate(ov.b.createdAt.toISOString().slice(0, 10))}</p></div>
        <div className="acts">
          {drafts.length > 0 && has("tiep_nhan.tao") && (
            <ActionForm action={confirmBatchAction} className="acts">
              <input type="hidden" name="batchId" value={id} />
              <label className="check sm"><input type="checkbox" name="allowShort" /> Khách đồng ý nhận thiếu mẫu</label>
              <button className="btn pri" data-primary>Nhận mẫu tất cả ({drafts.length} phiếu)</button>
            </ActionForm>
          )}
          {received.length > 0 && has("tiep_nhan.tao") && <Link href={`/tiep-nhan/dot/${id}/tem`} className="btn">In tem cả lần nhận</Link>}
          {ov.unsent.length > 0 && has("tiep_nhan.tao") && <Link href={`/tiep-nhan/dot/${id}/tra`} className={`btn${drafts.length ? "" : " pri"}`}>Trả kết quả gộp ({ov.unsent.length})</Link>}
        </div>
      </div>
      <SegBar tasks={ov.tasks} />
      <section className="card" style={{ marginTop: 12 }}>
        <div className="card-h"><h2>Các phiếu trong lần nhận</h2></div>
        <div className="tbl-wrap"><table>
          <thead><tr><th>Phiếu</th><th>Nhóm vật liệu</th><th>Mẫu</th><th>Bước</th><th>Tiến độ</th><th className="num">Còn phải thu</th><th>Hạn trả</th></tr></thead>
          <tbody>{ov.rows.map((x) => {
            const step = requestStep({ status: x.r.status, tasks: x.tasks.map((t) => ({ ...t, outsourced: false, started: t.status !== "cho_chuan_bi" })), unsentReports: x.unsent.length, moneyDue: x.money?.due ?? 0 });
            return (
              <tr key={x.r.id}>
                <td className="mono sm"><Link href={`/tiep-nhan/${x.r.id}`}>{x.r.no ?? "Nháp – khai mẫu"}</Link></td>
                <td className="sm">{x.r.groupNo}. {gname(x.r.groupNo)}</td>
                <td className="sm">{x.samples.length || <span className="text-warn">Chưa khai</span>}</td>
                <td className="sm">{step < 0 ? <StatusTag tone="gray" sym="✕" text="Đã hủy" /> : <StatusTag tone={step === 0 ? "gray" : step >= 3 ? "green" : step === 2 ? "yellow" : "blue"} sym={step >= 3 ? "✓" : "■"} text={REQUEST_STEPS[step]} />}</td>
                <td style={{ minWidth: 140 }}><SegBar tasks={x.tasks} legend={false} /></td>
                <td className="num sm">{x.money && x.money.due > 0 ? fmtMoney(x.money.due) : "–"}</td>
                <td className="sm" style={x.r.dueOn && x.r.dueOn < today && step < 4 ? { color: "var(--bad-fg)", fontWeight: 600 } : undefined}>{fmtDate(x.r.dueOn)}</td>
              </tr>
            );
          })}</tbody>
        </table></div>
        {has("tiep_nhan.tao") && (
          <div className="card-b div-t">
            <ActionForm action={addGroupAction} className="acts">
              <input type="hidden" name="batchId" value={id} />
              <select name="groupNo" className="inp" aria-label="Nhóm vật liệu thêm vào lần nhận" defaultValue="" style={{ width: 280 }}><option value="" disabled>— Thêm nhóm vật liệu —</option>{groups.map((g) => <option key={g.id} value={g.no}>{g.no}. {g.name}</option>)}</select>
              <button className="btn sm">Thêm phiếu vào lần nhận</button>
            </ActionForm>
          </div>
        )}
      </section>
      {drafts.length > 0 && <div className="banner info" style={{ marginTop: 12 }}><span>Khai mẫu và chỉ tiêu ở từng phiếu nháp (bấm số phiếu ở bảng trên – lưới dán từ Excel như phiếu lẻ), rồi quay lại bấm <b>Nhận mẫu tất cả</b>. Phiếu nào còn lỗi sẽ được báo riêng, phiếu khác vẫn nhận.</span></div>}
      {has("tai_chinh.cong_no") && received.length > 0 && (
        <section className="card" style={{ marginTop: 16 }}>
          <div className="card-h"><h2>Thu tiền gộp</h2><span className="r sm">Còn phải thu cả lần nhận: <b>{fmtMoney(ov.due)} đ</b></span></div>
          {ov.due > 0 ? (
            <div className="card-b">
              <ActionForm action={batchPaymentAction} resetOnOk>
                <input type="hidden" name="batchId" value={id} />
                <div className="grid g-2">
                  <div className="field"><label htmlFor="amount">Số tiền khách trả (đ)</label><input id="amount" name="amount" className="inp" inputMode="numeric" defaultValue={fmtMoney(ov.due)} required /></div>
                  <div className="field"><label htmlFor="paidOn">Ngày thu</label><input id="paidOn" name="paidOn" type="date" className="inp" defaultValue={today} /></div>
                  <div className="field"><label htmlFor="method">Hình thức</label><select id="method" name="method" className="inp"><option value="chuyen_khoan">Chuyển khoản</option><option value="tien_mat">Tiền mặt</option><option value="khac">Khác</option></select></div>
                  <div className="field"><label htmlFor="note">Ghi chú</label><input id="note" name="note" className="inp" placeholder="Số UNC, người nộp" /></div>
                </div>
                <div className="acts"><button className="btn">Ghi thu gộp</button><span className="hint">Phần mềm chia vào các phiếu còn nợ, phiếu nhận trước trừ trước; mỗi phiếu một dòng thu ghi mã lần nhận.</span></div>
              </ActionForm>
            </div>
          ) : <div className="card-b sm muted">Đã thu đủ.</div>}
        </section>
      )}
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
