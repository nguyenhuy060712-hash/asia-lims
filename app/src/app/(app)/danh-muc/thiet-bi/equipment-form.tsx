import { ActionForm } from "@/components/action-form";
import { saveEquipmentAction } from "../actions";

type E = { id: string; code: string; name: string; serial: string | null; maker: string | null; measuringRange: string | null; roomId: string | null; status: string; needsEnvLog: boolean; calibrationMonths: number; note: string | null } | null;

export function EquipmentForm({ e, rooms, readOnly }: { e: E; rooms: { id: string; name: string }[]; readOnly?: boolean }) {
  return (
    <ActionForm action={saveEquipmentAction}>
      <input type="hidden" name="id" value={e?.id ?? ""} />
      <fieldset disabled={readOnly} style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 14 }}>
        <div className="grid g-3">
          <div className="field"><label htmlFor="code">Mã thiết bị</label><input id="code" name="code" className="inp mono" defaultValue={e?.code} required placeholder="MN01" /></div>
          <div className="field" style={{ gridColumn: "span 2" }}><label htmlFor="name">Tên thiết bị</label><input id="name" name="name" className="inp" defaultValue={e?.name} required placeholder="Máy nén 2000 kN" /></div>
          <div className="field"><label htmlFor="serial">Số hiệu / số máy</label><input id="serial" name="serial" className="inp mono" defaultValue={e?.serial ?? ""} /></div>
          <div className="field"><label htmlFor="maker">Hãng sản xuất</label><input id="maker" name="maker" className="inp" defaultValue={e?.maker ?? ""} /></div>
          <div className="field"><label htmlFor="measuringRange">Phạm vi đo / độ chính xác</label><input id="measuringRange" name="measuringRange" className="inp" defaultValue={e?.measuringRange ?? ""} placeholder="0–2000 kN; cấp 1" /></div>
          <div className="field"><label htmlFor="roomId">Đặt tại phòng</label>
            <select id="roomId" name="roomId" className="inp" defaultValue={e?.roomId ?? ""}><option value="">— Chưa chọn —</option>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
          <div className="field"><label htmlFor="calibrationMonths">Chu kỳ hiệu chuẩn (tháng)</label><input id="calibrationMonths" name="calibrationMonths" className="inp num" inputMode="numeric" defaultValue={e?.calibrationMonths ?? 12} /></div>
          <div className="field"><label htmlFor="status">Tình trạng sử dụng</label>
            <select id="status" name="status" className="inp" defaultValue={e?.status ?? "dang_dung"}><option value="dang_dung">Đang dùng</option><option value="tam_ngung">Tạm ngừng</option><option value="hong">Hỏng</option><option value="thanh_ly">Thanh lý</option></select></div>
          <div className="field" style={{ gridColumn: "1 / -1" }}><label htmlFor="note">Ghi chú</label><input id="note" name="note" className="inp" defaultValue={e?.note ?? ""} /></div>
        </div>
        <label className="check"><input type="checkbox" name="needsEnvLog" defaultChecked={e?.needsEnvLog ?? false} /><span><b style={{ fontWeight: 500 }}>Phải ghi nhiệt độ hằng ngày</b><span className="sm muted" style={{ display: "block" }}>Dùng cho tủ sấy, bể ngâm, buồng dưỡng hộ.</span></span></label>
        {!readOnly && <div className="acts"><button type="submit" className="btn pri">{e ? "Lưu thiết bị" : "Tạo thiết bị"}</button></div>}
      </fieldset>
    </ActionForm>
  );
}
