import { ActionForm } from "@/components/action-form";
import { saveCustomerAction } from "../actions";

type C = {
  id: string; code: string; name: string; taxCode: string | null; address: string; phone: string | null; resultEmail: string | null; note: string | null;
  printConclusion: boolean; decisionRule: string; defaultPurpose: string | null; defaultPrintNote: string | null; sampleRetentionDays: number; active: boolean;
} | null;

export function CustomerForm({ c, readOnly }: { c: C; readOnly?: boolean }) {
  return (
    <ActionForm action={saveCustomerAction}>
      <input type="hidden" name="id" value={c?.id ?? ""} />
      <fieldset disabled={readOnly} style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 14 }}>
        <div className="grid g-3">
          <div className="field"><label htmlFor="code">Mã viết tắt</label><input id="code" name="code" className="inp mono" defaultValue={c?.code} required placeholder="GREENCERT" /><span className="hint">In hoa, không dấu; dùng trong số phiếu.</span></div>
          <div className="field" style={{ gridColumn: "span 2" }}><label htmlFor="name">Tên khách hàng</label><input id="name" name="name" className="inp" defaultValue={c?.name} required /></div>
          <div className="field"><label htmlFor="taxCode">Mã số thuế</label><input id="taxCode" name="taxCode" className="inp mono" defaultValue={c?.taxCode ?? ""} /></div>
          <div className="field" style={{ gridColumn: "span 2" }}><label htmlFor="address">Địa chỉ</label><input id="address" name="address" className="inp" defaultValue={c?.address} /></div>
          <div className="field"><label htmlFor="phone">Điện thoại</label><input id="phone" name="phone" className="inp" defaultValue={c?.phone ?? ""} /></div>
          <div className="field"><label htmlFor="resultEmail">Email nhận kết quả</label><input id="resultEmail" name="resultEmail" type="email" className="inp" defaultValue={c?.resultEmail ?? ""} /></div>
          <div className="field"><label htmlFor="note">Ghi chú nội bộ</label><input id="note" name="note" className="inp" defaultValue={c?.note ?? ""} /></div>
        </div>
        <div className="perm-grp" style={{ gap: 12 }}>
          <span className="eyebrow">Cài đặt mặc định khi lập phiếu</span>
          <div className="grid g-2">
            <label className="check"><input type="checkbox" name="printConclusion" defaultChecked={c?.printConclusion ?? false} /><span><b style={{ fontWeight: 500 }}>In câu kết luận phù hợp trên phiếu</b><span className="sm muted" style={{ display: "block" }}>Tổ chức chứng nhận thường tự đánh giá – mặc định KHÔNG in.</span></span></label>
            <div className="field"><label htmlFor="decisionRule">Quy tắc ra quyết định</label>
              <select id="decisionRule" name="decisionRule" className="inp" defaultValue={c?.decisionRule ?? "gia_tri_cong_bo"}>
                <option value="gia_tri_cong_bo">So trên giá trị đã làm tròn công bố</option>
                <option value="gia_tri_day_du">So trên giá trị đầy đủ</option>
              </select>
            </div>
            <div className="field"><label htmlFor="defaultPurpose">Mục đích thử mặc định</label><input id="defaultPurpose" name="defaultPurpose" className="inp" defaultValue={c?.defaultPurpose ?? ""} placeholder="Chứng nhận hợp quy QCVN 16:2023/BXD" /></div>
            <div className="field"><label htmlFor="sampleRetentionDays">Lưu mẫu (ngày sau khi phát hành)</label><input id="sampleRetentionDays" name="sampleRetentionDays" className="inp num" inputMode="numeric" defaultValue={c?.sampleRetentionDays ?? 30} /></div>
            <div className="field" style={{ gridColumn: "1 / -1" }}><label htmlFor="defaultPrintNote">Dòng ghi chú in trên phiếu</label><input id="defaultPrintNote" name="defaultPrintNote" className="inp" defaultValue={c?.defaultPrintNote ?? ""} placeholder="(Được đối chiếu ráp mã sau khi có kết quả thử nghiệm)" /></div>
          </div>
        </div>
        {c && <label className="check"><input type="checkbox" name="active" defaultChecked={c.active} /> Đang giao dịch</label>}
        {!readOnly && <div className="acts"><button type="submit" className="btn pri">{c ? "Lưu khách hàng" : "Tạo khách hàng"}</button></div>}
      </fieldset>
    </ActionForm>
  );
}
