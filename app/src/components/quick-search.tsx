"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./icons";

/** Ô tìm nhanh trên đầu trang – Ctrl+K (⌘K) để nhảy tới; Enter: gõ đúng một mã (mẫu, tem, phiếu, đợt) thì mở thẳng hồ sơ, không thì mở Tra cứu */
export function QuickSearch() {
  const ref = useRef<HTMLInputElement>(null);
  const router = useRouter();
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ref.current?.focus(); ref.current?.select(); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  return (
    <form role="search" className="qs" onSubmit={(e) => { e.preventDefault(); const q = ref.current?.value.trim(); if (q) router.push(`/tra-cuu?q=${encodeURIComponent(q)}&nhay=1`); }}>
      <Icon name="tim" size={16} /><input ref={ref} aria-label="Tìm nhanh mẫu, phiếu, khách hàng, số điện thoại" placeholder="Tìm mã mẫu, số tem, số phiếu, khách, số điện thoại… (Ctrl+K)" />
    </form>
  );
}
