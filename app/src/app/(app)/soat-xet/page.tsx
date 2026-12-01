import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db/client";
import { requirePermission } from "@/lib/dal";
import { QUEUE_PAGE, queue, queueCounts, type QueueRow } from "@/lib/queue-data";
import { inArray } from "drizzle-orm";
import { assignment } from "@/db/schema";
import { PARTIAL_REASONS } from "@/lib/report-core";

import { Drawer } from "@/components/workbench-ui";
import { PartialReason, SelfCheckGate } from "@/components/review-client";
import { labSettings, revisionsOf, todayVN } from "@/lib/lab-core";
import { SELF_TICKS, grantActive, grantsOf } from "@/lib/workflow-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { QueuePager, ReviewTabs, SampleResultCard } from "@/components/queue-ui";
import { returnAction } from "../ket-qua/actions";
import { checkAction, retestRequestAction, selfIssueAction, uncheckAction } from "../ket-qua/workflow-actions";

export const metadata: Metadata = { title: "Kiểm" };

/**
 * M14 – Tự kiểm và phát hành (người có quyền "Làm trọn quy trình"): kết quả cạnh mức yêu cầu, số đo gốc, cờ, sai lệch, lịch sử sửa;
 * 3 ô tick bắt buộc; đồng hồ chờ tối thiểu; xem trước PDF. Nút chính Tự kiểm và phát hành · phụ Gửi người khác kiểm · tùy chọn từng phần.
 */
