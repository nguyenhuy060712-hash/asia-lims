import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/dal";
import { cachedNotices, nowCount } from "@/lib/notify-cache";
import type { Permission } from "@/lib/permissions";
import { LAB_VIEW } from "@/lib/dal";
import { SideNav, type NavGroup } from "@/components/nav";
import { SignOutButton } from "@/components/sign-out";
import { QuickSearch } from "@/components/quick-search";
import { QrScan } from "@/components/qr-scan";
import { HelpButton } from "@/components/help-button";

/**
 * Khung ứng dụng – phần tĩnh (logo, khung) hiện ngay; menu theo quyền và tên người dùng
 * tải riêng theo phiên. Nội dung trang tự kiểm tra quyền trong vùng tải của trang.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      <input type="checkbox" id="navtoggle" className="navtoggle" aria-hidden="true" tabIndex={-1} />
      <header className="top">
        <label htmlFor="navtoggle" className="navbtn" aria-label="Mở menu">☰</label>
        <Link href="/viec" className="logo">
          <span className="logo-mark">AS</span>
          <span><b>ASIA LIMS</b><span>Phòng thí nghiệm VLXD</span></span>
        </Link>
        <QuickSearch />
        <QrScan />
        <div className="top-r">
          {process.env.NODE_ENV !== "production" && <span className="env-tag">Môi trường phát triển</span>}
          <Suspense fallback={null}>
            <Bell />
          </Suspense>
          <Suspense fallback={null}>
            <UserBadge />
          </Suspense>
          <Suspense fallback={<Link href="/huong-dan" className="btn ghost help-btn" aria-label="Hướng dẫn sử dụng">?</Link>}><HelpButton /></Suspense>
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
    <Link href="/viec" className="bell" aria-label={`${n} việc cần xử lý`} title="Việc cần xử lý">
      🔔{n > 0 && <span>{n > 99 ? "99+" : n}</span>}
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
  const has = (p: Permission) => u.access.permissions.has(p);
  // Menu 7 mục (Tài liệu 09 mục 10.1) – theo quyền, ai không có quyền thì không thấy mục đó
  const lab = LAB_VIEW.some(has);
  const board = has("thu_nghiem.nhap") || has("thu_nghiem.phan_cong") || has("ket_qua.soat_xet") || has("ket_qua.duyet") || has("tiep_nhan.tao");
  const groups: NavGroup[] = [
    { items: [{ href: "/viec", label: "Việc của tôi", count: await nowCount(u.id, u.access.permissions) }] },
    ...(lab ? [{
      title: "Phiếu yêu cầu",
      items: [
        { href: "/tiep-nhan", label: "Danh sách phiếu" },
        ...(has("tiep_nhan.tao") ? [{ href: "/tiep-nhan/moi", label: "Tạo phiếu" }, { href: "/tiep-nhan/dot/moi", label: "Nhận cùng đợt" }] : []),
      ],
    }] : []),
    ...(board ? [{
      title: "Bảng công việc",
      items: [
        { href: "/bang-cong-viec", label: "Bảng công việc" },
        ...(has("ket_qua.soat_xet") || has("ket_qua.duyet") ? [{ href: has("ket_qua.soat_xet") ? "/soat-xet" : "/duyet", label: "Kiểm và duyệt", also: ["/soat-xet", "/duyet"] }] : []),
        ...(has("thu_nghiem.thue_ngoai") ? [{ href: "/thau-phu", label: "Thuê ngoài" }] : []),
      ],
    }] : []),
    {
      title: "Tra cứu",
      items: [
        { href: "/tra-cuu", label: "Mẫu và phiếu kết quả" },
        ...(board ? [{ href: "/mau", label: "Danh sách việc" }] : []),
        ...(has("thu_nghiem.nhap") ? [{ href: "/phien-thu", label: "Mẻ thử" }] : []),
        ...(has("tiep_nhan.tao") ? [{ href: "/mau-luu", label: "Mẫu lưu" }] : []),
        ...(has("tai_chinh.cong_no") ? [{ href: "/cong-no", label: "Công nợ" }] : []),
      ],
    },
    ...(has("danh_muc.khach_hang.xem") || has("danh_muc.chi_tieu.xem") || has("danh_muc.thiet_bi.xem")
      ? [{
          title: "Danh mục",
          items: [
            ...(has("danh_muc.khach_hang.xem") ? [{ href: "/danh-muc/khach-hang", label: "Khách hàng" }] : []),
            ...(has("danh_muc.chi_tieu.xem") ? [{ href: "/danh-muc/chi-tieu", label: "Chỉ tiêu và giá" }] : []),
            ...(has("danh_muc.thiet_bi.xem") ? [{ href: "/danh-muc/thiet-bi", label: "Thiết bị" }, { href: "/danh-muc/phong", label: "Phòng thử nghiệm" }] : []),
            ...(has("danh_muc.chi_tieu.xem") ? [{ href: "/danh-muc/thau-phu", label: "Thầu phụ" }, { href: "/danh-muc/tieu-chuan", label: "Văn bản" }] : []),
          ],
        }]
      : []),
    ...(has("cau_hinh.xem") || has("chat_luong.bao_khong_phu_hop") || has("cau_hinh.sua_bang") || has("ket_qua.duyet") || has("chat_luong.hau_kiem")
      ? [{
          title: "Chất lượng và kỹ thuật",
          items: [
            ...(has("cau_hinh.xem") ? [{ href: "/cau-hinh", label: "Cấu hình phép thử" }, { href: "/cau-hinh/xac-minh", label: "Sổ xác minh" }] : []),
            ...(has("cau_hinh.sua_bang") || has("ket_qua.duyet") ? [{ href: "/chat-luong/truy-vet", label: "Truy vết" }] : []),
            ...(has("chat_luong.bao_khong_phu_hop") ? [{ href: "/chat-luong/khong-phu-hop", label: "Sự không phù hợp" }] : []),
            ...(has("chat_luong.hau_kiem") ? [{ href: "/chat-luong/hau-kiem", label: "Hậu kiểm" }] : []),
            ...(has("ket_qua.duyet") || has("cau_hinh.sua_bang") ? [{ href: "/chat-luong/bao-cao-nam", label: "Báo cáo năm (Sở XD)" }] : []),
          ],
        }]
      : []),
    ...(has("he_thong.nguoi_dung") || has("he_thong.vai_tro") || has("he_thong.uy_quyen") || has("he_thong.nhat_ky") || has("ket_qua.duyet") || has("ket_qua.cap_lam_tron")
      ? [{
          title: "Quản trị",
          items: [
            ...(has("he_thong.nguoi_dung") ? [{ href: "/quan-tri/nguoi-dung", label: "Người dùng" }] : []),
            ...(has("he_thong.vai_tro") ? [{ href: "/quan-tri/vai-tro", label: "Vai trò" }] : []),
            ...(has("he_thong.uy_quyen") ? [{ href: "/quan-tri/uy-quyen", label: "Ủy quyền" }] : []),
            ...(has("he_thong.nguoi_dung") || has("ket_qua.duyet") ? [{ href: "/quan-tri/cau-hinh-chung", label: "Cấu hình chung" }] : []),
            ...(has("ket_qua.cap_lam_tron") ? [{ href: "/quan-tri/lam-tron", label: "Làm trọn quy trình" }] : []),
            ...(has("he_thong.nhat_ky") ? [{ href: "/quan-tri/nhat-ky", label: "Nhật ký" }] : []),
          ],
        }]
      : []),
  ];
  return <SideNav groups={groups} />;
}
