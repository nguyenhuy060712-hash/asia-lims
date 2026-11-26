import { Suspense } from "react";
import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { db } from "@/db/client";
import { room } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { EquipmentForm } from "../equipment-form";

export const metadata: Metadata = { title: "Thêm thiết bị" };

async function Content() {
  await requirePermission("danh_muc.thiet_bi");
  const rooms = await db.select({ id: room.id, name: room.name }).from(room).orderBy(asc(room.code));
  return (
    <div className="page">
      <Crumb items={[["Danh mục"], ["Thiết bị & hiệu chuẩn", "/danh-muc/thiet-bi"], ["Thêm mới"]]} />
      <div className="phead"><div className="t"><h1>Thêm thiết bị</h1><p>Sau khi tạo, nhập hồ sơ hiệu chuẩn/kiểm định gần nhất để thiết bị được phép dùng.</p></div></div>
      <section className="card" style={{ maxWidth: 980 }}><div className="card-b"><EquipmentForm e={null} rooms={rooms} /></div></section>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
