import { Suspense } from "react";
import type { Metadata } from "next";
import { requirePermission } from "@/lib/dal";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { CustomerForm } from "../customer-form";

export const metadata: Metadata = { title: "Thêm khách hàng" };

async function Content() {
  await requirePermission("danh_muc.khach_hang");
  return (
    <div className="page">
      <Crumb items={[["Danh mục"], ["Khách hàng", "/danh-muc/khach-hang"], ["Thêm mới"]]} />
      <div className="phead"><div className="t"><h1>Thêm khách hàng</h1></div></div>
      <section className="card" style={{ maxWidth: 980 }}><div className="card-b"><CustomerForm c={null} /></div></section>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
