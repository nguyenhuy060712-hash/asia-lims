import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Chữ giao diện dùng phông hệ thống như SLDS 2 Cosmos (Windows: Segoe UI) – khai báo ở globals.css; JetBrains Mono chỉ còn cho tem và mã dự phòng
const mono = JetBrains_Mono({ subsets: ["latin", "vietnamese"], variable: "--f-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ASIA LIMS", template: "%s · ASIA LIMS" },
  description: "Phần mềm quản lý phòng thí nghiệm vật liệu xây dựng – Công ty ASIA",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
