import { Suspense } from "react";
import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { room } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { saveRoomAction } from "../actions";

export const metadata: Metadata = { title: "Phòng thử nghiệm" };
const n = (v: number | null) => (v == null ? "" : String(v).replace(".", ","));

function RoomFields({ r }: { r?: typeof room.$inferSelect }) {
  const k = r?.id ?? "new";
  return (
    <>
      <input type="hidden" name="id" value={r?.id ?? ""} />
      <div className="field"><label htmlFor={`code-${k}`}>Mã</label><input id={`code-${k}`} name="code" className="inp mono" defaultValue={r?.code} required /></div>
      <div className="field" style={{ minWidth: 200, flex: 1 }}><label htmlFor={`name-${k}`}>Tên phòng</label><input id={`name-${k}`} name="name" className="inp" defaultValue={r?.name} required /></div>
      <div className="field"><label htmlFor={`t1-${k}`}>Nhiệt độ từ (°C)</label><input id={`t1-${k}`} name="tempMin" className="inp num" defaultValue={n(r?.tempMin ?? null)} style={{ width: 110 }} /></div>
      <div className="field"><label htmlFor={`t2-${k}`}>đến (°C)</label><input id={`t2-${k}`} name="tempMax" className="inp num" defaultValue={n(r?.tempMax ?? null)} style={{ width: 110 }} /></div>
      <div className="field"><label htmlFor={`h1-${k}`}>Độ ẩm từ (%)</label><input id={`h1-${k}`} name="humMin" className="inp num" defaultValue={n(r?.humMin ?? null)} style={{ width: 110 }} /></div>
      <div className="field"><label htmlFor={`h2-${k}`}>đến (%)</label><input id={`h2-${k}`} name="humMax" className="inp num" defaultValue={n(r?.humMax ?? null)} style={{ width: 110 }} /></div>
    </>
  );
}

async function Content() {
  const u = await requirePermission("danh_muc.thiet_bi.xem");
  const rows = await db.select().from(room).orderBy(asc(room.code));
  const canEdit = u.access.permissions.has("danh_muc.thiet_bi");
  return (
    <div className="page">
      <Crumb items={[["Danh mục"], ["Thiết bị & hiệu chuẩn", "/danh-muc/thiet-bi"], ["Phòng thử nghiệm"]]} />
      <div className="phead"><div className="t"><h1>Phòng thử nghiệm</h1><p>Giới hạn nhiệt độ – độ ẩm dùng để cảnh báo khi ghi điều kiện môi trường hằng ngày (từ B5).</p></div></div>
      <div className="grid" style={{ gap: 12 }}>
        {rows.map((r) => (
          <section key={r.id} className="card card-b">
            {canEdit ? (
              <ActionForm action={saveRoomAction} className="acts" >
                <RoomFields r={r} />
                <label className="check sm" style={{ alignSelf: "center" }}><input type="checkbox" name="active" defaultChecked={r.active} /> Đang dùng</label>
                <button type="submit" className="btn" style={{ alignSelf: "flex-end" }}>Lưu</button>
              </ActionForm>
            ) : (
              <div><b>{r.code} – {r.name}</b><div className="sm muted">{n(r.tempMin)}–{n(r.tempMax)} °C · {n(r.humMin)}–{n(r.humMax)} %</div></div>
            )}
          </section>
        ))}
        {canEdit && (
          <section className="card">
            <div className="card-h"><h2>Thêm phòng</h2></div>
            <div className="card-b"><ActionForm action={saveRoomAction} className="acts" resetOnOk><RoomFields /><button type="submit" className="btn pri" style={{ alignSelf: "flex-end" }}>Thêm phòng</button></ActionForm></div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
