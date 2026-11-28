"use client";

import { usePathname } from "next/navigation";
import { helpSectionFor } from "@/lib/help";

/** Nút "?" trên thanh trên: mở trang Hướng dẫn đúng phần của màn hình đang xem (Tài liệu 09 mục 10.1) */
export function HelpButton() {
  const path = usePathname();
  const id = helpSectionFor(path);
  // Thẻ <a> thường (tải lại trang) để trình duyệt cuộn đúng phần và tô viền phần đó (:target)
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a href={`/huong-dan#${id}`} className="btn ghost help-btn" aria-label="Hướng dẫn cho màn hình này" title="Hướng dẫn cho màn hình này">?</a>
  );
}
