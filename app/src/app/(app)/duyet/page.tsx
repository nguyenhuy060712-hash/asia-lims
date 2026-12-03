import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { appMeta, request } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { QUEUE_PAGE, queue, queueCounts, type QueueRow } from "@/lib/queue-data";
import { PARTIAL_REASONS, PROGRESS_KEY, issuePlan } from "@/lib/report-core";
import { dueOf, labSettings, pauseText, todayVN } from "@/lib/lab-core";
import { fmtDate } from "@/lib/catalog-core";
import { grantActive, grantsOf } from "@/lib/workflow-core";
import { ObjIcon } from "@/components/icons";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { QueuePager, SampleResultCard } from "@/components/queue-ui";
import { Drawer } from "@/components/workbench-ui";
import { PartialReason, ProgressRefresher } from "@/components/review-client";
import { approveAction } from "../ket-qua/actions";
import { issueDialogAction } from "../ket-qua/workflow-actions";

export const metadata: Metadata = { title: "Chờ duyệt" };
type SP = { phieu?: string; mo?: string; mau?: string; trang?: string };

/**
 * M8 – Hộp thoại phát hành một mẫu: việc sẽ in ✔ · việc chưa xong ✘ (lý do, dự kiến xong) · Phát hành từng phần (lý do) hoặc Chờ đủ
 * · in kết luận chung · xem trước PDF · Duyệt phát hành.
 */
async function IssueDialog({ r, closeHref, canPartial, mine }: { r: QueueRow; closeHref: string; canPartial: boolean; mine: boolean }) {
  const plan = await issuePlan(db, r.s.id);
  const req = await db.query.request.findFirst({ where: eq(request.id, r.s.requestId), columns: { printConclusion: true } });
  const name = (id: string) => r.items.find((i) => i.id === id)?.name ?? "";
  const pending = plan.pending;
  return (
    <Drawer closeHref={closeHref} title={`Duyệt phát hành ${r.s.code}`} sub={`${r.cust} · ${r.reqNo ?? ""} · phiếu ${r.plan?.kindLabel.toLowerCase() ?? ""}`}>
      <section>
        <h3 style={{ margin: "0 0 6px" }}>Sẽ in trên phiếu ({plan.ready.length})</h3>
        <ul className="sm" style={{ margin: 0, paddingLeft: 18 }}>{plan.ready.map((a) => <li key={a.id}>✔ {name(a.id)}</li>)}</ul>
      </section>
      {pending.length > 0 && (
        <section>
          <h3 style={{ margin: "0 0 6px" }}>Chưa xong ({pending.length})</h3>
          <ul className="sm" style={{ margin: 0, paddingLeft: 18 }}>{pending.map((a) => {
            const it = r.items.find((i) => i.id === a.id);
            return <li key={a.id}>✘ {name(a.id) || "Việc"} – {it?.statusLabel ?? a.status}{a.pause ? ` · ${pauseText(it?.pause)}` : ""}{dueOf(a) ? ` · dự kiến xong ${fmtDate(dueOf(a))}` : ""}</li>;
          })}</ul>
        </section>
      )}
      {mine ? <div className="banner warn"><span>Bạn đã thử việc trên phiếu này – cần người khác duyệt, hoặc <Link href={`/soat-xet?mo=tu-kiem&mau=${r.s.id}`}>Tự kiểm và phát hành</Link> nếu có quyền Làm trọn quy trình.</span></div> : (
        <ActionForm action={issueDialogAction}>
          <input type="hidden" name="sampleId" value={r.s.id} />
          {pending.length > 0 ? (
            canPartial ? (
              <>
                <b className="sm">Còn việc chưa xong: chọn <u>Phát hành từng phần</u> (phần còn lại ra phiếu bổ sung -B1) hoặc <Link href={closeHref} scroll={false}>Chờ đủ</Link>.</b>
                <PartialReason reasons={PARTIAL_REASONS} />
              </>
            ) : <div className="banner info"><span>Còn việc chưa xong – phát hành từng phần cần quyền riêng (mặc định Giám đốc). <Link href={closeHref} scroll={false}>Chờ đủ</Link>.</span></div>
          ) : <label className="check"><input type="checkbox" name="overall" defaultChecked={req?.printConclusion ?? false} /> In kết luận chung cho cả mẫu (theo phiếu yêu cầu)</label>}
          <div className="acts">
            <a href={`/api/xem-truoc/${r.s.id}`} target="_blank" rel="noopener" className="btn">Xem trước PDF</a>
            {(!pending.length || canPartial) && <button type="submit" className="btn pri" data-primary>{pending.length ? "Phát hành từng phần" : "Duyệt phát hành"}</button>}
          </div>
          <span className="hint">Phát hành xong: khóa số liệu, tạo PDF có QR xác thực và mã băm. Sửa sau phát hành = bản thay thế.</span>
        </ActionForm>
      )}
    </Drawer>
  );
}

