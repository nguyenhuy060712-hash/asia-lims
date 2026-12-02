"use client";

import { usePathname } from "next/navigation";
import { helpSectionFor } from "@/lib/help";
import { Icon } from "./icons";

/** Nút "?" trên thanh trên: mở trang Hướng dẫn đúng phần của màn hình đang xem (Tài liệu 09 mục 10.1) */
export function HelpButton() {
  const path = usePathname();
  const id = helpSectionFor(path);
  // Thẻ <a> thường (tải lại trang) để trình duyệt cuộn đúng phần và tô viền phần đó (:target)
  return (
    <a href={`/huong-dan#${id}`} className="icon-btn" aria-label="Hướng dẫn cho màn hình này" title="Hướng dẫn cho màn hình này"><Icon name="hoi" size={20} /></a>
  );
}
