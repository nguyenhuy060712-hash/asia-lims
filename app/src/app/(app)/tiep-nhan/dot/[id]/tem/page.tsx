import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { intakeBatch, request } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { PrintButton } from "@/components/print-button";
import { LabelSheet } from "@/components/label-sheet";

export const metadata: Metadata = { title: "In tem cả lần nhận" };

async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("tiep_nhan.tao");
  const { id } = await params;
  const b = await db.query.intakeBatch.findFirst({ where: eq(intakeBatch.id, id) });
  if (!b) notFound();
  const reqs = await db.select({ id: request.id }).from(request).where(eq(request.batchId, id));
  return (
    <div className="page">
      <Crumb items={[["Phiếu yêu cầu", "/tiep-nhan"], [`Lần nhận ${b.code}`, `/tiep-nhan/dot/${id}`], ["In tem"]]} />
      <div className="phead no-print"><div className="t"><h1>Tem mẫu cả lần nhận · {b.code}</h1><p>Chỉ in tem của phiếu đã nhận mẫu. Khổ 50 × 30 mm, tắt lề, tỷ lệ 100 %.</p></div><div className="acts"><PrintButton /></div></div>
      <LabelSheet requestIds={reqs.map((r) => r.id)} />
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
