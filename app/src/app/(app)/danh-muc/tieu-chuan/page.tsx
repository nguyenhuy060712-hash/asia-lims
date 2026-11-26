import { Suspense } from "react";
import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { standardDoc } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { saveStandardAction } from "../actions";

export const metadata: Metadata = { title: "Văn bản theo dõi" };
const STATUS: Record<string, [string, string]> = { hieu_luc: ["Còn hiệu lực", "ok"], theo_doi: ["Đang theo dõi", "warn"], du_thao: ["Dự thảo", "info"], het_hieu_luc: ["Hết hiệu lực", "bad"] };
const KIND: Record<string, string> = { tcvn: "TCVN", qcvn: "QCVN", nghi_dinh: "Nghị định", thong_tu: "Thông tư", iso: "ISO", khac: "Khác" };

function Fields({ d }: { d?: typeof standardDoc.$inferSelect }) {
  const k = d?.id ?? "new";
  return (
    <>
      <input type="hidden" name="id" value={d?.id ?? ""} />
      <div className="grid g-3" style={{ gap: 10 }}>
        <div className="field"><label htmlFor={`code-${k}`}>Số hiệu</label><input id={`code-${k}`} name="code" className="inp mono" defaultValue={d?.code} required /></div>
        <div className="field"><label htmlFor={`kind-${k}`}>Loại</label><select id={`kind-${k}`} name="kind" className="inp" defaultValue={d?.kind ?? "tcvn"}>{Object.entries(KIND).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
        <div className="field"><label htmlFor={`st-${k}`}>Tình trạng</label><select id={`st-${k}`} name="status" className="inp" defaultValue={d?.status ?? "hieu_luc"}>{Object.entries(STATUS).map(([v, [t]]) => <option key={v} value={v}>{t}</option>)}</select></div>
      </div>
      <div className="field"><label htmlFor={`title-${k}`}>Tên văn bản</label><input id={`title-${k}`} name="title" className="inp" defaultValue={d?.title} required /></div>
      <div className="grid g-2" style={{ gap: 10 }}>
        <div className="field"><label htmlFor={`rep-${k}`}>Bị thay thế bởi</label><input id={`rep-${k}`} name="replacedBy" className="inp" defaultValue={d?.replacedBy ?? ""} /></div>
        <div className="field"><label htmlFor={`note-${k}`}>Ghi chú</label><input id={`note-${k}`} name="note" className="inp" defaultValue={d?.note ?? ""} /></div>
      </div>
      <input type="hidden" name="lastCheckedOn" value={d?.lastCheckedOn ?? ""} />
      <label className="check sm"><input type="checkbox" name="checkedToday" defaultChecked={!d} /> Đã kiểm tra hiệu lực hôm nay (cổng VSQI / Bộ Xây dựng)</label>
    </>
  );
}

async function Content() {
  const u = await requirePermission("danh_muc.chi_tieu.xem");
  const rows = await db.select().from(standardDoc).orderBy(asc(standardDoc.kind), asc(standardDoc.code));
  const canEdit = u.access.permissions.has("danh_muc.chi_tieu");
  const today = todayVN();
  const stale = rows.filter((r) => !r.lastCheckedOn || (Date.parse(today) - Date.parse(r.lastCheckedOn)) / 86400000 > 31).length;
  return (
    <div className="page">
      <Crumb items={[["Danh mục"], ["Chỉ tiêu & đơn giá", "/danh-muc/chi-tieu"], ["Văn bản theo dõi"]]} />
      <div className="phead"><div className="t"><h1>Văn bản theo dõi</h1><p>Tiêu chuẩn, quy chuẩn, nghị định làm căn cứ. Kiểm tra hiệu lực hằng tháng (Tài liệu 03 mục 23.3).</p></div></div>
      {stale > 0 && <div className="banner warn"><div><b>{stale} văn bản</b> đã quá 1 tháng chưa kiểm tra lại hiệu lực.</div></div>}
      <section className="card tbl-wrap" style={{ marginBottom: 16 }}>
        <table>
          <thead><tr><th>Số hiệu</th><th>Tên văn bản</th><th>Loại</th><th>Tình trạng</th><th>Kiểm tra gần nhất</th><th>Ghi chú</th></tr></thead>
          <tbody>
            {rows.map((r) => {
              const [label, cls] = STATUS[r.status] ?? [r.status, ""];
              return (
                <tr key={r.id}>
                  <td className="mono sm">{canEdit ? <details><summary style={{ cursor: "pointer", color: "var(--brand)" }}>{r.code}</summary><div className="perm-grp" style={{ marginTop: 8, minWidth: 560, whiteSpace: "normal" }}><ActionForm action={saveStandardAction}><Fields d={r} /><div className="acts"><button className="btn sm pri" type="submit">Lưu</button></div></ActionForm></div></details> : r.code}</td>
                  <td className="wrap">{r.title}</td>
                  <td>{KIND[r.kind] ?? r.kind}</td>
                  <td><span className={`badge ${cls}`}>{label}</span>{r.replacedBy && <div className="sm muted">→ {r.replacedBy}</div>}</td>
                  <td className="mono sm">{fmtDate(r.lastCheckedOn)}</td>
                  <td className="wrap sm">{r.note ?? ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      {canEdit && (
        <section className="card" style={{ maxWidth: 820 }}>
          <div className="card-h"><h2>Thêm văn bản</h2></div>
          <div className="card-b"><ActionForm action={saveStandardAction} resetOnOk><Fields /><div className="acts"><button className="btn pri" type="submit">Thêm văn bản</button></div></ActionForm></div>
        </section>
      )}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
