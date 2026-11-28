import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { request } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { PrintButton } from "@/components/print-button";
import { LabelSheet } from "@/components/label-sheet";

export const metadata: Metadata = { title: "In tem mẫu" };

/**
 * Tem 50 × 30 mm (Tài liệu 03 mục 15.2): QR + mã mẫu + loại ngắn + phân viên + ngày nhận.
 * Không in tên khách. Dán lên túi/khay; số viên viết bằng bút sơn chịu nhiệt theo "mã ngắn".
 */
async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("tiep_nhan.tao");
  const { id } = await params;
  const r = await db.query.request.findFirst({ where: eq(request.id, id) });
  if (!r || !r.no) notFound();
  return (
    <div className="page">
      <Crumb items={[["Phiếu yêu cầu", "/tiep-nhan"], [r.no, `/tiep-nhan/${r.id}`], ["In tem"]]} />
      <div className="phead no-print">
        <div className="t"><h1>Tem mẫu · {r.no}</h1><p>Khổ 50 × 30 mm. Chọn máy in tem trong hộp thoại in, tắt lề, tỷ lệ 100 %. Viết “mã ngắn” lên từng viên bằng bút sơn chịu nhiệt (tem giấy không chịu được sấy/ngâm).</p></div>
        <div className="acts"><PrintButton /></div>
      </div>
      <LabelSheet requestIds={[r.id]} />
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
