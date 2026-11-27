import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { report, sample, user } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { todayVN } from "@/lib/lab-core";
import { postReviewStats } from "@/lib/workflow-core";
import { fmtDate } from "@/lib/catalog-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { postReviewAction } from "../../ket-qua/workflow-actions";

export const metadata: Metadata = { title: "Hậu kiểm" };

/** M15 – Hậu kiểm phiếu tự phát hành (Tài liệu 09 mục 6.9.5): bắt buộc 100 % phiếu có điểm đặc biệt, còn lại ngẫu nhiên; hạn 3 ngày làm việc */
async function Content() {
  const u = await requirePermission("chat_luong.hau_kiem");
  const today = todayVN();
  const rows = await db.select({ r: report, code: sample.code, sampleId: sample.id, name: user.name }).from(report).innerJoin(sample, eq(sample.id, report.sampleId)).leftJoin(user, eq(user.id, report.approvedBy)).where(eq(report.postReview, "cho")).orderBy(asc(report.postReviewDue));
  const stats = await postReviewStats(db, today.slice(0, 7), today);
  return (
    <div className="page" style={{ maxWidth: 1000 }}>
      <Crumb items={[["Chất lượng"], ["Hậu kiểm"]]} />
      <div className="phead"><div className="t"><h1>Chờ hậu kiểm · {rows.length} phiếu</h1><p>Phiếu do một người tự kiểm và tự phát hành. Đạt → ghi nhận; Có vấn đề → mở sự không phù hợp, xử lý bằng bản thay thế. Người tự phát hành không tự hậu kiểm phiếu của mình.</p></div></div>
      {rows.length === 0 ? <section className="card"><Empty>Không có phiếu chờ hậu kiểm.</Empty></section> : (
        <div className="grid">{rows.map(({ r, code, sampleId, name }) => {
          const late = !!r.postReviewDue && r.postReviewDue < today;
          return (
            <section key={r.id} className="card" style={{ borderLeft: `4px solid var(--${late ? "bad" : r.postReviewMandatory ? "warn" : "line"})` }}>
              <div className="card-h">
                <a className="mono" href={`/api/phieu/${r.id}`} target="_blank" rel="noopener">{r.no}.pdf</a>
                <Link href={`/mau/${sampleId}`} className="mono sm">{code}</Link>
                <span className="sm muted">tự phát hành bởi {name} · {r.issuedAt.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</span>
                <span className="r">{late ? <span className="badge bad">Quá hạn {fmtDate(r.postReviewDue)}</span> : <span className="badge">Hạn {fmtDate(r.postReviewDue)}</span>}</span>
              </div>
              <div className="card-b sm">{r.postReviewMandatory ? "Bắt buộc: " : ""}{(r.postReviewReasons as string[]).join(" · ")}</div>
              {r.approvedBy === u.id ? <div className="card-b sm muted">Phiếu của bạn – người khác hậu kiểm.</div> : (
                <ActionForm action={postReviewAction}>
                  <input type="hidden" name="reportId" value={r.id} />
                  <div className="card-b acts" style={{ alignItems: "end" }}>
                    <div className="field" style={{ flex: 1 }}><label htmlFor={`pn-${r.id}`}>Ghi chú (bắt buộc khi có vấn đề)</label><input id={`pn-${r.id}`} name="note" className="inp" /></div>
                    <button type="submit" name="result" value="dat" className="btn pri">Đạt</button>
                    <button type="submit" name="result" value="co_van_de" className="btn">Có vấn đề</button>
                  </div>
                </ActionForm>
              )}
            </section>
          );
        })}</div>
      )}
      <section className="card" style={{ marginTop: 24 }}>
        <div className="card-h"><h2>Chỉ số tháng {today.slice(5, 7)}/{today.slice(0, 4)}</h2></div>
        <div className="tbl-wrap"><table>
          <thead><tr><th>Người duyệt</th><th>Phiếu</th><th>Tự phát hành</th><th>Hậu kiểm quá hạn</th><th>Có vấn đề</th></tr></thead>
          <tbody>{stats.map((x) => <tr key={x.name}><td>{x.name}</td><td>{x.total}</td><td>{x.self} ({x.total ? Math.round((x.self / x.total) * 100) : 0} %)</td><td>{x.overdue}</td><td>{x.problems}</td></tr>)}</tbody>
        </table></div>
      </section>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<PageLoading />}><Content /></Suspense>;
}
