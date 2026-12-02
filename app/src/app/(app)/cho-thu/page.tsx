import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LAB_VIEW, requireAnyPermission } from "@/lib/dal";
import { ObjIcon } from "@/components/icons";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { TaskListView, type TaskSP } from "@/components/task-list-view";
import { startBatchAction } from "../phien-thu/actions";

export const metadata: Metadata = { title: "Chờ thử" };

/** 2 · Chờ thử (Tài liệu 12): mọi chỉ tiêu chưa có kết quả – ai rảnh thì làm; tick 1 hoặc nhiều mẫu cùng phép thử → Nhập kết quả */
async function Content({ searchParams }: { searchParams: Promise<TaskSP> }) {
  const u = await requireAnyPermission(LAB_VIEW);
  const sp = await searchParams;
  const canEnter = u.access.permissions.has("thu_nghiem.nhap");
  return (
    <div className="page">
      <Crumb items={[["2 · Chờ thử"]]} />
      <TaskListView mode="cho_thu" base="/cho-thu" list="cho_thu" sp={sp} u={u}
        actions={canEnter ? [{ label: "Nhập kết quả ▶", action: startBatchAction, field: "assignmentId", pri: true, hint: "Chọn các mẫu cùng một phép thử – nhập trên một màn hình." }] : []}
        intro={
          <div className="phead">
        <ObjIcon kind="chi_tieu" />
            <div className="t"><h1>Chờ thử</h1><p>Chỉ tiêu chưa có kết quả, Gấp và hạn sớm lên đầu. Ai rảnh thì làm: tick một hoặc nhiều mẫu cùng phép thử rồi bấm Nhập kết quả. Bước chuẩn bị (sấy, ngâm, dưỡng hộ) chỉ cần ghi lại khi nhập.</p></div>
            <div className="acts">
              {sp.pt && !sp.pt.startsWith("p:") && <Link className="btn" href={`/phien-thu/giay?pt=${encodeURIComponent(sp.pt)}`}>In phiếu ghi giấy</Link>}
              {u.access.permissions.has("thu_nghiem.thue_ngoai") && <Link className="btn" href="/thau-phu">Thuê ngoài</Link>}
            </div>
          </div>
        } />
    </div>
  );
}

export default function Page(props: { searchParams: Promise<TaskSP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
