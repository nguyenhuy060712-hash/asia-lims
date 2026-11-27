import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db/client";
import { requirePermission } from "@/lib/dal";
import { queue, type QueueRow } from "@/lib/queue-data";
import { labSettings, todayVN } from "@/lib/lab-core";
import { SELF_TICKS, grantActive, grantsOf } from "@/lib/workflow-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { SampleResultCard } from "@/components/queue-ui";
import { returnAction } from "../ket-qua/actions";
import { checkAction, retestRequestAction, selfIssueAction, uncheckAction } from "../ket-qua/workflow-actions";

export const metadata: Metadata = { title: "Kiểm" };

/** Ô tick tự kiểm bắt buộc (M14 tối thiểu) */
function SelfIssueForm({ r, waitMin, canPartial }: { r: QueueRow; waitMin: number; canPartial: boolean }) {
  const last = Math.max(0, ...r.items.filter((i) => i.status === "da_nhap" && i.enteredAt).map((i) => new Date(i.enteredAt!).getTime()));
  const readyAt = new Date(last + waitMin * 60_000);
  return (
    <ActionForm action={selfIssueAction}>
      <input type="hidden" name="sampleId" value={r.s.id} />
      <div className="card-b" style={{ display: "grid", gap: 6, borderTop: "1px solid var(--line)" }}>
        <b className="sm">Tự kiểm bắt buộc – xem lại toàn bộ kết quả, cảnh báo ở trên rồi tick đủ 3 ô:</b>
        {Object.entries(SELF_TICKS).map(([k, v]) => <label key={k} className="check sm"><input type="checkbox" name={`tick_${k}`} /> {v}</label>)}
        {waitMin > 0 && <span className="hint">Được tự kiểm từ {readyAt.toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" })} (chờ tối thiểu {waitMin} phút sau khi bấm Xong).</span>}
        {r.plan?.pending.length || r.items.some((i) => !["da_nhap", "da_soat_xet", "da_phat_hanh"].includes(i.status)) ? (
          canPartial
            ? <div className="field"><label htmlFor={`pr-${r.s.id}`}>Còn việc chưa xong – lý do phát hành từng phần</label><input id={`pr-${r.s.id}`} name="partialReason" className="inp" placeholder="Khách cần gấp phần đã xong" /></div>
            : <span className="hint">Mẫu còn việc chưa xong – chỉ tự kiểm được; phát hành khi đủ (hoặc người có quyền phát hành từng phần).</span>
        ) : <label className="check sm"><input type="checkbox" name="overall" /> In kết luận chung cho cả mẫu (phiếu cuối)</label>}
        <div className="acts"><button type="submit" className="btn pri">Tự kiểm và phát hành</button><span className="sm muted">Hoặc để nguyên cho người khác kiểm (cách A) – không cần bấm gì.</span></div>
      </div>
    </ActionForm>
  );
}

/** Kiểm theo VIỆC (gỡ T1, T2): việc nào xong là kiểm được; người kiểm ≠ người thử chính việc đó */
async function Content({ searchParams }: { searchParams: Promise<{ chi?: string }> }) {
  const u = await requirePermission("ket_qua.soat_xet");
  // ?chi=<mã mẫu,…>: chỉ các mẫu vừa xong ở mẻ thử (đi thẳng từ M5 sang Tự kiểm – M14)
  const only = ((await searchParams).chi ?? "").split(",").filter(Boolean);
  const rows = (await queue("kiem")).filter((r) => !only.length || only.includes(r.s.id));
  const today = todayVN();
  const hasGrant = (await grantsOf(db, u.id)).some((g) => grantActive(g, today)) && u.access.permissions.has("ket_qua.duyet");
  const { selfCheckWaitMin } = await labSettings(db);
  const canPartial = u.access.permissions.has("ket_qua.phat_hanh_tung_phan");
  const own = (r: QueueRow) => r.items.some((i) => i.status === "da_nhap" && i.enteredBy === u.id);
  const groups = [
    { key: "dat", title: "✅ Toàn đạt, không cảnh báo" },
    { key: "canh_bao", title: "⚠ Có cảnh báo: viên bị loại, sai lệch phương pháp, cấu hình dùng có điều kiện, số liệu bất thường" },
    { key: "khong_dat", title: "❌ Có chỉ tiêu không đạt" },
  ] as const;
  const mineRows = hasGrant ? rows.filter(own) : [];
  return (
    <div className="page">
      <Crumb items={[["Kiểm"]]} />
      {only.length > 0 && <div className="banner info"><span>Đang xem {rows.length} mẫu vừa xong ở mẻ thử. <Link href="/soat-xet">Xem tất cả việc chờ kiểm</Link></span></div>}
      <div className="phead"><div className="t"><h1>Kiểm · {rows.length} mẫu có việc chờ kiểm</h1><p>Kiểm từng việc ngay khi việc đó có kết quả – không chờ cả mẫu. Người kiểm phải khác người thử chính việc đó (bốn mắt theo việc).</p></div></div>
      {mineRows.length > 0 && (
        <section style={{ marginBottom: 24 }}>
          <h2>🧑‍🔬 Việc bạn tự thử – bạn có quyền “Làm trọn quy trình”</h2>
          <div className="grid">{mineRows.map((r) => <SampleResultCard key={r.s.id + "self"} r={r}><SelfIssueForm r={r} waitMin={selfCheckWaitMin} canPartial={canPartial} /></SampleResultCard>)}</div>
        </section>
      )}
      {rows.length === 0 ? <section className="card"><Empty>Không có việc chờ kiểm.</Empty></section> : groups.map((g) => {
        const list = rows.filter((r) => r.bucket === g.key);
        if (!list.length) return null;
        return (
          <section key={g.key} style={{ marginBottom: 24 }}>
            <ActionForm action={checkAction} className="">
              <div className="acts" style={{ alignItems: "center", marginBottom: 10 }}>
                <h2 style={{ margin: 0 }}>{g.title} ({list.length})</h2>
                <span style={{ marginLeft: "auto" }} />
                {list.some((r) => r.needsAck) && <label className="check sm"><input type="checkbox" name="ack" /> Đã xem các cảnh báo cần xác nhận (K09, K13)</label>}
                <button type="submit" className="btn pri">Kiểm các việc đã chọn</button>
              </div>
              <div className="grid">
                {list.map((r) => (
                  <SampleResultCard key={r.s.id} r={r} itemCheck={{ name: "assignmentId", show: (i) => i.status === "da_nhap" && !i.pause, disabled: (i) => i.enteredBy === u.id, checked: (i) => g.key === "dat" && i.enteredBy !== u.id }}>
                    {own(r) && <div className="card-b sm muted">Việc có ô chọn mờ là việc bạn tự thử – cần người khác kiểm{hasGrant ? " hoặc dùng “Tự kiểm và phát hành” ở trên" : " hoặc Giám đốc"}.</div>}
                  </SampleResultCard>
                ))}
              </div>
            </ActionForm>
            {list.map((r) => (
              <details key={r.s.id + "rt"} style={{ marginTop: 8 }}>
                <summary className="sm" style={{ cursor: "pointer" }}>Trả lại / yêu cầu thử lại / bỏ kiểm – {r.s.code}</summary>
                <div className="grid g-2" style={{ gap: 12 }}>
                  <ActionForm action={returnAction}>
                    <b className="sm">Trả lại người thử (chỉ việc chọn về “Tới hạn thử”)</b>
                    <div className="perm-grid" style={{ gap: 6 }}>{r.items.filter((i) => i.status === "da_nhap" || i.status === "da_soat_xet").map((i) => <label key={i.id} className="check sm"><input type="checkbox" name="assignmentId" value={i.id} /> {i.name}</label>)}</div>
                    <div className="field"><label htmlFor={`n-${r.s.id}`}>Lý do</label><input id={`n-${r.s.id}`} name="note" className="inp" required placeholder="Kiểm tra lại lực phá hủy viên 3…" /></div>
                    <button type="submit" className="btn sm">Trả lại</button>
                  </ActionForm>
                  <ActionForm action={retestRequestAction}>
                    <b className="sm">Yêu cầu thử lại (kết quả bất thường) – lần cũ ghi “không dùng”</b>
                    <select name="assignmentId" className="inp" aria-label="Việc cần thử lại">{r.items.filter((i) => i.status === "da_nhap" || i.status === "da_soat_xet").map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}</select>
                    <div className="field"><label htmlFor={`rr-${r.s.id}`}>Lý do</label><input id={`rr-${r.s.id}`} name="reason" className="inp" required /></div>
                    <button type="submit" className="btn sm">Yêu cầu thử lại</button>
                  </ActionForm>
                  {r.items.some((i) => i.status === "da_soat_xet") && (
                    <ActionForm action={uncheckAction}>
                      <b className="sm">Bỏ kiểm (phát hiện sai trước khi phát hành)</b>
                      <div className="perm-grid" style={{ gap: 6 }}>{r.items.filter((i) => i.status === "da_soat_xet").map((i) => <label key={i.id} className="check sm"><input type="checkbox" name="assignmentId" value={i.id} /> {i.name}</label>)}</div>
                      <div className="field"><label htmlFor={`uc-${r.s.id}`}>Lý do</label><input id={`uc-${r.s.id}`} name="reason" className="inp" required /></div>
                      <button type="submit" className="btn sm">Bỏ kiểm</button>
                    </ActionForm>
                  )}
                </div>
              </details>
            ))}
          </section>
        );
      })}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<{ chi?: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
