import Link from "next/link";
import type { Access } from "@/lib/rbac-core";
import { stepTabs } from "@/lib/menu";

/** Thẻ trong trang của bước 5 (Trả kết quả và thu tiền) – cùng nguồn với menu (lib/menu.ts) */
export function StepTabs({ step, current, access }: { step: "tra"; current: string; access: Access }) {
  const tabs = stepTabs(step, (p) => access.permissions.has(p));
  if (tabs.length < 2) return null;
  return (
    <nav className="tabs" aria-label="Trả kết quả và thu tiền">
      {tabs.map((t) => <Link key={t.href} href={t.href} aria-current={t.href === current ? "page" : undefined}>{t.label}</Link>)}
    </nav>
  );
}

/** Tra cứu có hai thẻ: Mẫu (tra cứu theo mẫu, xuất Excel) · Chỉ tiêu (mọi chỉ tiêu ở mọi bước) – Tài liệu 12 */
export function LookupTabs({ current }: { current: "mau" | "chi_tieu" }) {
  return (
    <nav className="tabs" aria-label="Tra cứu">
      <Link href="/tra-cuu" aria-current={current === "mau" ? "page" : undefined}>Mẫu</Link>
      <Link href="/chi-tieu" aria-current={current === "chi_tieu" ? "page" : undefined}>Chỉ tiêu</Link>
    </nav>
  );
}
