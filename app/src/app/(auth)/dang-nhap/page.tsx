import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <div className="auth-wrap">
      <aside className="auth-side">
        <div className="logo">
          <div className="logo-mark">AS</div>
          <div>
            <b>ASIA LIMS</b>
            <small>Phòng thí nghiệm vật liệu xây dựng</small>
          </div>
        </div>
        <div>
          <h2>Số đo gốc → tự tính → tự so mức yêu cầu.</h2>
          <p>Quản lý tiếp nhận mẫu, thử nghiệm, kiểm và phát hành phiếu kết quả theo TCVN và QCVN hiện hành.</p>
        </div>
        <p className="sm">Công ty CP Xây dựng và Kiểm định Chất lượng Công trình (ASIA)</p>
      </aside>
      <main className="auth-main">
        <div className="auth-card">
          <LoginForm />
        </div>
      </main>
    </div>
  );
}
