import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, eq, ilike, inArray, isNotNull, isNull, or, type SQL } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, customer, request, sample, testParameter, user } from "@/db/schema";
import { requireUser } from "@/lib/dal";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { ASG_STATUS, SAMPLE_STATUS } from "@/lib/lab-core";
import { usersWithPermission } from "@/lib/admin-core";
import { ActionForm } from "@/components/action-form";
import { PageLoading } from "@/components/page-loading";
import { StepTabs } from "@/components/step-tabs";
import { Crumb, Empty } from "@/components/catalog-ui";
import { assignAction } from "../phien-thu/actions";

export const metadata: Metadata = { title: "Danh sách việc" };
type SP = { q?: string; tt?: string; tnv?: string; trang?: string };
const PAGE = 100;

const VIEWS: Record<string, { label: string; statuses: string[]; paused?: boolean }> = {
  dang_lam: { label: "Đang làm", statuses: ["cho_chuan_bi", "dang_chuan_bi", "den_han"], paused: false },
  tam_dung: { label: "Tạm dừng", statuses: ["cho_chuan_bi", "dang_chuan_bi", "den_han", "cho_gui", "da_gui"], paused: true },
  cho_soat_xet: { label: "Có kết quả – chờ kiểm", statuses: ["da_nhap"] },
  thue_ngoai: { label: "Thuê ngoài", statuses: ["cho_gui", "da_gui"], paused: false },
  xong: { label: "Đã kiểm", statuses: ["da_soat_xet"] },
  phat_hanh: { label: "Đã phát hành", statuses: ["da_phat_hanh"] },
  huy: { label: "Đã hủy", statuses: ["huy"] },
};

