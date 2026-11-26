import { Fragment, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, desc, eq, inArray, or } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, auditLog, sample, testSession } from "@/db/schema";
import { requireUser } from "@/lib/dal";
import { fmtDate } from "@/lib/catalog-core";
import { ASG_STATUS, SAMPLE_STATUS, groupSetup, stageStatus, type StoredResult } from "@/lib/lab-core";
import { actionLabel } from "@/lib/audit-labels";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";

export const metadata: Metadata = { title: "Mẫu" };
type St = { name: string; hours?: number; days?: number; startedAt?: string | null; doneAt?: string | null };
type Dev = { text: string; by: string; at: string };
const dt = (d: Date | string) => new Date(d).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

/** S11 – Chi tiết mẫu: thông tin, chỉ tiêu, kết quả, công đoạn, dòng thời gian (quét QR trên tem tới đây) */
async function Content({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const s = await db.query.sample.findFirst({ where: eq(sample.id, id), with: { request: { with: { customer: { columns: { name: true } } } } } });
  if (!s) notFound();
  const asg = await db.query.assignment.findMany({ where: eq(assignment.sampleId, id), with: { parameter: { columns: { code: true, name: true, unit: true } }, technician: { columns: { name: true } } }, orderBy: [asc(assignment.createdAt)] });
  const sessIds = asg.map((a) => a.sessionId).filter((x): x is string => !!x);
  const sessions = sessIds.length ? await db.select().from(testSession).where(inArray(testSession.id, sessIds)) : [];
  const logs = await db.select().from(auditLog).where(or(and(eq(auditLog.entity, "mau"), eq(auditLog.entityId, id)), and(eq(auditLog.entity, "phieu_yc"), eq(auditLog.entityId, s.requestId)), ...(asg.length ? [and(eq(auditLog.entity, "chi_dinh_thu"), inArray(auditLog.entityId, asg.map((a) => a.id)))] : []))).orderBy(desc(auditLog.at)).limit(60);
  const setup = await groupSetup(db, s.request.groupNo);
  const attrs = s.attrs as Record<string, unknown>;

  return (
    <div className="page">
      <Crumb items={[["Tiếp nhận", "/tiep-nhan"], [s.request.no ?? "Phiếu nháp", `/tiep-nhan/${s.requestId}`], [s.code ?? `Mẫu ${s.seq}`]]} />
      <div className="phead">
        <div className="t"><h1 className="mono">{s.code ?? `Mẫu ${s.seq} (nháp)`}</h1><p>{s.nameRaw}</p></div>
        <div className="acts"><span className="badge info">{SAMPLE_STATUS[s.status] ?? s.status}</span></div>
      </div>
      <div className="grid g-2-1" style={{ alignItems: "start" }}>
        <div className="grid" style={{ alignContent: "start" }}>
          <section className="card">
            <div className="card-h"><h2>Chỉ tiêu &amp; kết quả</h2></div>
            <div className="tbl-wrap"><table>
              <thead><tr><th>Chỉ tiêu</th><th>Phân</th><th>Lần</th><th>Trạng thái</th><th>Kết quả</th><th>TNV</th></tr></thead>
              <tbody>{asg.map((a) => {
                const res = a.result as StoredResult | null;
                const st = stageStatus(a.stages as St[]);
                return (
                  <tr key={a.id}>
                    <td className="wrap sm"><span className="mono">{a.parameter.code}</span> {a.parameter.name}{a.formCode && <div className="muted mono">{a.formCode}</div>}</td>
                    <td className="sm">{a.allocation ?? "—"}</td>
                    <td className="sm">{a.attempt}</td>
                    <td className="sm"><span className={`badge ${a.status === "da_nhap" ? "ok" : a.status === "thu_lai" ? "warn" : a.status === "dang_chuan_bi" ? "purple" : ""}`}>{ASG_STATUS[a.status] ?? a.status}</span>{a.status === "dang_chuan_bi" && st.endsAt && <div className="muted">{st.name} – xong {dt(st.endsAt)}</div>}</td>
                    <td className="wrap sm">{res?.results.map((r) => <div key={r.key}>{r.label}: <b>{r.published}</b> {r.unit}</div>)}{res?.pass === true && <span className="badge ok">Đạt (nội bộ)</span>}{res?.pass === false && <span className="badge bad">Không đạt (nội bộ)</span>}{(a.deviations as Dev[]).map((d, i) => <div key={i} style={{ color: "var(--warn)" }}>Sai lệch PP: {d.text}</div>)}</td>
                    <td className="sm">{a.technician?.name ?? "—"}{a.sessionId && <div><Link href={`/phien-thu/${a.sessionId}`} className="mono">{sessions.find((x) => x.id === a.sessionId)?.code}</Link></div>}</td>
                  </tr>
                );
              })}</tbody>
            </table></div>
          </section>
          <section className="card">
            <div className="card-h"><h2>Dòng thời gian</h2></div>
            <div className="card-b"><div className="tl">
              {logs.map((l) => <div key={l.id}><b style={{ fontWeight: 500 }}>{actionLabel(l.action)}</b> <span className="sm muted">· {l.actorName ?? "Hệ thống"} · {dt(l.at)}</span>{l.reason && <div className="sm">Lý do: {l.reason}</div>}</div>)}
              {logs.length === 0 && <span className="muted">Chưa có sự kiện.</span>}
            </div></div>
          </section>
        </div>
        <section className="card">
          <div className="card-h"><h2>Thông tin mẫu</h2></div>
          <div className="card-b">
            <dl className="sm" style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "6px 12px", margin: 0 }}>
              <dt className="muted">Khách hàng</dt><dd style={{ margin: 0 }}>{s.request.customer.name}</dd>
              <dt className="muted">Phiếu yêu cầu</dt><dd style={{ margin: 0 }} className="mono">{s.request.no ?? "—"}</dd>
              {setup.attrs.filter((a) => attrs[a.key] != null && attrs[a.key] !== "").map((a) => <Fragment key={a.key}><dt className="muted">{a.label}</dt><dd style={{ margin: 0 }}>{a.options?.find((o) => o.value === attrs[a.key])?.label ?? String(attrs[a.key]).replace(".", ",")}{a.unit ? ` ${a.unit}` : ""}</dd></Fragment>)}
              <dt className="muted">Nhận / cần</dt><dd style={{ margin: 0 }}>{s.receivedQty ?? "?"} / {s.requiredQty ?? "?"} {setup.sampling?.unit ?? ""}</dd>
              <dt className="muted">Số tem</dt><dd style={{ margin: 0 }}>{s.sealNo ?? "—"}</dd>
              <dt className="muted">Nguồn gốc</dt><dd style={{ margin: 0 }}>{s.origin ?? "—"}</dd>
              <dt className="muted">Ngày nhận</dt><dd style={{ margin: 0 }}>{fmtDate(s.request.receivedOn)}</dd>
              <dt className="muted">Hạn trả</dt><dd style={{ margin: 0 }}>{fmtDate(s.request.dueOn)}</dd>
              <dt className="muted">Tình trạng</dt><dd style={{ margin: 0 }}>{s.condition ?? "—"}</dd>
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
