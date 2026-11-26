"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { authClient } from "@/lib/auth-client";

const errText = (e: { message?: string; code?: string; status?: number } | null | undefined) =>
  e?.code === "INVALID_PASSWORD" ? "Mật khẩu không đúng." : e?.code === "INVALID_CODE" ? "Mã không đúng, hãy nhập mã mới nhất trong ứng dụng." : e?.status === 429 ? "Thử quá nhiều lần, đợi vài phút." : e?.message ?? "Có lỗi, thử lại.";

export function TwoFactorPanel({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [setup, setSetup] = useState<{ qr: string; secret: string; codes: string[] } | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function start(fd: FormData) {
    setBusy(true); setErr(null);
    const { data, error } = await authClient.twoFactor.enable({ password: String(fd.get("pw")) });
    setBusy(false);
    if (error || !data) return setErr(errText(error));
    if (data.method !== "totp") return setErr("Máy chủ không trả về mã QR. Liên hệ quản trị.");
    const secret = new URL(data.totpURI).searchParams.get("secret") ?? "";
    setSetup({ qr: await QRCode.toDataURL(data.totpURI, { margin: 1, width: 176 }), secret, codes: data.backupCodes });
  }
  async function verify(fd: FormData) {
    setBusy(true); setErr(null);
    const { error } = await authClient.twoFactor.verifyTotp({ code: String(fd.get("code")).replace(/\s/g, "") });
    setBusy(false);
    if (error) return setErr(errText(error));
    setCodes(setup?.codes ?? null); setSetup(null); router.refresh();
  }
  async function disable(fd: FormData) {
    setBusy(true); setErr(null);
    const { error } = await authClient.twoFactor.disable({ password: String(fd.get("pw")) });
    setBusy(false);
    if (error) return setErr(errText(error));
    router.refresh();
  }
  async function regen(fd: FormData) {
    setBusy(true); setErr(null);
    const { data, error } = await authClient.twoFactor.generateBackupCodes({ password: String(fd.get("pw")) });
    setBusy(false);
    if (error || !data) return setErr(errText(error));
    setCodes(data.backupCodes);
  }

  if (codes)
    return (
      <div className="form">
        <div className="banner ok"><div><b>Đã lưu mã dự phòng mới.</b> Mỗi mã dùng được một lần khi không có điện thoại. Hãy chép ra giấy, cất nơi an toàn – mã sẽ không hiện lại.</div></div>
        <div className="codes">{codes.map((c) => <span key={c}>{c}</span>)}</div>
        <button className="btn" onClick={() => setCodes(null)}>Tôi đã lưu mã</button>
      </div>
    );

  if (setup)
    return (
      <form action={verify} className="form">
        <ol style={{ margin: 0, paddingLeft: 18 }}>
          <li>Mở ứng dụng xác thực trên điện thoại (Google Authenticator, Microsoft Authenticator…).</li>
          <li>Quét mã QR dưới đây (hoặc nhập khóa thủ công).</li>
          <li>Nhập mã 6 số ứng dụng hiển thị.</li>
        </ol>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={setup.qr} alt="Mã QR để thêm tài khoản ASIA LIMS vào ứng dụng xác thực" className="qr" />
        <div className="field"><span className="label">Khóa nhập thủ công</span><span className="mono" style={{ wordBreak: "break-all" }}>{setup.secret}</span></div>
        <div className="field"><label htmlFor="code">Mã 6 số</label><input id="code" name="code" className="inp mono" inputMode="numeric" autoComplete="one-time-code" required autoFocus /></div>
        {err && <p className="err" role="alert">{err}</p>}
        <div className="acts"><button className="btn pri" disabled={busy}>Xác nhận &amp; bật</button><button type="button" className="btn ghost" onClick={() => setSetup(null)}>Hủy</button></div>
      </form>
    );

  if (!enabled)
    return (
      <form action={start} className="form">
        <p style={{ margin: 0 }}>Khi đăng nhập, ngoài mật khẩu bạn nhập thêm mã 6 số thay đổi mỗi 30 giây trên điện thoại.</p>
        <div className="field"><label htmlFor="pw">Nhập mật khẩu hiện tại để bắt đầu</label><input id="pw" name="pw" type="password" className="inp" autoComplete="current-password" required /></div>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn pri" disabled={busy}>Bật xác thực 2 lớp</button>
      </form>
    );

  return (
    <div className="form">
      <p style={{ margin: 0 }}>Tài khoản đang được bảo vệ bằng xác thực 2 lớp.</p>
      <form action={regen} className="form">
        <div className="field"><label htmlFor="pw2">Mật khẩu hiện tại</label><input id="pw2" name="pw" type="password" className="inp" autoComplete="current-password" required /></div>
        {err && <p className="err" role="alert">{err}</p>}
        <div className="acts">
          <button className="btn" disabled={busy}>Tạo lại mã dự phòng</button>
          <button className="btn ghost" disabled={busy} formAction={disable} style={{ color: "var(--bad)" }}>Tắt xác thực 2 lớp</button>
        </div>
      </form>
    </div>
  );
}

export function ChangePassword() {
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(fd: FormData) {
    const n = String(fd.get("new"));
    if (n !== String(fd.get("again"))) return setMsg({ ok: false, t: "Hai lần nhập mật khẩu mới không khớp." });
    if (n.length < 10 || !/[a-zA-Z]/.test(n) || !/\d/.test(n)) return setMsg({ ok: false, t: "Mật khẩu mới cần ít nhất 10 ký tự, có cả chữ và số." });
    setBusy(true);
    const { error } = await authClient.changePassword({ currentPassword: String(fd.get("cur")), newPassword: n, revokeOtherSessions: true });
    setBusy(false);
    setMsg(error ? { ok: false, t: errText(error) } : { ok: true, t: "Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất." });
  }
  return (
    <form action={submit} className="form">
      <div className="field"><label htmlFor="cur">Mật khẩu hiện tại</label><input id="cur" name="cur" type="password" className="inp" autoComplete="current-password" required /></div>
      <div className="field"><label htmlFor="new">Mật khẩu mới</label><input id="new" name="new" type="password" className="inp" autoComplete="new-password" required /><span className="hint">Ít nhất 10 ký tự, có cả chữ và số.</span></div>
      <div className="field"><label htmlFor="again">Nhập lại mật khẩu mới</label><input id="again" name="again" type="password" className="inp" autoComplete="new-password" required /></div>
      {msg && <p className={msg.ok ? "okmsg" : "err"} role="status">{msg.t}</p>}
      <button className="btn pri" disabled={busy}>Đổi mật khẩu</button>
    </form>
  );
}