/**
 * M7 – Duyệt phát hành theo mẫu: phiếu ĐỦ / BỔ SUNG duyệt hàng loạt (nhiều phiếu → tạo PDF chạy nền, có tiến độ);
 * còn việc chưa xong → hộp thoại M8 (phát hành từng phần). Bốn mắt cách A: người duyệt ≠ người thử; cách B thêm ≠ người kiểm.
 */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePermission("ket_qua.duyet");
  const sp = await searchParams;
  const only = sp.phieu ?? "";
  const page = Math.max(1, Number(sp.trang) || 1);
  const rows = await queue("phat_hanh", only ? { requestId: only } : { page });
  const counts = await queueCounts();
  const { reviewMode } = await labSettings(db);
  const delegated = u.access.roles.some((r) => r.via === "uy_quyen");
  const canPartial = u.access.permissions.has("ket_qua.phat_hanh_tung_phan");
  const hasGrant = (await grantsOf(db, u.id)).some((g) => grantActive(g, todayVN()));
  const progress = await db.query.appMeta.findFirst({ where: eq(appMeta.key, PROGRESS_KEY(u.id)) });
  const pg = progress ? (JSON.parse(progress.value) as { done: number; total: number; ok: string[]; errors: string[] }) : null;
  const readyItems = (r: QueueRow) => r.items.filter((i) => i.status === "da_soat_xet");
  const mine = (r: QueueRow) => readyItems(r).some((i) => i.enteredBy === u.id || (reviewMode === "B" && i.reviewedBy === u.id));
  const full = rows.filter((r) => !r.blocking.length && !r.plan?.pending.length);
  const partial = rows.filter((r) => !r.blocking.length && r.plan?.pending.length);
  const blocked = rows.filter((r) => r.blocking.length);
  const base = only ? `/duyet?phieu=${only}` : "/duyet";
  const open = (sid: string) => `${base}${only ? "&" : "?"}mo=phat-hanh&mau=${sid}`;
  const dlg = sp.mo === "phat-hanh" && sp.mau ? rows.find((r) => r.s.id === sp.mau) ?? (await queue("phat_hanh", { samples: [sp.mau] }))[0] : undefined;
  const total = only ? rows.length : counts.duyet;
  return (
    <div className="page" style={{ maxWidth: 1000 }}>
      <Crumb items={[["4 · Chờ duyệt"]]} />
      <ProgressRefresher running={!!pg && pg.done < pg.total} />
      <div className="phead">
        <ObjIcon kind="mau" />
        <div className="t"><h1>Chờ duyệt · {total} mẫu</h1><p>Mẫu có chỉ tiêu đã kiểm. Mẫu đủ chỉ tiêu và không cảnh báo được chọn sẵn – duyệt nhiều mẫu một lần, hoặc mở từng mẫu để xem trước PDF; mẫu còn chỉ tiêu chưa xong thì phát hành từng phần (phần còn lại ra phiếu bổ sung) hoặc chờ đủ. Duyệt xong phần mềm khóa số liệu, tạo PDF có mã QR xác thực và mã băm. Cách kiểm đang dùng: <b>{reviewMode}</b>. {delegated ? "Bạn đang duyệt theo ủy quyền – phiếu in “KT. GIÁM ĐỐC”." : ""}</p></div>
      </div>
      {only && <div className="banner info"><span>Đang xem các mẫu của phiếu {rows[0]?.reqNo ?? ""}. <Link href={`/tiep-nhan/${only}`}>Về bàn làm việc phiếu</Link> · <Link href="/duyet">Xem tất cả</Link></span></div>}
      {pg && pg.done < pg.total && <div className="banner info" role="status"><b>Đang tạo {pg.done}/{pg.total} phiếu</b><span>Tạo PDF chạy nền – trang tự cập nhật; bạn làm việc khác được.</span></div>}
      {pg && pg.done === pg.total && pg.total > 0 && <div className={`banner ${pg.errors.length ? "warn" : "ok"}`}><b>Lần duyệt gần nhất: {pg.ok.length}/{pg.total} phiếu đã phát hành</b>{pg.errors.length > 0 && <span>{pg.errors.length} phiếu lỗi (vẫn chờ duyệt, làm lại được): {pg.errors[0]}</span>}</div>}
      {rows.length === 0 ? <section className="card"><Empty>Không có mẫu chờ phát hành. Việc đã kiểm sẽ hiện ở đây.</Empty></section> : (
        <>
          {full.length > 0 && (
            <ActionForm action={approveAction} className="">
              <div className="card card-b acts" style={{ alignItems: "center", marginBottom: 12, position: "sticky", top: 0, zIndex: 2 }}>
                <span><b>{full.length}</b> mẫu đủ việc · {full.filter((r) => r.bucket === "dat").length} bình thường (đã chọn sẵn){full.some((r) => r.bucket !== "dat") && " · mẫu có cảnh báo hoặc không đạt: xem kỹ rồi tự tick"}</span>
                <button type="submit" className="btn pri" data-primary style={{ marginLeft: "auto" }}>Duyệt phát hành phiếu đã chọn</button>
              </div>
              <div className="grid">{full.map((r) => (
                <SampleResultCard key={r.s.id} r={r} preview check={{ name: "sampleId", disabled: mine(r), defaultChecked: r.bucket === "dat" && !mine(r) }}>
                  <div className="card-b sm acts div-t">
                    {mine(r) ? <span className="muted">Bạn đã thử{reviewMode === "B" ? "/kiểm" : ""} việc trên phiếu này – cần người khác duyệt{hasGrant ? <> hoặc <Link href={`/soat-xet?mo=tu-kiem&mau=${r.s.id}`}>tự kiểm và phát hành</Link></> : ""}.</span> : <Link href={open(r.s.id)} scroll={false}>Mở hộp thoại phát hành (kết luận chung, xem trước)</Link>}
                  </div>
                </SampleResultCard>
              ))}</div>
            </ActionForm>
          )}
          {partial.length > 0 && (
            <section style={{ marginTop: 24 }}>
              <h2>◐ Còn việc chưa xong – phát hành từng phần hoặc chờ đủ ({partial.length})</h2>
              <p className="sm muted">Phiếu in dòng “Phiếu kết quả từng phần…”; phần còn lại ra phiếu bổ sung -B1. Tiền không đổi.</p>
              <div className="grid">{partial.map((r) => (
                <SampleResultCard key={r.s.id} r={r} preview>
                  <div className="card-b sm acts div-t">
                    <span>Còn chờ: {r.plan!.pending.join(", ")}</span>
                    <Link href={open(r.s.id)} className="btn sm" scroll={false} style={{ marginLeft: "auto" }}>Duyệt phát hành…</Link>
                  </div>
                </SampleResultCard>
              ))}</div>
            </section>
          )}
          {blocked.length > 0 && (
            <section style={{ marginTop: 24 }}>
              <h2>✕ Chưa phát hành được ({blocked.length})</h2>
              <p className="sm muted">Có chốt kỹ thuật – cấu hình dựa vào căn cứ 🔴 chưa xác minh, biểu mẫu chưa duyệt, hoặc đang giữ phiếu vì sự không phù hợp. Chốt này áp cho mọi người.</p>
              <div className="grid">{blocked.map((r) => <SampleResultCard key={r.s.id} r={r} />)}</div>
            </section>
          )}
        </>
      )}
      {dlg && !dlg.blocking.length && <IssueDialog r={dlg} closeHref={base} canPartial={canPartial} mine={mine(dlg)} />}
      {!only && <QueuePager page={page} total={total} size={QUEUE_PAGE} href={(n) => `/duyet?trang=${n}`} />}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
