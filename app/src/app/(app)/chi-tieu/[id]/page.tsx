import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, asc, eq, ne } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, configVersion, request, testSession, user } from "@/db/schema";
import { LAB_VIEW, requireAnyPermission } from "@/lib/dal";
import { todayVN } from "@/lib/lab-core";
import { TASK_STEPS, taskStepIndex } from "@/lib/workbench-core";
import type { FormSpec } from "@/engine/types";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { DueTag, RecordHead, RelatedCard } from "@/components/record";
import { TaskTag } from "@/components/workbench-ui";
import { PrimaryHotkey } from "@/components/wb-client";
import { TaskBody, loadTask } from "../../tiep-nhan/[id]/task-drawer";

export const metadata: Metadata = { title: "Chỉ tiêu" };

/**
 * TRANG CHỈ TIÊU (Tài liệu 12 – khuôn chung): một chỉ tiêu của một mẫu. Thanh 4 bước Chờ thử → Có kết quả → Đã kiểm → Đã phát hành,
 * nút đúng bước, nút đếm đi lên Mẫu / Phiếu, mẻ thử, các lần thử khác. Mọi lối vào (danh sách, quét tem, phiếu, mẫu) đều tới đây.
 */
async function Content({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireAnyPermission(LAB_VIEW);
  const { id } = await params;
  const a = await loadTask(id);
  if (!a) notFound();
  const today = todayVN();
  const r = await db.query.request.findFirst({ where: eq(request.id, a.sample.requestId), with: { customer: { columns: { name: true } } } });
  const form = a.formConfigId ? await db.query.configVersion.findFirst({ where: eq(configVersion.id, a.formConfigId), columns: { content: true } }) : null;
  const spec = form?.content as FormSpec | undefined;
  const sess = a.sessionId ? await db.query.testSession.findFirst({ where: eq(testSession.id, a.sessionId), columns: { id: true, code: true } }) : null;
  const others = await db.select({ id: assignment.id, attempt: assignment.attempt, status: assignment.status }).from(assignment)
    .where(and(eq(assignment.sampleId, a.sampleId), eq(assignment.parameterId, a.parameterId), ne(assignment.id, a.id))).orderBy(asc(assignment.attempt));
  const staff = await db.select({ id: user.id, name: user.name }).from(user).where(eq(user.active, true)).orderBy(asc(user.name));
  const open = !["da_soat_xet", "da_phat_hanh", "huy", "thu_lai"].includes(a.status) && !a.pause;

  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <PrimaryHotkey />
      <Crumb items={[["Phiếu yêu cầu", "/tiep-nhan"], [r?.no ?? "Phiếu", `/tiep-nhan/${a.sample.requestId}?the=tien-do`], [a.sample.code ?? "Mẫu", `/mau/${a.sampleId}`], [a.parameter.name]]} />
      <RecordHead
        kind="chi_tieu" eyebrow={<>Chỉ tiêu · <span className="mono">{a.sample.code}</span></>}
        title={a.parameter.name}
        tags={<><TaskTag a={a} today={today} />{a.priority === "gap" && <span className="st t-red"><b aria-hidden="true">!</b>Gấp</span>}{a.attempt > 1 && <span className="st t-red"><b aria-hidden="true">⚠</b>Lần thử {a.attempt}</span>}</>}
        facts={[
          { label: "Khách hàng", value: r?.customer.name ?? "—" },
          { label: "Tiêu chuẩn / mã chỉ tiêu", value: spec?.standard ?? a.parameter.code },
          { label: "Hạn", value: (a.dueOn ?? a.expectedOn) ? <DueTag date={a.dueOn ?? a.expectedOn} today={today} open={open} /> : "—" },
        ]}
        steps={TASK_STEPS} current={taskStepIndex(a.status)} stepLabel="Bước của chỉ tiêu"
      />
      <div className="wb">
        <section className="card card-b stack-12">
          <TaskBody a={a} u={u} staff={staff} groupNo={r?.groupNo ?? 0} />
        </section>
        <aside><RelatedCard items={[
          { up: true, kind: "phieu", label: `Phiếu ${r?.no ?? ""}`, href: `/tiep-nhan/${a.sample.requestId}?the=tien-do` },
          { up: true, kind: "mau", label: `Mẫu ${a.sample.code ?? ""}`, href: `/mau/${a.sampleId}` },
          ...(sess ? [{ icon: "may" as const, label: `Mẻ thử ${sess.code}`, href: `/phien-thu/${sess.id}` }] : []),
          ...others.map((o) => ({ kind: "chi_tieu" as const, icon: "chi_tieu" as const, label: `Lần thử ${o.attempt}${o.status === "thu_lai" ? " (không dùng)" : ""}`, href: `/chi-tieu/${o.id}` })),
          { icon: "nhat_ky", label: "Lịch sử số liệu, nhật ký", href: `/mau/${a.sampleId}#nhat-ky` },
        ]} /></aside>
      </div>
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
