import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { equipment, room } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { calibrationState, fmtDate, todayVN, usable } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { CalibBadge, Crumb } from "@/components/catalog-ui";
import { addCalibrationAction, equipmentBackAction, equipmentDownAction } from "../../actions";
import { assignmentsWaitingFor, pausedForEquipment } from "@/lib/workflow-core";
import { usersWithPermission } from "@/lib/admin-core";
import { EquipmentForm } from "../equipment-form";

export const metadata: Metadata = { title: "Thiết bị" };
const KIND: Record<string, string> = { hieu_chuan: "Hiệu chuẩn", kiem_dinh: "Kiểm định", kiem_tra_giua_ky: "Kiểm tra giữa kỳ" };

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePermission("danh_muc.thiet_bi.xem");
  const { id } = await params;
  const e = await db.query.equipment.findFirst({ where: eq(equipment.id, id), with: { calibrations: true, room: true } });
  if (!e) notFound();
  const rooms = await db.select({ id: room.id, name: room.name }).from(room).orderBy(asc(room.code));
  const today = todayVN();
  const cal = calibrationState(e.calibrations, today);
  const history = [...e.calibrations].sort((a, b) => (a.performedOn < b.performedOn ? 1 : -1));
  const canEdit = u.access.permissions.has("danh_muc.thiet_bi");
  const canPause = canEdit || u.access.permissions.has("thu_nghiem.tam_dung");
  const [waiting, paused, staff] = canPause ? await Promise.all([assignmentsWaitingFor(db, e.id), pausedForEquipment(db, e.id), usersWithPermission(db, "thu_nghiem.tam_dung")]) : [[], [], []];

  return (
    <div className="page">
      <Crumb items={[["Danh mục"], ["Thiết bị & hiệu chuẩn", "/danh-muc/thiet-bi"], [e.code]]} />
      <div className="phead">
        <div className="t"><h1>{e.name}</h1><p className="mono">{e.code}{e.serial ? ` · ${e.serial}` : ""}{e.room ? ` · ${e.room.name}` : ""}</p></div>
        <div className="acts"><CalibBadge state={cal.state} daysLeft={cal.daysLeft} /></div>
      </div>
      {!usable(cal.state) && e.status === "dang_dung" && (
        <div className="banner bad" role="alert"><div><b>Thiết bị đang bị chặn khi thử nghiệm.</b> {cal.state === "chua_co" ? "Chưa có hồ sơ hiệu chuẩn/kiểm định." : cal.state === "khong_dat" ? "Lần hiệu chuẩn gần nhất không đạt." : `Đã quá hạn hiệu chuẩn từ ${fmtDate(cal.dueOn)}.`} Nhập hồ sơ mới bên dưới để mở lại.</div></div>
      )}
      <div className="grid g-2-1" style={{ alignItems: "start" }}>
        <div className="grid" style={{ alignContent: "start" }}>
          <section className="card"><div className="card-h"><h2>Thông tin thiết bị</h2></div><div className="card-b"><EquipmentForm e={e} rooms={rooms} readOnly={!canEdit} /></div></section>
          <section className="card tbl-wrap">
            <div className="card-h"><h2>Lịch sử hiệu chuẩn / kiểm định / kiểm tra</h2></div>
            <table>
              <thead><tr><th>Loại</th><th>Ngày thực hiện</th><th>Hạn lần tới</th><th>Đơn vị</th><th>Số giấy chứng nhận</th><th>Kết quả</th></tr></thead>
              <tbody>
                {history.length === 0 && <tr><td colSpan={6} className="muted">Chưa có hồ sơ.</td></tr>}
                {history.map((h) => (
                  <tr key={h.id}>
                    <td>{KIND[h.kind] ?? h.kind}</td><td className="mono sm">{fmtDate(h.performedOn)}</td><td className="mono sm">{fmtDate(h.dueOn)}</td>
                    <td className="wrap">{h.provider ?? "—"}</td><td className="mono sm">{h.certificateNo ?? "—"}</td>
                    <td>{h.result === "dat" ? <span className="badge ok">Đạt</span> : <span className="badge bad">Không đạt</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
        <div className="grid" style={{ alignContent: "start" }}>
        {canPause && e.status === "dang_dung" && (
          <section className="card">
            <div className="card-h"><h2>Báo hỏng / Ngừng dùng</h2></div>
            <div className="card-b">
              <ActionForm action={equipmentDownAction}>
                <input type="hidden" name="equipmentId" value={e.id} />
                <div className="acts" role="radiogroup" aria-label="Tình trạng"><label className="check"><input type="radio" name="kind" value="hong" defaultChecked /> Hỏng</label><label className="check"><input type="radio" name="kind" value="tam_ngung" /> Ngừng dùng (bảo trì, chờ hiệu chuẩn)</label></div>
                <div className="field"><label htmlFor="eq-note">Mô tả</label><input id="eq-note" name="note" className="inp" placeholder="Bơm dầu rò, không giữ được tải" /></div>
                <div className="field"><label htmlFor="eq-w">Người theo dõi các việc bị dừng</label><select id="eq-w" name="watcherId" className="inp" defaultValue={u.id}>{staff.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
                <p className="sm" style={{ margin: 0 }}>{waiting.length ? <><b>{waiting.length} việc</b> đang chờ thiết bị này sẽ <b>tạm dừng</b> (lý do “Thiết bị hỏng”), đồng hồ trễ hạn dừng lại.</> : "Không có việc nào đang chờ thiết bị này."}</p>
                <div className="acts"><button type="submit" className="btn danger">Báo {waiting.length ? `và tạm dừng ${waiting.length} việc` : "hỏng / ngừng dùng"}</button></div>
              </ActionForm>
            </div>
          </section>
        )}
        {canPause && (e.status === "hong" || e.status === "tam_ngung") && (
          <section className="card">
            <div className="card-h"><h2>{e.status === "hong" ? "Đang hỏng" : "Đang ngừng dùng"} – dùng lại?</h2></div>
            <div className="card-b">
              <ActionForm action={equipmentBackAction}>
                <input type="hidden" name="equipmentId" value={e.id} />
                {paused.length > 0 ? <label className="check"><input type="checkbox" name="resume" defaultChecked /> Tiếp tục {paused.length} việc đang chờ thiết bị này (hạn lùi theo số ngày đã dừng)</label> : <p className="sm muted" style={{ margin: 0 }}>Không có việc nào đang dừng vì thiết bị này.</p>}
                <div className="acts"><button type="submit" className="btn pri">Dùng lại</button><span className="hint">Nếu vừa sửa xong cần hiệu chuẩn lại thì nhập hồ sơ hiệu chuẩn trước.</span></div>
              </ActionForm>
            </div>
          </section>
        )}
        {canEdit && (
          <section className="card">
            <div className="card-h"><h2>Nhập hồ sơ mới</h2></div>
            <div className="card-b">
              <ActionForm action={addCalibrationAction} resetOnOk>
                <input type="hidden" name="equipmentId" value={e.id} />
                <div className="field"><label htmlFor="kind">Loại</label><select id="kind" name="kind" className="inp"><option value="hieu_chuan">Hiệu chuẩn</option><option value="kiem_dinh">Kiểm định</option><option value="kiem_tra_giua_ky">Kiểm tra giữa kỳ</option></select></div>
                <div className="grid g-2" style={{ gap: 10 }}>
                  <div className="field"><label htmlFor="performedOn">Ngày thực hiện</label><input id="performedOn" name="performedOn" type="date" className="inp" max={today} required /></div>
                  <div className="field"><label htmlFor="dueOn">Hạn lần tới</label><input id="dueOn" name="dueOn" type="date" className="inp" /><span className="hint">Để trống: tự cộng {e.calibrationMonths} tháng.</span></div>
                </div>
                <div className="field"><label htmlFor="provider">Đơn vị thực hiện</label><input id="provider" name="provider" className="inp" /></div>
                <div className="field"><label htmlFor="certificateNo">Số giấy chứng nhận</label><input id="certificateNo" name="certificateNo" className="inp mono" /></div>
                <div className="field"><label htmlFor="result">Kết quả</label><select id="result" name="result" className="inp"><option value="dat">Đạt</option><option value="khong_dat">Không đạt</option></select></div>
                <div className="field"><label htmlFor="cnote">Ghi chú</label><input id="cnote" name="note" className="inp" /></div>
                <div className="acts"><button type="submit" className="btn pri">Lưu hồ sơ</button></div>
              </ActionForm>
            </div>
          </section>
        )}
        </div>
      </div>
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
