import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { appMeta } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { queue, type QueueRow } from "@/lib/queue-data";
import { PROGRESS_KEY } from "@/lib/report-core";
import { labSettings, todayVN } from "@/lib/lab-core";
import { SELF_TICKS, grantActive, grantsOf } from "@/lib/workflow-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { SampleResultCard } from "@/components/queue-ui";
import { approveAction } from "../ket-qua/actions";
import { partialIssueAction, selfIssueAction } from "../ket-qua/workflow-actions";

export const metadata: Metadata = { title: "Duyệt & phát hành" };

/**
 * Duyệt phát hành theo việc: phiếu ĐỦ / BỔ SUNG (-B1) duyệt hàng loạt; còn việc chưa xong → PHÁT HÀNH TỪNG PHẦN (lý do, quyền riêng).
 * Bốn mắt cách A: người duyệt ≠ người thử các việc trên phiếu (được là người kiểm). Cách B thêm ≠ người kiểm.
 */
async function Content({ searchParams }: { searchParams: Promise<{ phieu?: string }> }) {
  const u = await requirePermission("ket_qua.duyet");
  // ?phieu=<id phiếu yêu cầu>: vào từ nút chính của bàn làm việc phiếu – chỉ các mẫu của phiếu đó
  const only = (await searchParams).phieu ?? "";
  const rows = (await queue("phat_hanh")).filter((r) => !only || r.s.requestId === only);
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
  return (
    <div className="page" style={{ maxWidth: 1000 }}>
      <Crumb items={[["Duyệt"]]} />
      <div className="phead">
        <div className="t"><h1>Chờ phát hành · {rows.length} mẫu</h1><p>Duyệt xong phần mềm khóa số liệu, tạo PDF có mã QR xác thực và mã băm. Cách kiểm đang dùng: <b>{reviewMode}</b>. {delegated ? "Bạn đang duyệt theo ủy quyền – phiếu in “KT. GIÁM ĐỐC”." : ""}</p></div>
      </div>
      {only && <div className="banner info"><span>Đang xem các mẫu của phiếu {rows[0]?.reqNo ?? ""}. <Link href={`/tiep-nhan/${only}`}>Về bàn làm việc phiếu</Link> · <Link href="/duyet">Xem tất cả</Link></span></div>}
      {pg && pg.done < pg.total && <div className="banner info"><b>Đang tạo {pg.done}/{pg.total} phiếu</b><span>Tạo PDF chạy nền – tải lại trang để xem tiến độ.</span></div>}
      {pg && pg.done === pg.total && pg.total > 0 && <div className={`banner ${pg.errors.length ? "warn" : "ok"}`}><b>Lần duyệt gần nhất: {pg.ok.length}/{pg.total} phiếu đã phát hành</b>{pg.errors.length > 0 && <span>{pg.errors.length} phiếu lỗi (vẫn chờ duyệt, làm lại được): {pg.errors[0]}</span>}</div>}
      {rows.length === 0 ? <section className="card"><Empty>Không có mẫu chờ phát hành.</Empty></section> : (
        <>
          {full.length > 0 && (
            <ActionForm action={approveAction} className="">
              <div className="card card-b acts" style={{ alignItems: "center", marginBottom: 12, position: "sticky", top: 0, zIndex: 2 }}>
                <span><b>{full.length}</b> mẫu đủ việc để ra phiếu đủ/bổ sung · {full.filter((r) => r.bucket === "dat").length} toàn đạt (đã chọn sẵn)</span>
                <button type="submit" className="btn pri" style={{ marginLeft: "auto" }}>Duyệt & phát hành phiếu đã chọn</button>
              </div>
              <div className="grid">{full.map((r) => <SampleResultCard key={r.s.id} r={r} check={{ name: "sampleId", disabled: mine(r), defaultChecked: r.bucket === "dat" && !mine(r) }}>{mine(r) && <div className="card-b sm muted">Bạn đã thử{reviewMode === "B" ? "/kiểm" : ""} việc trên phiếu này – cần người khác duyệt{hasGrant ? " hoặc tự phát hành (dưới đây)" : ""}.</div>}</SampleResultCard>)}</div>
            </ActionForm>
          )}
          {partial.length > 0 && (
            <section style={{ marginTop: 24 }}>
              <h2>◐ Còn việc chưa xong – phát hành từng phần ({partial.length})</h2>
              <p className="sm muted">Khách cần gấp phần đã xong, hoặc có việc chậm/thầu phụ trễ. Phiếu in dòng “Phiếu kết quả từng phần…”; phần còn lại ra phiếu bổ sung -B1. Tiền không đổi.</p>
              <div className="grid">{partial.map((r) => (
                <SampleResultCard key={r.s.id} r={r}>
                  <div className="card-b sm">Còn chờ: {r.plan!.pending.join(", ")}</div>
                  {canPartial && !mine(r) ? (
                    <ActionForm action={partialIssueAction}>
                      <input type="hidden" name="sampleId" value={r.s.id} />
                      <div className="card-b acts" style={{ alignItems: "end" }}>
                        <div className="field" style={{ flex: 1 }}><label htmlFor={`pr-${r.s.id}`}>Lý do phát hành từng phần</label><input id={`pr-${r.s.id}`} name="reason" className="inp" required placeholder="Khách cần gấp kết quả nén" /></div>
                        <button type="submit" className="btn">Phát hành từng phần</button>
                      </div>
                    </ActionForm>
                  ) : <div className="card-b sm muted">{canPartial ? "Bạn đã thử việc trên phiếu – cần người khác duyệt." : "Cần quyền “Phát hành phiếu từng phần” (mặc định: Giám đốc)."}</div>}
                </SampleResultCard>
              ))}</div>
            </section>
          )}
          {hasGrant && rows.filter((r) => !r.blocking.length && mine(r)).length > 0 && (
            <section style={{ marginTop: 24 }}>
              <h2>🧑‍🔬 Tự phát hành (bạn có quyền “Làm trọn quy trình”)</h2>
              <div className="grid">{rows.filter((r) => !r.blocking.length && mine(r)).map((r) => (
                <SampleResultCard key={r.s.id + "self"} r={r}>
                  <ActionForm action={selfIssueAction}>
                    <input type="hidden" name="sampleId" value={r.s.id} />
                    <div className="card-b" style={{ display: "grid", gap: 6 }}>
                      {Object.entries(SELF_TICKS).map(([k, v]) => <label key={k} className="check sm"><input type="checkbox" name={`tick_${k}`} /> {v}</label>)}
                      {r.plan?.pending.length ? (canPartial ? <div className="field"><label htmlFor={`sp-${r.s.id}`}>Lý do phát hành từng phần</label><input id={`sp-${r.s.id}`} name="partialReason" className="inp" /></div> : null) : <label className="check sm"><input type="checkbox" name="overall" /> In kết luận chung cho cả mẫu</label>}
                      <button type="submit" className="btn pri">Tự kiểm và phát hành</button>
                    </div>
                  </ActionForm>
                </SampleResultCard>
              ))}</div>
            </section>
          )}
          {blocked.length > 0 && (
            <section style={{ marginTop: 24 }}>
              <h2>⛔ Chưa phát hành được ({blocked.length})</h2>
              <p className="sm muted">Có chốt kỹ thuật – cấu hình dựa vào căn cứ 🔴 chưa xác minh, biểu mẫu chưa duyệt, hoặc đang giữ phiếu vì sự không phù hợp. Chốt này áp cho mọi người.</p>
              <div className="grid">{blocked.map((r) => <SampleResultCard key={r.s.id} r={r} />)}</div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<{ phieu?: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
