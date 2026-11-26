import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { calibration, equipment, room } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { CALIB_LABEL, calibrationState, fmtDate, todayVN, usable } from "@/lib/catalog-core";
import { dueForKey } from "@/lib/session-data";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { openSessionAction } from "../actions";

export const metadata: Metadata = { title: "Mở phiên thử" };
type SP = { pt?: string };

async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePermission("thu_nghiem.nhap");
  const { pt } = await searchParams;
  const list = pt ? await dueForKey(pt) : [];
  const eqs = await db.select().from(equipment).where(eq(equipment.status, "dang_dung")).orderBy(asc(equipment.code));
  const cals = eqs.length ? await db.select().from(calibration).where(inArray(calibration.equipmentId, eqs.map((e) => e.id))) : [];
  const today = todayVN();
  const eqState = eqs.map((e) => ({ e, st: calibrationState(cals.filter((c) => c.equipmentId === e.id), today) }));
  const rooms = await db.select().from(room).where(eq(room.active, true)).orderBy(asc(room.name));

  return (
    <div className="page" style={{ maxWidth: 1000 }}>
      <Crumb items={[["Hôm nay", "/hom-nay"], ["Mở phiên thử"]]} />
      <div className="phead"><div className="t"><h1>Mở phiên thử{list[0] ? ` · ${list[0].p.name}` : ""}</h1><p>Chọn mẫu đưa vào mẻ, thiết bị dùng (chỉ thiết bị còn hiệu chuẩn) và điều kiện môi trường.</p></div></div>
      {!list.length ? <section className="card"><Empty>Không có mẫu đến hạn cho phép thử này. <Link href="/hom-nay">Về Hôm nay</Link></Empty></section> : (
        <ActionForm action={openSessionAction}>
          <section className="card">
            <div className="card-h"><h2>Mẫu ({list.length})</h2></div>
            <div className="card-b perm-grid" style={{ gap: 8 }}>
              {list.map((r) => (
                <label key={r.a.id} className="check">
                  <input type="checkbox" name="assignmentId" value={r.a.id} defaultChecked={!r.a.technicianId || r.a.technicianId === u.id} />
                  <span><span className="mono">{r.s.code}</span>{r.a.attempt > 1 && <span className="badge warn" style={{ marginLeft: 6 }}>Thử lại lần {r.a.attempt}</span>}<span className="sm muted" style={{ display: "block" }}>{r.s.nameRaw.slice(0, 70)} · {r.a.allocation ?? ""} · hạn {fmtDate(r.req.dueOn)}</span></span>
                </label>
              ))}
            </div>
          </section>
          <div className="grid g-2" style={{ alignItems: "start" }}>
            <section className="card">
              <div className="card-h"><h2>Thiết bị dùng (K06)</h2></div>
              <div className="card-b" style={{ display: "grid", gap: 6 }}>
                {eqState.length === 0 && <p className="muted">Chưa có thiết bị trong danh mục.</p>}
                {eqState.map(({ e, st }) => (
                  <label key={e.id} className="check sm" style={usable(st.state) ? undefined : { opacity: 0.5 }}>
                    <input type="checkbox" name="equipmentId" value={e.id} disabled={!usable(st.state)} />
                    <span><span className="mono">{e.code}</span> {e.name} · <span className={`badge ${st.state === "con_han" ? "ok" : st.state === "sap_het_han" ? "warn" : "bad"}`}>{CALIB_LABEL[st.state]}{st.dueOn ? ` ${fmtDate(st.dueOn)}` : ""}</span></span>
                  </label>
                ))}
              </div>
            </section>
            <section className="card">
              <div className="card-h"><h2>Cách nhập &amp; môi trường (K07)</h2></div>
              <div className="card-b" style={{ display: "grid", gap: 10 }}>
                <label className="check"><input type="radio" name="mode" value="truc_tiep" defaultChecked /> Nhập trực tiếp (máy tính bảng/điện thoại cạnh máy)</label>
                <label className="check"><input type="radio" name="mode" value="giay" /> Ghi phiếu giấy rồi nhập lại (phải đính ảnh phiếu – K13)</label>
                <div className="field"><label htmlFor="roomId">Phòng thử</label><select id="roomId" name="roomId" className="inp" defaultValue={rooms[0]?.id ?? ""}><option value="">—</option>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
                <div className="grid g-2" style={{ gap: 10 }}>
                  <div className="field"><label htmlFor="temperature">Nhiệt độ (°C)</label><input id="temperature" name="temperature" className="inp num" inputMode="decimal" placeholder="để trống = lần ghi gần nhất hôm nay" /></div>
                  <div className="field"><label htmlFor="humidity">Độ ẩm (%)</label><input id="humidity" name="humidity" className="inp num" inputMode="decimal" /></div>
                </div>
                <div className="field"><label htmlFor="envReason">Lý do nếu môi trường ngoài yêu cầu của phép thử</label><input id="envReason" name="envReason" className="inp" placeholder="Chỉ ghi khi phần mềm báo ngoài khoảng" /></div>
              </div>
            </section>
          </div>
          <div className="acts"><button type="submit" className="btn pri">Mở phiên thử →</button></div>
        </ActionForm>
      )}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
