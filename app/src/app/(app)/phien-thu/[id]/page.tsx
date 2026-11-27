import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, request, room, sample, testParameter, testSession, user } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { fmtDate } from "@/lib/catalog-core";
import { groupSetup, type StoredResult } from "@/lib/lab-core";
import { specsFor } from "@/lib/session-data";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { finishSessionAction, uploadPaperAction } from "../actions";
import { SessionEntry, type EntryItem } from "./session-entry";

export const metadata: Metadata = { title: "Phiên thử" };

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePermission("thu_nghiem.nhap");
  const { id } = await params;
  const ss = await db.query.testSession.findFirst({ where: eq(testSession.id, id) });
  if (!ss) notFound();
  const rows = await db
    .select({ a: assignment, s: sample, p: { name: testParameter.name, unit: testParameter.unit }, rule: request.decisionRule, group: request.groupNo })
    .from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(request, eq(request.id, sample.requestId)).innerJoin(testParameter, eq(testParameter.id, assignment.parameterId))
    .where(eq(assignment.sessionId, id)).orderBy(asc(sample.code), asc(assignment.attempt));
  const { forms, reqs, tables } = await specsFor(rows.map((r) => r.a.formConfigId), rows.map((r) => r.a.requirementConfigId));
  const setup = rows[0] ? await groupSetup(db, rows[0].group) : null;
  const tech = await db.query.user.findFirst({ where: eq(user.id, ss.technicianId), columns: { name: true } });
  const rm = ss.roomId ? await db.query.room.findFirst({ where: eq(room.id, ss.roomId) }) : null;
  const attrText = (a: Record<string, unknown>) => Object.entries(a).map(([k, v]) => { const d = setup?.attrs.find((x) => x.key === k); return `${d?.label ?? k}: ${d?.options?.find((o) => o.value === v)?.label ?? String(v).replace(".", ",")}`; }).join(" · ");
  const items: EntryItem[] = rows.map((r) => ({
    id: r.a.id, code: r.s.code ?? "", name: r.s.nameRaw, attrs: r.s.attrs as Record<string, string | number>, attrText: attrText(r.s.attrs as Record<string, unknown>),
    allocation: r.a.allocation, attempt: r.a.attempt, status: r.a.status, formConfigId: r.a.formConfigId, reqConfigId: r.a.requirementConfigId,
    inputs: r.a.inputs as Record<string, unknown> | null, result: r.a.result as StoredResult | null, paramName: r.p.name, paramUnit: r.p.unit, decisionRule: r.rule, reviewNote: r.a.status === "den_han" ? r.a.reviewNote : null,
  }));
  const open = ss.status === "mo" && (ss.technicianId === u.id || u.access.permissions.has("thu_nghiem.phan_cong"));
  const spec0 = rows[0]?.a.formConfigId ? forms[rows[0].a.formConfigId] : null;
  type Eq = { code: string; name: string; dueOn: string | null; state: string };

  return (
    <div className="page">
      <Crumb items={[["Hôm nay", "/hom-nay"], ["Phiên thử"], [ss.code]]} />
      <div className="phead">
        <div className="t"><h1>{ss.code} · {spec0?.name ?? rows[0]?.p.name ?? ""}</h1><p>{spec0?.standard ?? ""} · {tech?.name} · {ss.mode === "giay" ? "Nhập từ phiếu giấy" : "Nhập trực tiếp"} · mở {ss.startedAt.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</p></div>
        <div className="acts">{ss.status === "mo" ? <span className="badge info">Đang mở</span> : <span className="badge ok">Đã kết thúc</span>}{ss.formCode && <Link className="btn" href={`/phien-thu/giay?pt=${encodeURIComponent(ss.formCode)}`}>In phiếu giấy</Link>}</div>
      </div>
      <div className="card card-b acts" style={{ marginBottom: 16, gap: 16 }}>
        <span className="sm"><b>Thiết bị:</b> {(ss.equipment as Eq[]).map((e) => <span key={e.code} className="badge ok" style={{ marginRight: 6 }}>{e.code} {e.name} · HC {fmtDate(e.dueOn)}</span>)}</span>
        <span className="sm"><b>Môi trường:</b> {rm?.name ?? "—"} {ss.temperature != null ? `${String(ss.temperature).replace(".", ",")} °C` : ""}{ss.humidity != null ? ` · ${String(ss.humidity).replace(".", ",")} %` : ""}</span>
        {ss.mode === "giay" && (ss.paperPhoto ? <span className="badge ok">✓ Đã đính ảnh phiếu giấy</span> : <span className="badge warn">K13: chưa đính ảnh phiếu giấy</span>)}
      </div>
      {ss.mode === "giay" && open && (
        <section className="card card-b" style={{ marginBottom: 16 }}>
          <ActionForm action={uploadPaperAction}>
            <input type="hidden" name="sessionId" value={ss.id} />
            <div className="acts" style={{ alignItems: "flex-end" }}>
              <div className="field"><label htmlFor="file">Ảnh phiếu ghi giấy (JPG/PNG/PDF ≤ 8 MB)</label><input id="file" name="file" type="file" accept="image/*,application/pdf" capture="environment" className="inp" style={{ paddingTop: 6 }} /></div>
              <button type="submit" className="btn">Tải lên</button>
            </div>
          </ActionForm>
        </section>
      )}
      <SessionEntry sessionId={ss.id} open={open} items={items} forms={forms} reqs={reqs} tables={tables} />
      {open && (
        <section className="card card-b" style={{ marginTop: 16 }}>
          <ActionForm action={finishSessionAction}>
            <input type="hidden" name="sessionId" value={ss.id} />
            <div className="acts" style={{ alignItems: "center" }}>
              <label className="check sm"><input type="checkbox" name="force" /> Kết thúc dù còn mẫu chưa xong (mẫu đó trả về Hôm nay)</label>
              <button type="submit" className="btn pri" style={{ marginLeft: "auto" }}>Xong mẻ ▶</button>
            </div>
          </ActionForm>
        </section>
      )}
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
