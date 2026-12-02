"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type { NavGroup, NavItem } from "@/lib/menu";
import { Icon } from "./icons";

export type { NavGroup, NavItem };

/**
 * Menu theo quy trình – danh sách mục do máy chủ lọc theo quyền (lib/menu.ts), ở đây chỉ đánh dấu mục đang mở.
 * Các nhóm `fold` (Chất lượng, Kỹ thuật, Danh mục, Quản trị) gom vào khối "Quản lý" thu gọn, tự mở khi đang ở trang bên trong.
 */
export function SideNav({ groups }: { groups: NavGroup[] }) {
  const path = usePathname();
  // Điện thoại: đóng menu sau khi chuyển trang
  useEffect(() => {
    const t = document.getElementById("navtoggle") as HTMLInputElement | null;
    if (t) t.checked = false;
  }, [path]);
  // Mục khớp dài nhất được đánh dấu (ví dụ /cau-hinh/xac-minh không làm sáng cả /cau-hinh)
  const match = (h: string) => path === h || path.startsWith(h + "/");
  const active = groups.flatMap((g) => g.items).flatMap((i) => [i.href, ...(i.also ?? [])].filter(match).map((h) => ({ href: i.href, len: h.length }))).sort((a, b) => b.len - a.len)[0]?.href;
  const item = (it: NavItem) => (
    <Link key={it.href} href={it.href} className="nav" aria-current={it.href === active ? "page" : undefined}>
      {it.label}
      {!!it.count && <span className="nav-n" aria-label={`${it.count} việc cần làm ngay`}>{it.count > 99 ? "99+" : it.count}</span>}
    </Link>
  );
  const main = groups.filter((g) => !g.fold);
  const fold = groups.filter((g) => g.fold);
  const foldOpen = fold.some((g) => g.items.some((i) => i.href === active));
  return (
    <>
      {main.map((g, gi) => (
        <div key={gi} style={{ display: "contents" }}>
          {g.title ? <div className="navgrp eyebrow">{g.title}</div> : gi > 0 && <div className="navsep" aria-hidden="true" />}
          {g.items.map(item)}
        </div>
      ))}
      {fold.length > 0 && (
        // key theo trạng thái để khối tự mở khi chuyển vào một trang quản lý
        <details className="navfold" open={foldOpen || undefined} key={foldOpen ? "o" : "c"}>
          <summary className="nav">Quản lý<Icon name="phai" size={16} /></summary>
          {fold.map((g) => (
            <div key={g.title} style={{ display: "contents" }}>
              <div className="navgrp eyebrow">{g.title}</div>
              {g.items.map(item)}
            </div>
          ))}
        </details>
      )}
    </>
  );
}
