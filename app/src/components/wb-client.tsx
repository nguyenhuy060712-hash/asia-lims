"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Esc đóng khung bên (Tài liệu 09 mục 12 – phím tắt) */
export function DrawerKeys({ closeHref }: { closeHref: string }) {
  const router = useRouter();
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === "Escape") router.push(closeHref, { scroll: false }); };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [closeHref, router]);
  return null;
}

/** Ctrl+Enter = bấm nút chính của màn hình (phần tử có data-primary) */
export function PrimaryHotkey() {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        // Khung bên đang mở là "màn hình" hiện tại → ưu tiên nút chính trong khung
        const el = (document.querySelector(".drawer") ?? document).querySelector<HTMLElement>("[data-primary]");
        if (el) { e.preventDefault(); el.click(); }
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  return null;
}
