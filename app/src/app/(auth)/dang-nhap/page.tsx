import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <div className="auth-wrap">
      <aside className="auth-side">
        <div className="logo" style={{ color: "inherit" }}>
          <div className="logo-mark" style={{ background: "var(--brand-fg)", color: "var(--brand)" }}>AS</div>
          <div>
            <b>ASIA LIMS</b>
            <span style={{ color: "inherit", opacity: 0.8 }}>Phòng thí nghiệm vật liệu xây dựng</span>
          </div>
        </div>
        <div>
          <h2>Số đo gốc → tự tính → tự so mức yêu cầu.</h2>
          <p>Quản lý tiếp nhận mẫu, thử nghiệm, soát xét và phát hành phiếu kết quả theo TCVN và QCVN hiện hành.</p>
        </div>
        <p className="sm" style={{ opacity: 0.7 }}>Công ty CP Xây dựng và Kiểm định Chất lượng Công trình (ASIA)</p>
      </aside>
      <main className="auth-main">
        <div className="auth-card">
          <LoginForm />
        </div>
      </main>
    </div>
  );
}