/** S06 – Danh sách mẫu theo chỉ tiêu: lọc, xem ai làm, giao việc hàng loạt */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.trang) || 1);
  const view = VIEWS[sp.tt ?? ""] ? sp.tt! : "dang_lam";
  const q = (sp.q ?? "").trim().slice(0, 60);
  const canAssign = u.access.permissions.has("thu_nghiem.phan_cong");
  const techs = await usersWithPermission(db, "thu_nghiem.nhap");
  const conds: SQL[] = [inArray(assignment.status, VIEWS[view].statuses)];
  if (VIEWS[view].paused === true) conds.push(isNotNull(assignment.pause));
  if (VIEWS[view].paused === false) conds.push(isNull(assignment.pause));
  if (q) conds.push(or(ilike(sample.code, `%${q}%`), ilike(sample.nameRaw, `%${q}%`), ilike(request.no, `%${q}%`), ilike(customer.name, `%${q}%`), ilike(testParameter.name, `%${q}%`))!);
  if (sp.tnv === "chua") conds.push(isNull(assignment.technicianId));
  else if (sp.tnv) conds.push(eq(assignment.technicianId, sp.tnv));
  const rows = await db
    .select({ a: assignment, s: { id: sample.id, code: sample.code, nameRaw: sample.nameRaw, status: sample.status }, p: { name: testParameter.name }, req: { id: request.id, no: request.no, dueOn: request.dueOn }, cust: customer.name, tech: user.name })
    .from(assignment)
    .innerJoin(sample, eq(sample.id, assignment.sampleId))
    .innerJoin(request, eq(request.id, sample.requestId))
    .innerJoin(customer, eq(customer.id, request.customerId))
    .innerJoin(testParameter, eq(testParameter.id, assignment.parameterId))
    .leftJoin(user, eq(user.id, assignment.technicianId))
    .where(and(...conds))
    .orderBy(asc(request.dueOn), asc(sample.code), asc(testParameter.name))
    .limit(PAGE + 1).offset((page - 1) * PAGE);
  const hasNext = rows.length > PAGE;
  if (hasNext) rows.pop();
  const today = todayVN();
  const unassigned = rows.filter((r) => !r.a.technicianId && !r.a.outsourced).length;
  const href = (o: Partial<SP>) => {
    const p = new URLSearchParams();
    const m = { q, tt: view, tnv: sp.tnv ?? "", trang: "", ...o };
    for (const [k, v] of Object.entries(m)) if (v) p.set(k, v);
    return `/mau?${p.toString()}`;
  };

  return (
    <div className="page">
      <Crumb items={[["Thử nghiệm"], ["Giao việc"]]} />
      <div className="phead">
        <div className="t"><h1>Giao việc</h1><p>Mỗi dòng là một chỉ tiêu của một mẫu. Lọc theo trạng thái, người làm; chọn nhiều dòng để giao cho thử nghiệm viên.</p></div>
      </div>
      <StepTabs step="thu" current="/mau" access={u.access} />
      <div className="acts" style={{ marginBottom: 12, flexWrap: "wrap" }}>
        {Object.entries(VIEWS).map(([k, v]) => <Link key={k} href={href({ tt: k })} className={`btn sm ${k === view ? "pri" : ""}`}>{v.label}</Link>)}
      </div>
      <form className="card card-b acts" style={{ marginBottom: 16, alignItems: "flex-end" }} action="/mau">
        <input type="hidden" name="tt" value={view} />
        <div className="field" style={{ flex: 1, minWidth: 220 }}><label htmlFor="q">Tìm mã mẫu, tên mẫu, số phiếu, khách, chỉ tiêu</label><input id="q" name="q" className="inp" defaultValue={q} /></div>
        <div className="field" style={{ width: 220 }}><label htmlFor="tnv">Thử nghiệm viên</label>
          <select id="tnv" name="tnv" className="inp" defaultValue={sp.tnv ?? ""}><option value="">Tất cả</option><option value="chua">Chưa giao</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
        <button className="btn">Lọc</button>
      </form>

      <ActionForm action={assignAction} className="">
        <section className="card">
          <div className="card-h">
            <h2>{rows.length} việc{page > 1 || hasNext ? ` · trang ${page}` : ""}</h2>
            {unassigned > 0 && <span className="badge warn">{unassigned} chưa giao</span>}
            {canAssign && rows.length > 0 && (
              <span className="r acts" style={{ alignItems: "center" }}>
                <select name="technicianId" aria-label="Giao cho" className="inp" style={{ height: 34, width: 200 }} defaultValue=""><option value="">— Bỏ giao (ai cũng làm được) —</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
                <button type="submit" className="btn pri sm">Giao dòng đã chọn</button>
              </span>
            )}
          </div>
          {rows.length === 0 ? <Empty>Không có chỉ tiêu nào khớp bộ lọc.</Empty> : (
            <div className="tbl-wrap"><table>
              <thead><tr>{canAssign && <th style={{ width: 34 }}><span className="sr-only">Chọn</span></th>}<th>Mẫu</th><th>Chỉ tiêu</th><th>Khách · phiếu</th><th>Hạn trả</th><th>Trạng thái</th><th>Người làm</th></tr></thead>
              <tbody>{rows.map((r) => {
                const late = r.req.dueOn && r.req.dueOn < today;
                return (
                  <tr key={r.a.id}>
                    {canAssign && <td><input type="checkbox" name="assignmentId" value={r.a.id} aria-label={`Chọn ${r.s.code} ${r.p.name}`} style={{ width: 17, height: 17 }} /></td>}
                    <td className="sm"><Link href={`/mau/${r.s.id}`} className="mono">{r.s.code}</Link><div className="muted wrap" style={{ maxWidth: 260 }}>{r.s.nameRaw}</div></td>
                    <td className="wrap sm">{r.p.name}{r.a.attempt > 1 && <span className="badge warn" style={{ marginLeft: 4 }}>lần {r.a.attempt}</span>}{r.a.reviewNote && r.a.status === "den_han" && <div style={{ color: "var(--bad)" }}>Trả lại: {r.a.reviewNote}</div>}{r.a.cancelReason && <div className="muted">Hủy: {r.a.cancelReason}</div>}</td>
                    <td className="sm wrap">{r.cust}<div className="muted"><Link href={`/tiep-nhan/${r.req.id}`} className="mono">{r.req.no}</Link></div></td>
                    <td className="sm" style={late && view === "dang_lam" ? { color: "var(--bad)", fontWeight: 600 } : undefined}>{fmtDate(r.req.dueOn)}</td>
                    <td className="sm"><span className={`badge ${r.a.status === "den_han" ? "info" : r.a.status === "dang_chuan_bi" ? "purple" : r.a.status === "huy" ? "" : r.a.status === "da_soat_xet" ? "ok" : ""}`}>{ASG_STATUS[r.a.status] ?? r.a.status}</span>{r.s.status === "huy" && <div className="muted">{SAMPLE_STATUS.huy}</div>}</td>
                    <td className="sm">{r.a.outsourced ? <span className="muted">Thuê ngoài</span> : r.tech ?? <span className="muted">Chưa giao</span>}</td>
                  </tr>
                );
              })}</tbody>
            </table></div>
          )}
        </section>
      </ActionForm>
      {(page > 1 || hasNext) && (
        <nav className="acts" aria-label="Phân trang" style={{ marginTop: 10 }}>
          {page > 1 && <Link className="btn sm" href={href({ trang: String(page - 1) })}>‹ Trang trước</Link>}
          {hasNext && <Link className="btn sm" href={href({ trang: String(page + 1) })}>Trang sau ›</Link>}
        </nav>
      )}
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
