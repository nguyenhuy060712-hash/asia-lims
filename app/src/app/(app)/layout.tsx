import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/dal";
import { cachedNotices, nowCount } from "@/lib/notify-cache";
import { buildMenu } from "@/lib/menu";
import { SideNav } from "@/components/nav";
import { SignOutButton } from "@/components/sign-out";
import { QuickSearch } from "@/components/quick-search";
import { QrScan } from "@/components/qr-scan";
import { HelpButton } from "@/components/help-button";
import { Icon } from "@/components/icons";

/**
 * Khung ứng dụng – phần tĩnh (logo, khung) hiện ngay; menu theo quyền và tên người dùng
 * tải riêng theo phiên. Nội dung trang tự kiểm tra quyền trong vùng tải của trang.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      <input type="checkbox" id="navtoggle" className="navtoggle" aria-hidden="true" tabIndex={-1} />
      <header className="top">
        <label htmlFor="navtoggle" className="icon-btn navbtn" aria-label="Mở menu"><Icon name="menu" size={20} /></label>
        <Link href="/viec" className="logo">
          <span className="logo-mark">AS</span>
          <span><b>ASIA LIMS</b><small>Phòng thí nghiệm VLXD</small></span>
        </Link>
        <QuickSearch />
        <div className="top-r">
          {process.env.NODE_ENV !== "production" && <span className="env-tag">Môi trường phát triển</span>}
          <QrScan />
          <Suspense fallback={null}>
            <Bell />
          </Suspense>
          <Suspense fallback={<Link href="/huong-dan" className="icon-btn" aria-label="Hướng dẫn sử dụng"><Icon name="hoi" size={20} /></Link>}><HelpButton /></Suspense>
          <Suspense fallback={null}>
            <UserBadge />
          </Suspense>
          <SignOutButton />
        </div>
      </header>
      <nav className="side" aria-label="Điều hướng chính">
        <Suspense fallback={<span className="nav muted">Đang tải menu…</span>}>
          <UserNav />
        </Suspense>
      </nav>
      <main className="main">{children}</main>
    </div>
  );
}

/** Chuông: tổng số việc cần xử lý theo vai trò – bấm tới danh sách việc */
async function Bell() {
  const u = await getCurrentUser();
  if (!u) return null;
  const n = (await cachedNotices(u.id, u.access.permissions)).filter((x) => x.level !== "info").reduce((t, x) => t + x.count, 0);
  return (
    <Link href="/viec" className="icon-btn" aria-label={`${n} việc cần xử lý`} title="Việc cần xử lý">
      <Icon name="chuong" size={20} />{n > 0 && <span className="n">{n > 99 ? "99+" : n}</span>}
    </Link>
  );
}

async function UserBadge() {
  const u = await getCurrentUser();
  if (!u) return null;
  const initials = u.name.split(/\s+/).filter(Boolean).slice(-2).map((w) => w[0]).join("").toUpperCase();
  return (
    <Link href="/bao-mat" className="who" title="Tài khoản: bảo mật và mật khẩu">
      <i aria-hidden="true">{initials}</i>
      <div><b>{u.name}</b><small>{u.access.roles[0]?.name ?? "Chưa có vai trò"}</small></div>
    </Link>
  );
}

async function UserNav() {
  const u = await getCurrentUser();
  if (!u) redirect("/dang-nhap");
  // Menu theo quy trình (Tài liệu 09 mục 10.1) – lib/menu.ts; ai không có quyền thì không thấy mục đó
  const groups = buildMenu((p) => u.access.permissions.has(p), await nowCount(u.id, u.access.permissions));
  return <SideNav groups={groups} />;
}
