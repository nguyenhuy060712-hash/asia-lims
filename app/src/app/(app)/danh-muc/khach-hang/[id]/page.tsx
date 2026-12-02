import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { customer } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { ObjIcon } from "@/components/icons";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { deleteContactAction, saveContactAction } from "../../actions";
import { CustomerForm } from "../customer-form";

export const metadata: Metadata = { title: "Khách hàng" };

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePermission("danh_muc.khach_hang.xem");
  const { id } = await params;
  const c = await db.query.customer.findFirst({ where: eq(customer.id, id), with: { contacts: true } });
  if (!c) notFound();
  const canEdit = u.access.permissions.has("danh_muc.khach_hang");
  return (
    <div className="page">
      <Crumb items={[["Danh mục"], ["Khách hàng", "/danh-muc/khach-hang"], [c.code]]} />
      <div className="phead">
        <ObjIcon kind="khach" />
        <div className="t"><h1>{c.name}</h1><p className="mono">{c.code}{c.taxCode ? ` · MST ${c.taxCode}` : ""}</p></div>
        <div className="acts">{c.active ? <span className="badge ok">Đang giao dịch</span> : <span className="badge">Ngừng giao dịch</span>}</div>
      </div>
      <div className="grid g-2-1" style={{ alignItems: "start" }}>
        <section className="card"><div className="card-h"><h2>Thông tin &amp; cài đặt</h2></div><div className="card-b"><CustomerForm c={c} readOnly={!canEdit} /></div></section>
        <section className="card">
          <div className="card-h"><h2>Người liên hệ</h2><span className="r sm muted">{c.contacts.length}</span></div>
          <div className="card-b stack-12">
            {c.contacts.length === 0 && <span className="muted">Chưa có người liên hệ.</span>}
            {c.contacts.map((x) => (
              <div key={x.id} className="perm-grp" style={{ gap: 2 }}>
                <div className="acts" style={{ justifyContent: "space-between" }}>
                  <b className="fw-6">{x.name} {x.isDefault && <span className="badge brand">Mặc định</span>}</b>
                  {canEdit && <ActionForm action={deleteContactAction} className="acts"><input type="hidden" name="id" value={x.id} /><button className="btn ghost sm" type="submit">Xóa</button></ActionForm>}
                </div>
                <span className="sm muted">{[x.position, x.phone, x.email].filter(Boolean).join(" · ") || "—"}</span>
              </div>
            ))}
            {canEdit && (
              <ActionForm action={saveContactAction} resetOnOk>
                <input type="hidden" name="customerId" value={c.id} />
                <div className="field"><label htmlFor="cname">Họ tên</label><input id="cname" name="name" className="inp" required /></div>
                <div className="grid g-2" style={{ gap: 12 }}>
                  <div className="field"><label htmlFor="cpos">Chức vụ</label><input id="cpos" name="position" className="inp" /></div>
                  <div className="field"><label htmlFor="cphone">Điện thoại</label><input id="cphone" name="phone" className="inp" /></div>
                </div>
                <div className="field"><label htmlFor="cemail">Email</label><input id="cemail" name="email" type="email" className="inp" /></div>
                <label className="check sm"><input type="checkbox" name="isDefault" defaultChecked={c.contacts.length === 0} /> Người liên hệ mặc định</label>
                <div className="acts"><button type="submit" className="btn">Thêm người liên hệ</button></div>
              </ActionForm>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
