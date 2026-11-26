import { Suspense } from "react";
import type { Metadata } from "next";
import { requirePermission } from "@/lib/dal";
import { queue } from "@/lib/queue-data";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { SampleResultCard } from "@/components/queue-ui";
import { approveAction } from "../ket-qua/actions";

export const metadata: Metadata = { title: "Duyệt & phát hành" };

/** S10 – Duyệt hàng loạt (máy tính + điện thoại). Phiếu có cờ chặn không duyệt được. */
async function Content() {
  const u = await requirePermission("ket_qua.duyet");
  const rows = await queue("cho_duyet");
  const delegated = u.access.roles.some((r) => r.via === "uy_quyen");
  const ok = rows.filter((r) => !r.blocking.length);
  const blocked = rows.filter((r) => r.blocking.length);
  const mine = (r: (typeof rows)[number]) => r.items.some((i) => i.enteredBy === u.id || i.reviewedBy === u.id);
  return (
    <div className="page" style={{ maxWidth: 1000 }}>
      <Crumb items={[["Duyệt"]]} />
      <div className="phead">
        <div className="t"><h1>Chờ duyệt · {rows.length} phiếu</h1><p>Duyệt xong phần mềm khóa số liệu, tạo PDF có mã QR xác thực và mã băm. {delegated ? "Bạn đang duyệt theo ủy quyền – phiếu in “KT. GIÁM ĐỐC”." : ""}</p></div>
      </div>
      {rows.length === 0 ? <section className="card"><Empty>Không có phiếu chờ duyệt.</Empty></section> : (
        <>
          {ok.length > 0 && (
            <ActionForm action={approveAction} className="">
              <div className="card card-b acts" style={{ alignItems: "center", marginBottom: 12, position: "sticky", top: 0, zIndex: 2 }}>
                <span><b>{ok.filter((r) => r.bucket === "dat").length}</b> phiếu toàn đạt, không cảnh báo (đã chọn sẵn)</span>
                <button type="submit" className="btn pri" style={{ marginLeft: "auto" }}>Duyệt & phát hành phiếu đã chọn</button>
              </div>
              <div className="grid">{ok.map((r) => <SampleResultCard key={r.s.id} r={r} check={{ name: "sampleId", disabled: mine(r), defaultChecked: r.bucket === "dat" && !mine(r) }}>{mine(r) && <div className="card-b sm muted">Bạn đã nhập/soát xét mẫu này – cần người khác duyệt.</div>}</SampleResultCard>)}</div>
            </ActionForm>
          )}
          {blocked.length > 0 && (
            <section style={{ marginTop: 24 }}>
              <h2>⛔ Chưa duyệt được ({blocked.length})</h2>
              <p className="sm muted">Có cờ chặn – ví dụ cấu hình dựa vào căn cứ 🔴 chưa xác minh (QLKT cập nhật Sổ xác minh), biểu mẫu chưa được duyệt.</p>
              <div className="grid">{blocked.map((r) => <SampleResultCard key={r.s.id} r={r} />)}</div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
