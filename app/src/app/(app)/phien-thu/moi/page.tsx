import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, calibration, equipment, request, room, sample, testParameter } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { CALIB_LABEL, calibrationState, fmtDate, todayVN, usable } from "@/lib/catalog-core";
import { batchDefaults } from "@/lib/batch-core";
import { dueForKey } from "@/lib/session-data";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { PrimaryHotkey } from "@/components/wb-client";
import { openSessionAction } from "../actions";

export const metadata: Metadata = { title: "Chọn thiết bị cho mẻ thử" };
type SP = { pt?: string; viec?: string; "vi-sao"?: string };

/**
 * Chỉ mở khi mẻ không tự điền được (Tài liệu 09 mục 6.4): chưa có mẻ trong ngày, thiết bị cũ không còn dùng được,
 * hoặc môi trường ngoài giới hạn. Vào từ "Nhập kết quả / Thử cùng lúc" (viec=…) hoặc từ link cũ theo phép thử (pt=…).
 */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePermission("thu_nghiem.nhap");
  const sp = await searchParams;
  const want = (sp.viec ?? "").split(",").filter(Boolean).slice(0, 60);
  const list = want.length
    ? await db.select({ a: assignment, s: sample, p: { id: testParameter.id, code: testParameter.code, name: testParameter.name, unit: testParameter.unit }, req: { no: request.no, dueOn: request.dueOn, decisionRule: request.decisionRule } })
      .from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(request, eq(request.id, sample.requestId)).innerJoin(testParameter, eq(testParameter.id, assignment.parameterId))
      .where(inArray(assignment.id, want)).orderBy(asc(sample.code))
    : sp.pt ? await dueForKey(sp.pt) : [];
  const key = list[0] ? list[0].a.formCode ?? `p:${list[0].a.parameterId}` : null;
  const today = todayVN();
  const def = key ? await batchDefaults(db, key, today) : null;
  const eqs = await db.select().from(equipment).where(eq(equipment.status, "dang_dung")).orderBy(asc(equipment.code));
  const cals = eqs.length ? await db.select().from(calibration).where(inArray(calibration.equipmentId, eqs.map((e) => e.id))) : [];
  const eqState = eqs.map((e) => ({ e, st: calibrationState(cals.filter((c) => c.equipmentId === e.id), today) }));
  const rooms = await db.select().from(room).where(eq(room.active, true)).orderBy(asc(room.name));
  const lockedByOther = list.some((r) => r.a.lockedBy && r.a.lockedBy !== u.id && r.a.sessionId);

  return (
    <div className="page" style={{ maxWidth: 1000 }}>
      <PrimaryHotkey />
      <Crumb items={[["2 · Chờ thử", "/cho-thu"], ["Mẻ thử mới"]]} />
      <div className="phead"><div className="t"><h1>Mẻ thử mới{list[0] ? ` · ${list[0].p.name}` : ""}</h1><p>Chọn thiết bị và môi trường một lần – các mẻ sau trong ngày của phép thử này tự điền.</p></div></div>
      {sp["vi-sao"] && <div className="banner info"><span>ℹ {sp["vi-sao"]}</span></div>}
      {!list.length ? <section className="card"><Empty>Không có việc tới hạn thử cho phép thử này. <Link href="/viec">Về Việc của tôi</Link></Empty></section> : (
        <ActionForm action={openSessionAction}>
          <section className="card">
            <div className="card-h"><h2>Việc đưa vào mẻ ({list.length})</h2></div>
            <div className="card-b perm-grid" style={{ gap: 8 }}>
              {list.map((r) => (
                <label key={r.a.id} className="check">
                  <input type="checkbox" name="assignmentId" value={r.a.id} defaultChecked={want.length ? true : !r.a.technicianId || r.a.technicianId === u.id} />
                  <span><span className="mono">{r.s.code}</span>{r.a.attempt > 1 && <span className="badge warn" style={{ marginLeft: 6 }}>⚠ Thử lại lần {r.a.attempt}</span>}<span className="sm muted" style={{ display: "block" }}>{r.s.nameRaw.slice(0, 70)} · {r.a.allocation ?? ""} · phiếu {r.req.no} · hạn {fmtDate(r.req.dueOn)}</span></span>
                </label>
              ))}
            </div>
            {lockedByOther && <div className="card-b" style={{ borderTop: "1px solid var(--line)" }}><label className="check sm"><input type="checkbox" name="takeover" value="1" /> Có việc đang được người khác nhập – tiếp quản (ghi nhật ký)</label></div>}
          </section>
          <div className="grid g-2" style={{ alignItems: "start" }}>
            <section className="card">
              <div className="card-h"><h2>Thiết bị dùng (K06)</h2></div>
              <div className="card-b" style={{ display: "grid", gap: 6 }}>
                {eqState.length === 0 && <p className="muted">Chưa có thiết bị trong danh mục.</p>}
                {eqState.map(({ e, st }) => (
                  <label key={e.id} className="check sm" style={usable(st.state) ? undefined : { opacity: 0.5 }}>
                    <input type="checkbox" name="equipmentId" value={e.id} disabled={!usable(st.state)} defaultChecked={usable(st.state) && !!def?.equipmentIds.includes(e.id)} />
                    <span><span className="mono">{e.code}</span> {e.name} · <span className={`badge ${st.state === "con_han" ? "ok" : st.state === "sap_het_han" ? "warn" : "bad"}`}>{st.state === "con_han" ? "✓" : st.state === "sap_het_han" ? "◐" : "✕"} {CALIB_LABEL[st.state]}{st.dueOn ? ` ${fmtDate(st.dueOn)}` : ""}</span></span>
                  </label>
                ))}
              </div>
            </section>
            <section className="card">
              <div className="card-h"><h2>Cách ghi &amp; môi trường (K07)</h2></div>
              <div className="card-b" style={{ display: "grid", gap: 10 }}>
                <label className="check"><input type="radio" name="mode" value="truc_tiep" defaultChecked={def?.mode !== "giay"} /> Nhập trực tiếp (máy tính bảng/điện thoại cạnh máy)</label>
                <label className="check"><input type="radio" name="mode" value="giay" defaultChecked={def?.mode === "giay"} /> Ghi giấy rồi nhập (phải đính ảnh phiếu – K13)</label>
                <div className="field"><label htmlFor="roomId">Phòng thử</label><select id="roomId" name="roomId" className="inp" defaultValue={def?.roomId ?? rooms[0]?.id ?? ""}><option value="">—</option>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
                <div className="grid g-2" style={{ gap: 10 }}>
                  <div className="field"><label htmlFor="temperature">Nhiệt độ (°C)</label><input id="temperature" name="temperature" className="inp num" inputMode="decimal" placeholder="trống = lần ghi gần nhất hôm nay" /></div>
                  <div className="field"><label htmlFor="humidity">Độ ẩm (%)</label><input id="humidity" name="humidity" className="inp num" inputMode="decimal" /></div>
                </div>
                <div className="field"><label htmlFor="envReason">Lý do nếu môi trường ngoài yêu cầu của phép thử</label><input id="envReason" name="envReason" className="inp" placeholder="Chỉ ghi khi phần mềm báo ngoài khoảng" /></div>
              </div>
            </section>
          </div>
          <div className="acts"><button type="submit" className="btn pri" data-primary>Bắt đầu nhập kết quả ▶</button></div>
        </ActionForm>
      )}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
