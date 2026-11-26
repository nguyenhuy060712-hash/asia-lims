import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // PGlite (PostgreSQL nhúng) và trình điều khiển pg chỉ chạy phía máy chủ
  serverExternalPackages: ["@electric-sql/pglite", "pg", "@react-pdf/renderer"],
  poweredByHeader: false,
  async redirects() {
    return [{ source: "/", destination: "/tong-quan", permanent: false }];
  },
};

export default nextConfig;
