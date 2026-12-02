import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, calibration, equipment, request, room, sample, testParameter, testSession, user } from "@/db/schema";
import { requirePermission } from "@/lib/dal";
import { CALIB_LABEL, calibrationState, fmtDate, todayVN, usable } from "@/lib/catalog-core";
import { groupSetup, prepStages, stageRequirement, type StageState, type StoredResult } from "@/lib/lab-core";
import { batchEquipmentProblem, type EqSnap } from "@/lib/batch-core";
import { activeGrant } from "@/lib/workflow-core";
import { specsFor } from "@/lib/session-data";
import { ObjIcon } from "@/components/icons";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { PrimaryHotkey } from "@/components/wb-client";
import { notTestableAction } from "../../ket-qua/workflow-actions";
import { changeEquipmentAction, finishSessionAction, removeFromBatchAction, takeoverAction, uploadPaperAction } from "../actions";
import { SessionEntry, type EntryItem } from "./session-entry";

export const metadata: Metadata = { title: "Mẻ thử" };

/** M5 – Nhập kết quả / Thử cùng lúc (thay màn hình phiên thử) */
async function Content({ params }: { params: Promise<{ id: string }> }) {
  const u = await requirePermission("thu_nghiem.nhap");
  const { id } = await params;
  const ss = await db.query.testSession.findFirst({ where: eq(testSession.id, id) });
  if (!ss) notFound();
  const rows = await db
    .select({ a: assignment, s: sample, p: { name: testParameter.name, unit: testParameter.unit }, rule: request.decisionRule, group: request.groupNo, reqNo: request.no })
    .from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(request, eq(request.id, sample.requestId)).innerJoin(testParameter, eq(testParameter.id, assignment.parameterId))
    .where(eq(assignment.sessionId, id)).orderBy(asc(sample.code), asc(assignment.attempt));
  const { forms, reqs, tables } = await specsFor(rows.map((r) => r.a.formConfigId), rows.map((r) => r.a.requirementConfigId));
  const setup = rows[0] ? await groupSetup(db, rows[0].group) : null;
  const tech = await db.query.user.findFirst({ where: eq(user.id, ss.technicianId), columns: { name: true } });
  const rm = ss.roomId ? await db.query.room.findFirst({ where: eq(room.id, ss.roomId) }) : null;
  const today = todayVN();
  const attrText = (a: Record<string, unknown>) => Object.entries(a).map(([k, v]) => { const d = setup?.attrs.find((x) => x.key === k); return `${d?.label ?? k}: ${d?.options?.find((o) => o.value === v)?.label ?? String(v).replace(".", ",")}`; }).join(" · ");
  const items: EntryItem[] = rows.map((r) => ({
    id: r.a.id, code: r.s.code ?? "", name: `${r.s.nameRaw} · phiếu ${r.reqNo ?? ""}`, attrs: r.s.attrs as Record<string, string | number>, attrText: attrText(r.s.attrs as Record<string, unknown>),
    allocation: r.a.allocation, attempt: r.a.attempt, status: r.a.status, formConfigId: r.a.formConfigId, reqConfigId: r.a.requirementConfigId,
    inputs: r.a.inputs as Record<string, unknown> | null, result: r.a.result as StoredResult | null, paramName: r.p.name, paramUnit: r.p.unit, decisionRule: r.rule, reviewNote: r.a.status === "den_han" ? r.a.reviewNote : null,
    prep: prepStages(r.a.stages as StageState[]).map((x) => ({ label: stageRequirement(x), note: x.note ?? "" })),
  }));
  const mineOrLead = ss.technicianId === u.id || u.access.permissions.has("thu_nghiem.phan_cong");
  const open = ss.status === "mo" && mineOrLead;
  const spec0 = rows[0]?.a.formConfigId ? forms[rows[0].a.formConfigId] : null;
  const eqProblem = ss.status === "mo" ? await batchEquipmentProblem(db, ss.id, today) : null;
  const pending = rows.filter((r) => r.a.status === "den_han");
  // Có quyền Làm trọn cho nhóm này → Xong hết thì đi thẳng sang Tự kiểm (M14)
  const grant = rows[0] && u.access.permissions.has("ket_qua.duyet") ? await activeGrant(db, u.id, rows[0].group, today) : null;
  const nextHref = grant ? `/soat-xet?chi=${[...new Set(rows.map((r) => r.s.id))].join(",")}` : null;
  const allDone = rows.length > 0 && !pending.length;
  // Đổi thiết bị (E09)
  const eqs = open ? await db.select().from(equipment).where(eq(equipment.status, "dang_dung")).orderBy(asc(equipment.code)) : [];
  const cals = eqs.length ? await db.select().from(calibration).where(inArray(calibration.equipmentId, eqs.map((e) => e.id))) : [];
  const eqState = eqs.map((e) => ({ e, st: calibrationState(cals.filter((c) => c.equipmentId === e.id), today) }));
  const snap = ss.equipment as EqSnap[];

  const extras: Record<string, React.ReactNode> = Object.fromEntries(pending.map((r) => [r.a.id, (
    <details key={r.a.id} className="sm">
      <summary className="muted">Không thử được · bỏ ra khỏi mẻ…</summary>
      <div className="grid g-2" style={{ marginTop: 8, gap: 12 }}>
        <ActionForm action={notTestableAction}>
          <input type="hidden" name="assignmentId" value={r.a.id} />
          <input name="reason" className="inp" aria-label="Lý do không thử được" placeholder="Viên 3 vỡ khi đặt lên máy" required minLength={5} />
          <button type="submit" className="btn sm">Không thử được (E13) – thử lại bằng dự phòng</button>
        </ActionForm>
        <ActionForm action={removeFromBatchAction}>
          <input type="hidden" name="sessionId" value={ss.id} /><input type="hidden" name="assignmentId" value={r.a.id} />
          <span className="hint">Để mẫu này sang mẻ khác (việc về “Tới hạn thử”).</span>
          <button type="submit" className="btn sm">Bỏ ra khỏi mẻ</button>
        </ActionForm>
      </div>
    </details>
  )]));

  return (
    <div className="page">
      <PrimaryHotkey />
      <Crumb items={[["2 · Chờ thử", "/cho-thu"], [`Mẻ thử ${ss.code}`]]} />
      <div className="rec-head">
        <div className="row1">
          <div className="id"><ObjIcon kind="chi_tieu" size="lg" /><div className="t"><div className="eyebrow">Mẻ thử <span className="mono">{ss.code}</span></div><h1>{spec0?.name ?? rows[0]?.p.name ?? `Mẻ thử ${ss.code}`}</h1><p>{spec0?.standard ?? ""} · {tech?.name} · mở {ss.startedAt.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" })}</p></div></div>
          <div className="primary-zone">
            {ss.status === "mo" ? <span className="st t-blue"><b aria-hidden="true">▲</b>Đang mở</span> : <span className="st t-green"><b aria-hidden="true">✓</b>Đã đóng</span>}
            {ss.formCode && <Link className="btn" href={`/phien-thu/giay?pt=${encodeURIComponent(ss.formCode)}`}>In phiếu ghi giấy</Link>}
            {allDone && nextHref && <Link className="btn pri" data-primary href={nextHref}>Tự kiểm các việc vừa xong ▶</Link>}
          </div>
        </div>
        <div className="row2">
          <span><b>Thiết bị:</b> {snap.map((e) => <span key={e.code} className={`st ${eqProblem ? "t-red" : "t-green"}`} style={{ marginRight: 8 }}><b aria-hidden="true">{eqProblem ? "✕" : "✓"}</b>{e.code} {e.name} · hiệu chuẩn đến {fmtDate(e.dueOn)}</span>)}</span>
          <span><b>Môi trường:</b> {rm?.name ?? "—"} {ss.temperature != null ? `${String(ss.temperature).replace(".", ",")} °C` : ""}{ss.humidity != null ? ` · ${String(ss.humidity).replace(".", ",")} %` : ""}</span>
          <span><b>Cách ghi:</b> {ss.mode === "giay" ? "Ghi giấy rồi nhập" : "Nhập trực tiếp"}</span>
          {ss.mode === "giay" && (ss.paperPhoto ? <span className="st t-green"><b aria-hidden="true">✓</b>Đã đính ảnh phiếu giấy</span> : <span className="st t-yellow"><b aria-hidden="true">!</b>K13: chưa đính ảnh phiếu giấy</span>)}
          {open && (
            <details className="more">
              <summary className="btn sm">Đổi thiết bị</summary>
              <div className="menu pad">
                <ActionForm action={changeEquipmentAction}>
                  <input type="hidden" name="sessionId" value={ss.id} />
                  {eqState.map(({ e, st }) => (
                    <label key={e.id} className="check sm" style={usable(st.state) ? undefined : { opacity: 0.5 }}>
                      <input type="checkbox" name="equipmentId" value={e.id} disabled={!usable(st.state)} defaultChecked={usable(st.state) && snap.some((x) => x.id === e.id)} />
                      <span><span className="mono">{e.code}</span> {e.name} · {CALIB_LABEL[st.state]}</span>
                    </label>
                  ))}
                  <button type="submit" className="btn sm pri">Lưu thiết bị</button>
                </ActionForm>
              </div>
            </details>
          )}
        </div>
      </div>
      {eqProblem && <div className="banner bad"><span>✕ <b>E09:</b> {eqProblem} Chưa “Xong” được – bấm <b>Đổi thiết bị</b> (chọn máy còn hạn), hoặc tạm dừng việc chờ thiết bị ở bàn làm việc phiếu.</span></div>}
      {ss.status === "mo" && !mineOrLead && (
        <div className="banner warn">
          <span>Mẻ này đang được <b>{tech?.name}</b> nhập – bạn chỉ xem. Cần nhập thay (người đó vắng, chuyển ca)?</span>
          {pending.length > 0 && (
            <ActionForm action={takeoverAction} className="">
              {pending.map((r) => <input key={r.a.id} type="hidden" name="assignmentId" value={r.a.id} />)}
              <button type="submit" className="btn sm pri">Tiếp quản {pending.length} việc (ghi nhật ký)</button>
            </ActionForm>
          )}
        </div>
      )}
      {ss.mode === "giay" && open && (
        <section className="card card-b" style={{ marginBottom: 16 }}>
          <ActionForm action={uploadPaperAction}>
            <input type="hidden" name="sessionId" value={ss.id} />
            <div className="acts" style={{ alignItems: "flex-end" }}>
              <div className="field"><label htmlFor="file">Ảnh phiếu ghi giấy (JPG/PNG/PDF ≤ 8 MB)</label><input id="file" name="file" type="file" accept="image/*,application/pdf" capture="environment" className="inp" /></div>
              <button type="submit" className="btn">Tải lên</button>
            </div>
          </ActionForm>
        </section>
      )}
      <SessionEntry sessionId={ss.id} open={open} items={items} forms={forms} reqs={reqs} tables={tables} extras={extras} nextHref={nextHref} />
      {open && pending.length > 0 && (
        <details className="card card-b" style={{ marginTop: 16 }}>
          <summary className="sm">Đóng mẻ khi còn việc chưa xong…</summary>
          <ActionForm action={finishSessionAction}>
            <input type="hidden" name="sessionId" value={ss.id} />
            <div className="acts" style={{ alignItems: "center" }}>
              <label className="check sm"><input type="checkbox" name="force" /> Đóng mẻ – {pending.length} việc chưa xong về “Tới hạn thử” để thử mẻ sau</label>
              <button type="submit" className="btn" style={{ marginLeft: "auto" }}>Đóng mẻ</button>
            </div>
          </ActionForm>
        </details>
      )}
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
