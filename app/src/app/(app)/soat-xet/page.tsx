import { Suspense } from "react";
import type { Metadata } from "next";
import { requirePermission } from "@/lib/dal";
import { queue } from "@/lib/queue-data";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { SampleResultCard } from "@/components/queue-ui";
import { acceptReviewAction, returnAction } from "../ket-qua/actions";

export const metadata: Metadata = { title: "Soát xét" };

/** S09 – Soát xét theo ngoại lệ: mẫu toàn đạt chấp nhận hàng loạt; chỉ xem kỹ mẫu có cảnh báo/không đạt */
async function Content() {
  const u = await requirePermission("ket_qua.soat_xet");
  const rows = await queue("cho_soat_xet");
  const groups = [
    { key: "dat", title: "✅ Toàn đạt, không cảnh báo", tone: "ok" },
    { key: "canh_bao", title: "⚠ Có cảnh báo: viên bị loại, sai lệch phương pháp, cấu hình dùng có điều kiện, số liệu bất thường", tone: "warn" },
    { key: "khong_dat", title: "❌ Có chỉ tiêu không đạt", tone: "bad" },
  ] as const;
  return (
    <div className="page">
      <Crumb items={[["Soát xét"]]} />
      <div className="phead"><div className="t"><h1>Soát xét · {rows.length} mẫu</h1><p>Soát theo ngoại lệ. Người soát xét phải khác người nhập số liệu (bốn mắt). Trả lại kèm lý do nếu cần thử/nhập lại.</p></div></div>
      {rows.length === 0 ? <section className="card"><Empty>Không có mẫu chờ soát xét.</Empty></section> : groups.map((g) => {
        const list = rows.filter((r) => r.bucket === g.key);
        if (!list.length) return null;
        const own = (r: (typeof list)[number]) => r.items.some((i) => i.enteredBy === u.id);
        return (
          <section key={g.key} style={{ marginBottom: 24 }}>
            <ActionForm action={acceptReviewAction} className="">
              <div className="acts" style={{ alignItems: "center", marginBottom: 10 }}>
                <h2 style={{ margin: 0 }}>{g.title} ({list.length})</h2>
                <span style={{ marginLeft: "auto" }} />
                {list.some((r) => r.needsAck) && <label className="check sm"><input type="checkbox" name="ack" /> Đã xem các cảnh báo cần xác nhận (cấu hình dùng có điều kiện K09, phiếu giấy chưa có ảnh K13)</label>}
                <button type="submit" className="btn pri">{g.key === "dat" ? "Chấp nhận tất cả mẫu đã chọn" : "Chấp nhận mẫu đã chọn"}</button>
              </div>
              <div className="grid">
                {list.map((r) => <SampleResultCard key={r.s.id} r={r} check={{ name: "sampleId", disabled: own(r), defaultChecked: g.key === "dat" && !own(r) }}>{own(r) && <div className="card-b sm muted">Bạn đã nhập số liệu mẫu này – cần người khác soát xét.</div>}</SampleResultCard>)}
              </div>
            </ActionForm>
            {g.key !== "dat" && list.map((r) => (
              <details key={r.s.id + "rt"} style={{ marginTop: 8 }}>
                <summary className="sm" style={{ cursor: "pointer" }}>Trả lại thử nghiệm viên – {r.s.code}</summary>
                <ActionForm action={returnAction}>
                  <div className="perm-grid" style={{ gap: 6 }}>{r.items.map((i) => <label key={i.id} className="check sm"><input type="checkbox" name="assignmentId" value={i.id} /> {i.name}</label>)}</div>
                  <div className="field"><label htmlFor={`n-${r.s.id}`}>Lý do</label><input id={`n-${r.s.id}`} name="note" className="inp" required placeholder="Kiểm tra lại lực phá hủy viên 3; thử lại bằng viên dự phòng…" /></div>
                  <button type="submit" className="btn sm">Trả lại</button>
                </ActionForm>
              </details>
            ))}
          </section>
        );
      })}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
