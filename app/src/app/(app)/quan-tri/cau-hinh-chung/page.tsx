import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { appMeta } from "@/db/schema";
import { requireUser } from "@/lib/dal";
import { COMPANY_KEYS, LOGO_KEY, SIGN_PRINT_KEY } from "@/lib/report-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { saveSettingsAction, uploadLogoAction } from "./actions";

export const metadata: Metadata = { title: "Cấu hình chung" };
const SETTING_KEYS = [...Object.keys(COMPANY_KEYS), "ngay_nghi", "gioi_han_sua_gia_pct", LOGO_KEY, SIGN_PRINT_KEY];

/** S20 – Thông tin công ty in trên phiếu, điều khoản, ngày nghỉ lễ (tính hạn trả), giới hạn sửa giá (V21) */
async function Content() {
  const u = await requireUser();
  const p = u.access.permissions;
  if (!p.has("he_thong.nguoi_dung") && !p.has("ket_qua.duyet")) redirect("/khong-co-quyen");
  const rows = await db.select().from(appMeta).where(inArray(appMeta.key, SETTING_KEYS));
  const v = (k: string, d = "") => rows.find((r) => r.key === k)?.value ?? (COMPANY_KEYS as Record<string, string>)[k] ?? d;
  const isDirector = p.has("ket_qua.duyet");
  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <Crumb items={[["Quản trị"], ["Cấu hình chung"]]} />
      <div className="phead"><div className="t"><h1>Cấu hình chung</h1><p>Áp dụng cho phiếu phát hành từ thời điểm lưu; phiếu đã phát hành không đổi (đã chụp số liệu in).</p></div></div>
      <section className="card">
        <div className="card-h"><h2>Logo công ty</h2><span className="r sm muted">in góc trái đầu phiếu</span></div>
        <div className="card-b acts" style={{ alignItems: "center", gap: 16 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {rows.some((r) => r.key === LOGO_KEY) ? <img src="/api/anh/logo" alt="Logo hiện tại" style={{ height: 64, border: "1px solid var(--line)", borderRadius: 6, padding: 4, background: "#fff" }} /> : <span className="sm muted">Chưa có logo.</span>}
          <ActionForm action={uploadLogoAction} className="acts">
            <input name="file" type="file" accept="image/png,image/jpeg" aria-label="Chọn ảnh logo" className="inp" style={{ paddingTop: 6, width: 280 }} required />
            <button type="submit" className="btn">Tải logo lên</button>
          </ActionForm>
          <span className="hint">PNG/JPG ≤ 1 MB, nên nền trắng hoặc trong suốt.</span>
        </div>
      </section>
      <ActionForm action={saveSettingsAction}>
        <section className="card">
          <div className="card-h"><h2>Thông tin in trên phiếu kết quả</h2></div>
          <div className="card-b" style={{ display: "grid", gap: 12 }}>
            <div className="field"><label htmlFor="cong_ty_ten">Tên công ty</label><input id="cong_ty_ten" name="cong_ty_ten" className="inp" defaultValue={v("cong_ty_ten")} required /></div>
            <div className="field"><label htmlFor="cong_ty_phong">Tên phòng thí nghiệm</label><input id="cong_ty_phong" name="cong_ty_phong" className="inp" defaultValue={v("cong_ty_phong")} /></div>
            <div className="field"><label htmlFor="cong_ty_dia_chi">Địa chỉ</label><input id="cong_ty_dia_chi" name="cong_ty_dia_chi" className="inp" defaultValue={v("cong_ty_dia_chi")} /></div>
            <div className="grid g-2" style={{ gap: 12 }}>
              <div className="field"><label htmlFor="cong_ty_dien_thoai">Điện thoại</label><input id="cong_ty_dien_thoai" name="cong_ty_dien_thoai" className="inp" defaultValue={v("cong_ty_dien_thoai")} /></div>
              <div className="field"><label htmlFor="cong_ty_email">Email</label><input id="cong_ty_email" name="cong_ty_email" type="email" className="inp" defaultValue={v("cong_ty_email")} /></div>
            </div>
            <label className="check"><input type="checkbox" name={SIGN_PRINT_KEY} defaultChecked={v(SIGN_PRINT_KEY) === "1"} disabled={!isDirector} /> In ảnh chữ ký (mỗi người tự tải ở trang Bảo mật) – chỉ Giám đốc bật/tắt</label>
            <span className="hint" style={{ marginTop: -8 }}>Lưu ý: ảnh chữ ký in sẵn dễ bị sao chép – chỉ bật nếu công ty chấp nhận phiếu điện tử không ký tay; mã QR xác thực vẫn là căn cứ chống giả.</span>
            <div className="field"><label htmlFor="dieu_khoan">Điều khoản cuối phiếu (mỗi dòng một điều)</label><textarea id="dieu_khoan" name="dieu_khoan" className="inp" rows={5} defaultValue={v("dieu_khoan")} /></div>
          </div>
        </section>
        <section className="card">
          <div className="card-h"><h2>Ngày nghỉ lễ</h2><span className="r sm muted">dùng tính hạn trả theo ngày làm việc (đã bỏ thứ Bảy, Chủ nhật)</span></div>
          <div className="card-b">
            <div className="field"><label htmlFor="ngay_nghi">Danh sách ngày (YYYY-MM-DD, cách nhau bằng dấu cách hoặc xuống dòng)</label><textarea id="ngay_nghi" name="ngay_nghi" className="inp mono" rows={4} defaultValue={v("ngay_nghi")} placeholder="2027-01-01 2027-02-05 2027-02-06 …" /></div>
          </div>
        </section>
        <section className="card">
          <div className="card-h"><h2>Giới hạn sửa giá trên phiếu (V21)</h2><span className="r sm muted">chỉ Giám đốc đổi</span></div>
          <div className="card-b">
            <div className="field" style={{ maxWidth: 260 }}><label htmlFor="gioi_han_sua_gia_pct">Lệch tối đa so với giá danh mục (%)</label><input id="gioi_han_sua_gia_pct" name="gioi_han_sua_gia_pct" className="inp num" defaultValue={v("gioi_han_sua_gia_pct", "20")} disabled={!isDirector} /><span className="hint">Vượt giới hạn: chỉ người có quyền Duyệt (Giám đốc) điều chỉnh được.</span></div>
          </div>
        </section>
        <div className="acts"><button type="submit" className="btn pri">Lưu cấu hình chung</button></div>
      </ActionForm>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
