import { Suspense } from "react";
import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { subcontractor } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { saveSubcontractorAction } from "../actions";

export const metadata: Metadata = { title: "Nhà thầu phụ" };

function Fields({ s }: { s?: typeof subcontractor.$inferSelect }) {
  const k = s?.id ?? "new";
  return (
    <>
      <input type="hidden" name="id" value={s?.id ?? ""} />
      <div className="grid g-2" style={{ gap: 12 }}>
        <div className="field"><label htmlFor={`n-${k}`}>Tên đơn vị</label><input id={`n-${k}`} name="name" className="inp" defaultValue={s?.name} required /></div>
        <div className="field"><label htmlFor={`c-${k}`}>Năng lực / chỉ tiêu nhận làm</label><input id={`c-${k}`} name="capability" className="inp" defaultValue={s?.capability ?? ""} /></div>
        <div className="field"><label htmlFor={`p-${k}`}>Người liên hệ</label><input id={`p-${k}`} name="contactName" className="inp" defaultValue={s?.contactName ?? ""} /></div>
        <div className="field"><label htmlFor={`ph-${k}`}>Điện thoại</label><input id={`ph-${k}`} name="phone" className="inp" defaultValue={s?.phone ?? ""} /></div>
        <div className="field"><label htmlFor={`e-${k}`}>Email</label><input id={`e-${k}`} name="email" type="email" className="inp" defaultValue={s?.email ?? ""} /></div>
        <div className="field"><label htmlFor={`no-${k}`}>Ghi chú</label><input id={`no-${k}`} name="note" className="inp" defaultValue={s?.note ?? ""} /></div>
      </div>
      {s && <label className="check sm"><input type="checkbox" name="active" defaultChecked={s.active} /> Đang hợp tác</label>}
    </>
  );
}

async function Content() {
  const u = await requirePermission("danh_muc.chi_tieu.xem");
  const rows = await db.select().from(subcontractor).orderBy(asc(subcontractor.name));
  const canEdit = u.access.permissions.has("danh_muc.chi_tieu");
  return (
    <div className="page">
      <Crumb items={[["Danh mục"], ["Chỉ tiêu & đơn giá", "/danh-muc/chi-tieu"], ["Nhà thầu phụ"]]} />
      <div className="phead"><div className="t"><h1>Nhà thầu phụ</h1><p>Đơn vị nhận làm các chỉ tiêu ASIA quyết định thuê ngoài. Gắn vào chỉ tiêu ở màn hình chi tiết chỉ tiêu.</p></div></div>
      <div className="grid" style={{ gap: 12, marginBottom: 16 }}>
        {rows.length === 0 && <section className="card"><Empty>Chưa có nhà thầu phụ.</Empty></section>}
        {rows.map((s) => (
          <section key={s.id} className="card card-b">
            {canEdit ? <ActionForm action={saveSubcontractorAction}><Fields s={s} /><div className="acts"><button className="btn sm" type="submit">Lưu</button></div></ActionForm>
              : <div><b>{s.name}</b><div className="sm muted">{[s.capability, s.contactName, s.phone, s.email].filter(Boolean).join(" · ")}</div></div>}
          </section>
        ))}
      </div>
      {canEdit && (
        <section className="card" style={{ maxWidth: 820 }}>
          <div className="card-h"><h2>Thêm nhà thầu phụ</h2></div>
          <div className="card-b"><ActionForm action={saveSubcontractorAction} resetOnOk><Fields /><div className="acts"><button className="btn pri" type="submit">Thêm</button></div></ActionForm></div>
        </section>
      )}
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
