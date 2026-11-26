import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import type { Metadata } from "next";
import Link from "next/link";
import { requirePermission } from "@/lib/dal";
import { RoleForm } from "../role-form";

export const metadata: Metadata = { title: "Tạo vai trò" };

async function NewRolePageContent() {
  await requirePermission("he_thong.vai_tro");
  return (
    <div className="page">
      <div className="crumb"><Link href="/quan-tri/vai-tro">Vai trò &amp; phân quyền</Link> › Tạo mới</div>
      <div className="phead"><div className="t"><h1>Tạo vai trò</h1><p>Chọn các quyền cho vai trò mới. Có thể sửa lại bất cứ lúc nào.</p></div></div>
      <section className="card"><div className="card-b"><RoleForm r={null} /></div></section>
    </div>
  );
}

export default function NewRolePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <NewRolePageContent />
    </Suspense>
  );
}
