import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import type { Metadata } from "next";
import { requireUser } from "@/lib/dal";
import { ChangePassword, TwoFactorPanel } from "./security-forms";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { appMeta } from "@/db/schema";
import { signatureKey } from "@/lib/report-core";
import { ActionForm } from "@/components/action-form";
import { uploadSignatureAction } from "../quan-tri/cau-hinh-chung/actions";

export const metadata: Metadata = { title: "Bảo mật" };

async function SecurityPageContent({ searchParams }: { searchParams: Promise<{ batbuoc?: string }> }) {
  const u = await requireUser({ allowWithout2fa: true });
  const forced = (await searchParams).batbuoc === "1" && !u.twoFactorEnabled;
  const hasSig = !!(await db.query.appMeta.findFirst({ where: eq(appMeta.key, signatureKey(u.id)) }));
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
        <section className="card">
          <div className="card-h"><h2>Ảnh chữ ký</h2><span className="r sm muted">dùng khi công ty bật in chữ ký trên phiếu</span></div>
          <div className="card-b" style={{ display: "grid", gap: 10 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {hasSig ? <img src="/api/anh/chu-ky" alt="Chữ ký hiện tại" style={{ height: 70, maxWidth: 260, objectFit: "contain", border: "1px solid var(--line)", borderRadius: 6, background: "#fff", padding: 4 }} /> : <span className="sm muted">Chưa có ảnh chữ ký.</span>}
            <ActionForm action={uploadSignatureAction} className="acts">
              <input name="file" type="file" accept="image/png,image/jpeg" aria-label="Chọn ảnh chữ ký" className="inp" style={{ paddingTop: 6, width: 260 }} required />
              <button type="submit" className="btn">Tải lên</button>
            </ActionForm>
            <span className="hint">Ký trên giấy trắng, chụp thẳng, cắt sát; PNG nền trong suốt là đẹp nhất. Chỉ bạn xem được ảnh này.</span>
          </div>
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
