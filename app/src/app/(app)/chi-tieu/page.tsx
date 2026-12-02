import { Suspense } from "react";
import type { Metadata } from "next";
import { LAB_VIEW, requireAnyPermission } from "@/lib/dal";
import { ObjIcon } from "@/components/icons";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { TaskListView, type TaskSP } from "@/components/task-list-view";
import { LookupTabs } from "@/components/step-tabs";

export const metadata: Metadata = { title: "Tra cứu chỉ tiêu" };

/** Tra cứu chỉ tiêu (Tài liệu 12): mọi chỉ tiêu ở mọi bước, lọc theo bước, phép thử, tìm – thay thẻ "Kết quả" cũ */
async function Content({ searchParams }: { searchParams: Promise<TaskSP> }) {
  const u = await requireAnyPermission(LAB_VIEW);
  const sp = await searchParams;
  return (
    <div className="page">
      <Crumb items={[["Tra cứu", "/tra-cuu"], ["Chỉ tiêu"]]} />
      <TaskListView mode="tat_ca" base="/chi-tieu" list="chi_tieu" sp={sp} u={u} actions={[]}
        intro={<><div className="phead">
        <ObjIcon kind="chi_tieu" /><div className="t"><h1>Tra cứu</h1><p>Mọi chỉ tiêu của mọi mẫu, mới nhất lên đầu. Lọc theo bước (chờ thử, có kết quả, đã kiểm, đã phát hành…), theo phép thử hoặc gõ tìm; bấm một dòng để xem chi tiết.</p></div></div><LookupTabs current="chi_tieu" /></>} />
    </div>
  );
}

export default function Page(props: { searchParams: Promise<TaskSP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
