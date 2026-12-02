import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment } from "@/db/schema";
import { LAB_VIEW, requireAnyPermission } from "@/lib/dal";
import { todayVN } from "@/lib/lab-core";
import { grantActive, grantsOf } from "@/lib/workflow-core";
import { ObjIcon } from "@/components/icons";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { TaskListView, type TaskSP } from "@/components/task-list-view";
import { checkAction } from "../ket-qua/workflow-actions";

export const metadata: Metadata = { title: "Chờ kiểm" };

/**
 * 3 · Chờ kiểm (Tài liệu 12): kiểm TỪNG chỉ tiêu ngay khi có kết quả, cũ nhất lên đầu; tick → Kiểm.
 * Sai thì mở chỉ tiêu → Trả lại / Yêu cầu thử lại. Người kiểm ≠ người nhập (máy chủ chặn).
 */
async function Content({ searchParams }: { searchParams: Promise<TaskSP> }) {
  const u = await requireAnyPermission(LAB_VIEW);
  const sp = await searchParams;
  const canCheck = u.access.permissions.has("ket_qua.soat_xet");
  // Người có quyền "Làm trọn quy trình": việc chính mình thử → Tự kiểm và phát hành (màn hình riêng)
  const grant = canCheck && u.access.permissions.has("ket_qua.duyet") && (await grantsOf(db, u.id)).some((g) => grantActive(g, todayVN()));
  const own = grant ? await db.selectDistinct({ s: assignment.sampleId }).from(assignment).where(and(eq(assignment.status, "da_nhap"), eq(assignment.enteredBy, u.id), isNull(assignment.pause))) : [];
  return (
    <div className="page">
      <Crumb items={[["3 · Chờ kiểm"]]} />
      <TaskListView mode="cho_kiem" base="/cho-kiem" list="cho_kiem" sp={sp} u={u}
        actions={canCheck ? [{ label: "Kiểm ✓", action: checkAction, field: "assignmentId", pri: true, extra: <label className="check sm"><input type="checkbox" name="ack" /> Đã xem các cảnh báo</label>, hint: "Việc bạn tự nhập sẽ bị chặn – cần người khác kiểm." }] : []}
        intro={<>
          <div className="phead">
        <ObjIcon kind="chi_tieu" />
            <div className="t"><h1>Chờ kiểm</h1><p>Kết quả đã nhập, cũ nhất lên đầu – kết quả cạnh mức yêu cầu. Đúng thì tick rồi bấm Kiểm; sai thì bấm vào chỉ tiêu để Trả lại hoặc Yêu cầu thử lại. Người kiểm phải khác người nhập.</p></div>
          </div>
          {own.length > 0 && <div className="banner info"><span>{own.length} mẫu có việc bạn tự thử – bạn có quyền “Làm trọn quy trình”: <Link href={`/soat-xet?chi=${own.map((x) => x.s).join(",")}`}>Tự kiểm và phát hành…</Link></span></div>}
        </>} />
    </div>
  );
}

export default function Page(props: { searchParams: Promise<TaskSP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
