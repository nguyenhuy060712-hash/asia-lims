import Link from "next/link";
import type { Access } from "@/lib/rbac-core";
import { stepTabs } from "@/lib/menu";

/** Thẻ trong trang của bước 2 (Thử nghiệm) và bước 4 (Trả kết quả và thu tiền) – cùng nguồn với menu (lib/menu.ts) */
export function StepTabs({ step, current, access }: { step: "thu" | "tra"; current: string; access: Access }) {
  const tabs = stepTabs(step, (p) => access.permissions.has(p));
  if (tabs.length < 2) return null;
  return (
    <nav className="tabs" aria-label={step === "thu" ? "Thử nghiệm" : "Trả kết quả và thu tiền"}>
      {tabs.map((t) => <Link key={t.href} href={t.href} aria-current={t.href === current ? "page" : undefined}>{t.label}</Link>)}
    </nav>
  );
}