async function SelfIssueDialog({ r, waitMin, canPartial, closeHref }: { r: QueueRow; waitMin: number; canPartial: boolean; closeHref: string }) {
  const mineIds = r.items.filter((i) => i.status === "da_nhap").map((i) => i.id);
  const revs = (await revisionsOf(db, mineIds)).filter((x) => x.kind === "sua");
  const asgs = mineIds.length ? await db.select({ id: assignment.id, deviations: assignment.deviations }).from(assignment).where(inArray(assignment.id, mineIds)) : [];
  const devs = asgs.flatMap((a) => (a.deviations as { text: string }[]).map((d) => ({ id: a.id, text: d.text })));
  const last = Math.max(0, ...r.items.filter((i) => i.status === "da_nhap" && i.enteredAt).map((i) => new Date(i.enteredAt!).getTime()));
  const readyAt = waitMin > 0 && last ? new Date(last + waitMin * 60_000).toISOString() : null;
  const pending = r.items.some((i) => !["da_nhap", "da_soat_xet", "da_phat_hanh"].includes(i.status));
  const name = (id: string) => r.items.find((i) => i.id === id)?.name ?? "";
  return (
    <Drawer closeHref={closeHref} title={`Tự kiểm và phát hành ${r.s.code}`} sub={`${r.cust} · ${r.reqNo ?? ""} – bạn có quyền “Làm trọn quy trình”`}>
      <SampleResultCard r={r} />
      {devs.length > 0 && <section className="sm"><b>Sai lệch phương pháp</b>{devs.map((d, k) => <div key={k}>⚠ {name(d.id)}: {d.text}</div>)}</section>}
      {revs.length > 0 && <section className="sm"><b>Lịch sử sửa số sau khi Xong</b>{revs.map((x) => <div key={x.id}>✎ {name(x.assignmentId)} – {x.userName}, {new Date(x.at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}{x.reason ? `: ${x.reason}` : ""}</div>)}</section>}
      <ActionForm action={selfIssueAction}>
        <input type="hidden" name="sampleId" value={r.s.id} />
        <b className="sm">Tự kiểm bắt buộc – xem lại kết quả, cảnh báo ở trên rồi tick đủ 3 ô:</b>
        {pending ? (canPartial ? <><span className="hint">Mẫu còn việc chưa xong – phát hành từng phần (phần còn lại ra phiếu bổ sung):</span><PartialReason reasons={PARTIAL_REASONS} /></> : <span className="hint">Mẫu còn việc chưa xong – chỉ tự kiểm được; phát hành khi đủ (hoặc người có quyền phát hành từng phần).</span>)
          : <label className="check sm"><input type="checkbox" name="overall" /> In kết luận chung cho cả mẫu (phiếu cuối)</label>}
        <SelfCheckGate ticks={SELF_TICKS} readyAt={readyAt} submitLabel="Tự kiểm và phát hành" />
        <div className="acts">
          {r.items.some((i) => i.status === "da_soat_xet" || i.status === "da_nhap") && <a href={`/api/xem-truoc/${r.s.id}`} target="_blank" rel="noopener" className="sm">📄 Xem trước PDF (phần đã kiểm)</a>}
          <Link href={closeHref} className="btn" scroll={false}>Gửi người khác kiểm</Link>
        </div>
        <span className="hint">“Gửi người khác kiểm”: việc ở lại danh sách Kiểm cho người khác (cách A) – không cần làm gì thêm.</span>
      </ActionForm>
    </Drawer>
  );
}

/** Kiểm theo VIỆC (gỡ T1, T2): việc nào xong là kiểm được; người kiểm ≠ người thử chính việc đó */
async function Content({ searchParams }: { searchParams: Promise<{ chi?: string; mo?: string; mau?: string; trang?: string }> }) {
  const u = await requirePermission("ket_qua.soat_xet");
  // ?chi=<mã mẫu,…>: chỉ các mẫu vừa xong ở mẻ thử (đi thẳng từ M5 sang Tự kiểm – M14)
  const sp = await searchParams;
  // Tài liệu 12: danh sách chờ kiểm chính là 3 · Chờ kiểm; trang này chỉ còn cho "Tự kiểm và phát hành" (Làm trọn quy trình)
  if (!sp.chi && !sp.mau) redirect("/cho-kiem");
  const only = (sp.chi ?? "").split(",").filter(Boolean);
  const page = Math.max(1, Number(sp.trang) || 1);
  const rows = await queue("kiem", only.length ? { samples: only } : { page });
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
  const counts = await queueCounts();
  const base = only.length ? `/soat-xet?chi=${only.join(",")}` : "/soat-xet";
  const open = (sid: string) => `${base}${only.length ? "&" : "?"}mo=tu-kiem&mau=${sid}`;
  // M14 mở được cả cho mẫu đã kiểm (người khác kiểm) mà bạn đã thử – vào từ trang Duyệt phát hành
  const dlg = sp.mo === "tu-kiem" && hasGrant && sp.mau ? mineRows.find((r) => r.s.id === sp.mau) ?? (await queue("kiem", { samples: [sp.mau] })).find(own) ?? (await queue("phat_hanh", { samples: [sp.mau] })).find((r) => !r.blocking.length) : undefined;
  const total = only.length ? rows.length : counts.kiem;
  return (
    <div className="page">
      <Crumb items={[["3 · Chờ kiểm", "/cho-kiem"], ["Tự kiểm và phát hành"]]} />
      <ReviewTabs current="kiem" canCheck canApprove={u.access.permissions.has("ket_qua.duyet")} counts={counts} />
      {only.length > 0 && <div className="banner info"><span>Đang xem {rows.length} mẫu vừa xong ở mẻ thử. <Link href="/cho-kiem">Xem tất cả việc chờ kiểm</Link></span></div>}
      <div className="phead"><div className="t"><h1>Kiểm · {total} mẫu có việc chờ kiểm</h1><p>Kiểm từng việc ngay khi việc đó có kết quả – không chờ cả mẫu. Người kiểm phải khác người thử chính việc đó (bốn mắt theo việc).</p></div></div>
      {mineRows.length > 0 && (
        <section style={{ marginBottom: 24 }}>
          <h2>🧑‍🔬 Việc bạn tự thử – bạn có quyền “Làm trọn quy trình”</h2>
          <div className="grid">{mineRows.map((r) => <SampleResultCard key={r.s.id + "self"} r={r}><div className="card-b acts" style={{ borderTop: "1px solid var(--line)" }}><Link href={open(r.s.id)} className="btn pri sm" scroll={false}>Tự kiểm và phát hành…</Link><span className="sm muted">Hoặc để nguyên cho người khác kiểm.</span></div></SampleResultCard>)}</div>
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
      {!only.length && <QueuePager page={page} total={total} size={QUEUE_PAGE} href={(n) => `/soat-xet?trang=${n}`} />}
      {dlg && <SelfIssueDialog r={dlg} waitMin={selfCheckWaitMin} canPartial={canPartial} closeHref={base} />}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<{ chi?: string; mo?: string; mau?: string; trang?: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
