import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import type { Metadata } from "next";
import { requireUser } from "@/lib/dal";
import { ChangePassword, TwoFactorPanel } from "./security-forms";

export const metadata: Metadata = { title: "Bảo mật" };

async function SecurityPageContent({ searchParams }: { searchParams: Promise<{ batbuoc?: string }> }) {
  const u = await requireUser({ allowWithout2fa: true });
  const forced = (await searchParams).batbuoc === "1" && !u.twoFactorEnabled;
  return (
    <div className="page">
      <div className="crumb">Tài khoản › Bảo mật</div>
      <div className="phead">
        <div className="t"><h1>Bảo mật &amp; mật khẩu</h1><p>Xác thực 2 lớp bảo vệ tài khoản kể cả khi lộ mật khẩu.</p></div>
      </div>
      {(forced || (u.access.requires2fa && !u.twoFactorEnabled)) && (
        <div className="banner warn" role="alert">
          <div><b>Vai trò của bạn bắt buộc bật xác thực 2 lớp.</b> Bật xong mới dùng được các chức năng khác.</div>
        </div>
      )}
      <div className="grid g-2" style={{ alignItems: "start" }}>
        <section className="card">
          <div className="card-h"><h2>Xác thực 2 lớp</h2><span className={`r badge ${u.twoFactorEnabled ? "ok" : "warn"}`}>{u.twoFactorEnabled ? "✓ Đã bật" : "Chưa bật"}</span></div>
          <div className="card-b"><TwoFactorPanel enabled={u.twoFactorEnabled} /></div>
        </section>
        <section className="card">
          <div className="card-h"><h2>Đổi mật khẩu</h2></div>
          <div className="card-b"><ChangePassword /></div>
        </section>
      </div>
    </div>
  );
}

export default function SecurityPage(props: Parameters<typeof SecurityPageContent>[0]) {
  return (
    <Suspense fallback={<PageLoading />}>
      <SecurityPageContent {...props} />
    </Suspense>
  );
}
