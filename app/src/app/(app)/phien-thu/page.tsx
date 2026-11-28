import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, testSession, user } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { PageLoading } from "@/components/page-loading";
import { StepTabs } from "@/components/step-tabs";
import { Crumb, Empty } from "@/components/catalog-ui";

export const metadata: Metadata = { title: "Mẻ thử" };

async function Content() {
  const u = await requirePermission("thu_nghiem.nhap");
  const rows = await db
    .select({ s: testSession, tech: user.name, n: sql<number>`(select count(*) from ${assignment} where ${assignment.sessionId} = ${testSession.id})` })
    .from(testSession).leftJoin(user, eq(user.id, testSession.technicianId)).orderBy(desc(testSession.startedAt)).limit(100);
  return (
    <div className="page">
      <Crumb items={[["Thử nghiệm"], ["Mẻ thử"]]} />
      <div className="phead"><div className="t"><h1>Mẻ thử</h1><p>Mỗi mẻ là các việc cùng phép thử thử cùng lúc: ghi thiết bị, môi trường, số đo gốc. Mẻ tự tạo khi bấm “Thử cùng lúc” ở Việc của tôi.</p></div><div className="acts"><Link className="btn pri" href="/viec">Việc của tôi →</Link></div></div>
      <StepTabs step="thu" current="/phien-thu" access={u.access} />
      <section className="card tbl-wrap">
        {rows.length === 0 ? <Empty>Chưa có mẻ thử.</Empty> : (
          <table>
            <thead><tr><th>Số phiên</th><th>Phép thử</th><th>Thử nghiệm viên</th><th className="num">Mẫu</th><th>Cách nhập</th><th>Bắt đầu</th><th>Trạng thái</th></tr></thead>
            <tbody>{rows.map(({ s, tech, n }) => (
              <tr key={s.id}>
                <td className="mono"><Link href={`/phien-thu/${s.id}`}>{s.code}</Link></td>
                <td className="sm mono">{s.formCode ?? "—"}</td>
                <td className="sm">{tech}</td>
                <td className="num">{Number(n)}</td>
                <td className="sm">{s.mode === "giay" ? <>Phiếu giấy {s.paperPhoto ? "✓" : <span className="badge warn">chưa ảnh</span>}</> : "Trực tiếp"}</td>
                <td className="sm">{s.startedAt.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</td>
                <td>{s.status === "mo" ? <span className="badge info">Đang mở</span> : <span className="badge ok">Xong</span>}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
