import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // PGlite (PostgreSQL nhúng) và trình điều khiển pg chỉ chạy phía máy chủ
  serverExternalPackages: ["@electric-sql/pglite", "pg", "@react-pdf/renderer"],
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/", destination: "/viec", permanent: false },
      // Trang "Hôm nay" cũ (trước Tài liệu 09) → Việc của tôi; không còn "Của tôi / Cả phòng" nên bỏ ?ai=
      { source: "/hom-nay", destination: "/viec", permanent: false },
      // Tài liệu 12 – Đợt 1: trang cũ của tầng chỉ tiêu → danh sách mới (link cũ không hỏng)
      { source: "/bang-cong-viec", destination: "/cho-thu", permanent: false },
      { source: "/mau", destination: "/cho-thu", permanent: false },
      { source: "/phien-thu", destination: "/cho-thu", permanent: false },
      { source: "/ket-qua", destination: "/chi-tieu", permanent: false },
      // Đợt 3: một màn hình nhận mẫu (nhiều nhóm tự tách phiếu) thay cho Nhận cùng đợt
      { source: "/tiep-nhan/dot/moi", destination: "/tiep-nhan/moi", permanent: false },
      // Đợt 2: Mẫu lưu bỏ (ASIA ghi sổ ngoài)
      { source: "/mau-luu", destination: "/tra-ket-qua", permanent: false },
    ];
  },
  // Tiêu đề bảo mật cho mọi trang (rà soát B8). HSTS chỉ khi chạy chính thức sau HTTPS.
  async headers() {
    const h = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=()" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
    ];
    return [{ source: "/:path*", headers: h }];
  },
};

export default nextConfig;
