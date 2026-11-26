import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Phông được Next.js tự lưu trên máy chủ (không phụ thuộc Google khi chạy)
const inter = Inter({ subsets: ["latin", "vietnamese"], variable: "--f-ui", display: "swap" });
const head = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["500", "600", "700"], variable: "--f-head", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "vietnamese"], variable: "--f-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ASIA LIMS", template: "%s · ASIA LIMS" },
  description: "Phần mềm quản lý phòng thí nghiệm vật liệu xây dựng – Công ty ASIA",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`${inter.variable} ${head.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
