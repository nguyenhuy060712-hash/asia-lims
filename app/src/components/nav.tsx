"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string; soon?: string };
export type NavGroup = { title?: string; items: NavItem[] };

/** Menu theo vai trò – danh sách mục do máy chủ lọc theo quyền, ở đây chỉ đánh dấu mục đang mở */
export function SideNav({ groups }: { groups: NavGroup[] }) {
  const path = usePathname();
  // Điện thoại: đóng menu sau khi chuyển trang
  useEffect(() => {
    const t = document.getElementById("navtoggle") as HTMLInputElement | null;
    if (t) t.checked = false;
  }, [path]);
  // Mục khớp dài nhất được đánh dấu (ví dụ /cau-hinh/xac-minh không làm sáng cả /cau-hinh)
  const active = groups.flatMap((g) => g.items).map((i) => i.href).filter((h) => path === h || path.startsWith(h + "/")).sort((a, b) => b.length - a.length)[0];
  return (
    <>
      {groups.map((g, gi) => (
        <div key={gi} style={{ display: "contents" }}>
          {g.title && <div className="navgrp eyebrow">{g.title}</div>}
          {g.items.map((it) =>
            it.soon ? (
              <span key={it.href} className="nav soon" title={`Sẽ có ở ${it.soon}`}>
                {it.label}
                <span className="tag">{it.soon}</span>
              </span>
            ) : (
              <Link key={it.href} href={it.href} className="nav" aria-current={it.href === active ? "page" : undefined}>
                {it.label}
              </Link>
            ),
          )}
        </div>
      ))}
    </>
  );
}
