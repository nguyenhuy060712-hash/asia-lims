"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type Step = "password" | "totp" | "backup";

const MSG: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Email hoặc mật khẩu không đúng.",
  INVALID_CODE: "Mã xác thực không đúng hoặc đã hết hạn.",
  INVALID_BACKUP_CODE: "Mã dự phòng không đúng hoặc đã dùng.",
  TOO_MANY_ATTEMPTS: "Thử sai quá nhiều lần. Hãy đợi vài phút rồi thử lại.",
};
const toMsg = (e: { code?: string; message?: string; status?: number } | null | undefined) =>
  (e?.status === 429 && MSG.TOO_MANY_ATTEMPTS) || (e?.code && MSG[e.code]) || e?.message || "Không đăng nhập được. Thử lại.";

export function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("password");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Chỉ cho bấm khi trang đã sẵn sàng: tránh trình duyệt tự gửi biểu mẫu kiểu thường (lộ mật khẩu lên địa chỉ)
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);

  async function onPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const { data, error } = await authClient.signIn.email({
      email: String(fd.get("email")).trim().toLowerCase(),
      password: String(fd.get("password")),
    });
    setBusy(false);
    if (error) return setError(toMsg(error));
    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) return setStep("totp");
    router.replace("/viec"); // mở ra là biết làm gì tiếp (Tài liệu 09 mục 11.1)
    router.refresh();
  }

  async function onCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const code = String(fd.get("code")).replace(/\s/g, "");
    const trust = fd.get("trust") === "on";
    const res =
      step === "totp"
        ? await authClient.twoFactor.verifyTotp({ code, trustDevice: trust })
        : await authClient.twoFactor.verifyBackupCode({ code, trustDevice: trust });
    setBusy(false);
    if (res.error) return setError(toMsg(res.error));
    router.replace("/viec"); // mở ra là biết làm gì tiếp (Tài liệu 09 mục 11.1)
    router.refresh();
  }

  if (step === "password")
    return (
      <form onSubmit={onPassword} method="post" action="/dang-nhap" className="form">
        <div>
          <h1>Đăng nhập</h1>
          <p className="muted" style={{ margin: "4px 0 0" }}>Dùng tài khoản do quản trị viên ASIA cấp.</p>
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" className="inp" autoComplete="username" required autoFocus />
        </div>
        <div className="field">
          <label htmlFor="password">Mật khẩu</label>
          <input id="password" name="password" type="password" className="inp" autoComplete="current-password" required />
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn pri" disabled={busy || !ready} style={{ justifyContent: "center", height: 42 }}>
          {!ready ? "Đang tải…" : busy ? "Đang kiểm tra…" : "Đăng nhập"}
        </button>
        <p className="sm muted">Quên mật khẩu? Liên hệ quản trị viên để được đặt lại.</p>
      </form>
    );

  return (
    <form onSubmit={onCode} method="post" action="/dang-nhap" className="form" key={step}>
      <div>
        <h1>Xác thực 2 lớp</h1>
        <p className="muted" style={{ margin: "4px 0 0" }}>
          {step === "totp" ? "Nhập mã 6 số trong ứng dụng xác thực trên điện thoại." : "Nhập một mã dự phòng (mỗi mã dùng một lần)."}
        </p>
      </div>
      <div className="field">
        <label htmlFor="code">{step === "totp" ? "Mã 6 số" : "Mã dự phòng"}</label>
        <input id="code" name="code" className="inp mono" inputMode={step === "totp" ? "numeric" : "text"} autoComplete="one-time-code" required autoFocus style={{ fontSize: 18, letterSpacing: step === "totp" ? "0.3em" : undefined }} />
      </div>
      <label className="check sm">
        <input type="checkbox" name="trust" /> Tin cậy thiết bị này trong 30 ngày
      </label>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn pri" disabled={busy || !ready} style={{ justifyContent: "center", height: 42 }}>
        {busy ? "Đang kiểm tra…" : "Xác nhận"}
      </button>
      <div className="acts" style={{ justifyContent: "space-between" }}>
        <button type="button" className="btn ghost sm" onClick={() => { setError(null); setStep(step === "totp" ? "backup" : "totp"); }}>
          {step === "totp" ? "Dùng mã dự phòng" : "Dùng mã trong ứng dụng"}
        </button>
        <button type="button" className="btn ghost sm" onClick={() => { setError(null); setStep("password"); }}>Quay lại</button>
      </div>
    </form>
  );
}
