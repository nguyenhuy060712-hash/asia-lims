/**
 * M4 – KHUNG CHI TIẾT VIỆC (Tài liệu 09 mục 11.4): mở bên phải khi bấm một ô của ma trận.
 * Một nút chính đúng bước: Bắt đầu sấy / Kết thúc công đoạn / Nhập kết quả / Kiểm / Duyệt phát hành;
 * phụ: Tạm dừng · Hủy việc · Giao cho … · Trả lại · Yêu cầu thử lại · Không thử được · Đổi hạn · Lịch sử số liệu · Phiếu ghi giấy.
 */
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, configVersion, testSession, user } from "@/db/schema";
import type { CurrentUser } from "@/lib/dal";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { PAUSABLE, dueOf, stageStatus, type PauseInfo, type StoredResult } from "@/lib/lab-core";
import { TASK_STEPS, taskStepIndex } from "@/lib/workbench-core";
import { activeGrant } from "@/lib/workflow-core";
import type { FormSpec } from "@/engine/types";
import { ActionForm } from "@/components/action-form";
import { Drawer, PauseForm, StepBar, TaskTag } from "@/components/workbench-ui";
import { returnAction } from "../../ket-qua/actions";
import { checkAction, dueAction, notTestableAction, pauseAction, resumeAction, retestRequestAction, uncheckAction } from "../../ket-qua/workflow-actions";
import { assignAction, stageAction, startBatchAction, takeoverAction } from "../../phien-thu/actions";
import { cancelAssignmentsAction } from "../actions";

type St = { name: string; hours?: number; days?: number; startedAt?: string | null; doneAt?: string | null };
type Eq = { code: string; name: string; dueOn: string | null };
const dt = (d: Date | string) => new Date(d).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
const Hidden = ({ id }: { id: string }) => <input type="hidden" name="assignmentId" value={id} />;

export async function TaskDrawer({ id, u, closeHref, staff, techs, groupNo }: { id: string; u: CurrentUser; closeHref: string; staff: { id: string; name: string }[]; techs: { id: string; name: string }[]; groupNo: number }) {
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, id), with: { sample: true, parameter: true, technician: { columns: { name: true } } } });
  if (!a) return <Drawer closeHref={closeHref} title="Không tìm thấy việc"><p className="muted">Việc không còn tồn tại.</p></Drawer>;
  const has = (p: Parameters<typeof u.access.permissions.has>[0]) => u.access.permissions.has(p);
  const today = todayVN();
  const form = a.formConfigId ? await db.query.configVersion.findFirst({ where: eq(configVersion.id, a.formConfigId) }) : null;
  const spec = form?.content as FormSpec | undefined;
  const sess = a.sessionId ? await db.query.testSession.findFirst({ where: eq(testSession.id, a.sessionId) }) : null;
  const sessUser = sess && sess.status === "mo" && sess.technicianId !== u.id ? await db.query.user.findFirst({ where: eq(user.id, sess.technicianId), columns: { name: true } }) : null;
  const enteredBy = a.enteredBy ? await db.query.user.findFirst({ where: eq(user.id, a.enteredBy), columns: { name: true } }) : null;
  const res = a.result as StoredResult | null;
  const pause = a.pause as PauseInfo | null;
  const st = stageStatus(a.stages as St[]);
  const step = taskStepIndex(a.status);
  const grant = a.status === "da_nhap" && a.enteredBy === u.id && has("ket_qua.duyet") ? await activeGrant(db, u.id, groupNo, today) : null;
  const live = a.status !== "huy" && a.status !== "thu_lai";

  /* ===== Nút chính đúng bước ===== */
  let primary: React.ReactNode = null;
  if (!live) primary = null;
  else if (pause) primary = has("thu_nghiem.tam_dung") ? <ActionForm action={resumeAction}><Hidden id={a.id} /><button className="btn pri" data-primary>Tiếp tục</button><span className="hint">Việc về đúng bước trước khi dừng; hạn lùi theo số ngày đã dừng.</span></ActionForm> : null;
  else if (a.status === "cho_chuan_bi" && has("thu_nghiem.nhap")) primary = <ActionForm action={stageAction}><Hidden id={a.id} /><input type="hidden" name="op" value="start" /><button className="btn pri" data-primary>Bắt đầu {st.name.toLowerCase()}</button></ActionForm>;
  else if (a.status === "dang_chuan_bi" && has("thu_nghiem.nhap")) primary = (
    <ActionForm action={stageAction}><Hidden id={a.id} /><input type="hidden" name="op" value="finish" />
      {!st.ready && <div className="field"><label htmlFor="st-r">Chưa đủ giờ – lý do kết thúc sớm (in là sai lệch phương pháp, K08)</label><input id="st-r" name="reason" className="inp" /></div>}
      <button className="btn pri" data-primary>Kết thúc {st.name.toLowerCase()}</button>{st.endsAt && <span className="hint">{st.ready ? "✓ Đã đủ thời gian." : `Đủ giờ lúc ${dt(st.endsAt)}.`}</span>}
    </ActionForm>);
  else if (a.status === "den_han" && !a.outsourced && has("thu_nghiem.nhap")) primary = sessUser
    ? <div className="banner warn" style={{ margin: 0 }}><span>🔒 Đang được <b>{sessUser.name}</b> nhập trong mẻ <Link href={`/phien-thu/${sess!.id}`}>{sess!.code}</Link> – bạn chỉ xem.</span><ActionForm action={takeoverAction} className=""><Hidden id={a.id} /><button className="btn sm">Tiếp quản (ghi nhật ký)</button></ActionForm></div>
    : <ActionForm action={startBatchAction}><Hidden id={a.id} /><button className="btn pri" data-primary>Nhập kết quả</button><span className="hint">Thiết bị và môi trường tự điền theo mẻ gần nhất trong ngày. Thử nhiều mẫu cùng lúc: dùng Việc của tôi.</span></ActionForm>;
  else if (a.status === "da_nhap" && has("ket_qua.soat_xet")) primary = a.enteredBy === u.id
    ? (grant ? <Link className="btn pri" data-primary href={`/soat-xet?chi=${a.sampleId}`}>Tự kiểm và phát hành</Link> : <span className="hint">Việc bạn tự thử – cần người khác kiểm (bốn mắt theo việc).</span>)
    : <ActionForm action={checkAction}><Hidden id={a.id} />{(res?.flags ?? []).some((f) => f.level === "canh_bao") && <label className="check sm"><input type="checkbox" name="ack" /> Đã xem các cảnh báo</label>}<button className="btn pri" data-primary>Kiểm</button></ActionForm>;
  else if (a.status === "da_soat_xet" && has("ket_qua.duyet")) primary = <Link className="btn pri" data-primary href={`/duyet?phieu=${a.sample.requestId}`}>Duyệt phát hành</Link>;

  return (
    <Drawer closeHref={closeHref} title={`${a.sample.code} · ${a.parameter.name}`} sub={<>{a.attempt > 1 ? `Lần thử ${a.attempt} · ` : ""}{spec?.standard ?? a.parameter.code}</>}
      head={<><StepBar steps={TASK_STEPS} current={step} small label="Bước của việc" /><div className="acts" style={{ gap: 6 }}><TaskTag a={a} today={today} />{a.priority === "gap" && <span className="st t-red"><b aria-hidden="true">!</b>Gấp</span>}</div></>}>
      {primary && <div>{primary}</div>}
      {pause && <div className="banner warn" style={{ margin: 0 }}><span>⏸ {pause.label}{pause.note ? ` – ${pause.note}` : ""} · từ {dt(pause.since)}{pause.reviewOn ? ` · hẹn xem lại ${fmtDate(pause.reviewOn)}` : ""}</span></div>}
      {a.reviewNote && a.status === "den_han" && <div className="banner bad" style={{ margin: 0 }}><span><b>Người kiểm trả lại:</b> {a.reviewNote}</span></div>}
      {a.unusedReason && <div className="banner info" style={{ margin: 0 }}><span>{a.unusedReason}</span></div>}
      <dl className="kv">
        <dt>Phân viên</dt><dd>{a.allocation ?? "—"}</dd>
        <dt>Biểu mẫu</dt><dd>{spec ? `${spec.name} (phiên bản ${form!.version})` : "Chưa có biểu mẫu tính – nhập trực tiếp"}</dd>
        <dt>Hạn</dt><dd>{fmtDate(dueOf(a))}{a.dueOn ? ` (hạn riêng: ${a.dueReason ?? ""})` : ""}</dd>
        <dt>Người làm</dt><dd>{a.technician?.name ?? <span className="muted">Chưa giao – ai có quyền thử đều nhận được</span>}</dd>
        {a.status === "dang_chuan_bi" && st.endsAt && <><dt>{st.name}</dt><dd>xong lúc {dt(st.endsAt)}</dd></>}
        {sess && <><dt>Mẻ thử</dt><dd><Link href={`/phien-thu/${sess.id}`} className="mono">{sess.code}</Link> {sess.status === "mo" ? "(đang mở)" : ""}</dd>
          <dt>Thiết bị</dt><dd>{(sess.equipment as Eq[]).map((e) => `${e.code} ${e.name}`).join(", ") || "—"}</dd>
          <dt>Môi trường</dt><dd>{sess.temperature != null ? `${String(sess.temperature).replace(".", ",")} °C` : "—"}{sess.humidity != null ? ` · ${String(sess.humidity).replace(".", ",")} %` : ""}</dd></>}
        {enteredBy && <><dt>Người thử</dt><dd>{enteredBy.name}{a.enteredAt ? ` · ${dt(a.enteredAt)}` : ""}</dd></>}
        {a.reviewKind && <><dt>Kiểm</dt><dd>{a.reviewKind === "tu_kiem" ? "Tự kiểm (Làm trọn quy trình)" : "Người thứ hai"}{a.reviewedAt ? ` · ${dt(a.reviewedAt)}` : ""}</dd></>}
      </dl>
      {res && res.results.length > 0 && (
        <div style={{ display: "grid", gap: 6 }}>
          <div className="section-t">Kết quả</div>
          {res.results.map((r) => {
            const ch = res.checks.filter((c) => c.result === r.key);
            return <div key={r.key}>{r.label}: <b style={{ fontSize: 16 }}>{r.values ? r.values.join(" · ") : r.published}</b> {r.unit}{ch.map((c) => <span key={c.key} className="sm"> · YC {c.print} {c.pass === true ? <span className="st t-green"><b aria-hidden="true">✓</b>đạt</span> : c.pass === false ? <span className="st t-red"><b aria-hidden="true">✕</b>không đạt</span> : null}</span>)}</div>;
          })}
          {res.flags.filter((f) => f.level !== "thong_tin").map((f, i) => <div key={i} className="sm" style={{ color: f.level === "chan" ? "var(--bad)" : "var(--warn)" }}>⚠ {f.message}</div>)}
          {(a.deviations as { text: string }[]).map((d, i) => <div key={i} className="sm" style={{ color: "var(--warn)" }}>Sai lệch phương pháp: {d.text}</div>)}
          {a.inputs != null && <details className="sm"><summary style={{ cursor: "pointer" }}>Số đo gốc</summary><pre className="mono" style={{ whiteSpace: "pre-wrap", margin: 0 }}>{Object.entries(a.inputs as Record<string, unknown>).filter(([, v]) => v != null).map(([k, v]) => `${spec?.inputs.find((x) => x.key === k)?.label ?? k}: ${Array.isArray(v) ? v.map((x) => (x == null ? "–" : String(x).replace(".", ","))).join(" · ") : String(v).replace(".", ",")}`).join("\n")}</pre></details>}
        </div>
      )}

      {live && <div className="section-t">Thao tác khác</div>}
      {live && (
        <div style={{ display: "grid", gap: 8 }}>
          {has("thu_nghiem.tam_dung") && !pause && PAUSABLE.includes(a.status) && (
            <details><summary className="btn sm">⏸ Tạm dừng…</summary><div className="card card-b" style={{ marginTop: 6 }}><PauseForm action={pauseAction} hidden={{ assignmentId: a.id }} staff={staff} me={u.id} /></div></details>
          )}
          {has("thu_nghiem.phan_cong") && ["cho_chuan_bi", "dang_chuan_bi", "den_han", "da_nhap"].includes(a.status) && (
            <details><summary className="btn sm">👤 Giao cho…</summary>
              <ActionForm action={assignAction}><Hidden id={a.id} />
                <select name="technicianId" className="inp" aria-label="Người làm" defaultValue={a.technicianId ?? ""}><option value="">— Không giao (cả phòng nhận) —</option>{techs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
                <button className="btn sm pri">Giao</button>
              </ActionForm></details>
          )}
          {has("thu_nghiem.nhap") && a.status === "den_han" && !pause && (
            <details><summary className="btn sm">Không thử được…</summary>
              <ActionForm action={notTestableAction}><Hidden id={a.id} /><input name="reason" className="inp" aria-label="Lý do không thử được" placeholder="Viên 3 vỡ khi đặt lên máy" required minLength={5} /><button className="btn sm">Ghi “Không thử được” – thử lại bằng dự phòng</button></ActionForm></details>
          )}
          {has("ket_qua.soat_xet") && (a.status === "da_nhap" || a.status === "da_soat_xet") && (
            <details><summary className="btn sm">↩ Trả lại / yêu cầu thử lại…</summary>
              <div style={{ display: "grid", gap: 10, marginTop: 6 }}>
                <ActionForm action={returnAction}><Hidden id={a.id} /><input name="note" className="inp" aria-label="Lý do trả lại" required placeholder="Kiểm tra lại lực phá hủy viên 3…" /><button className="btn sm">Trả lại người thử</button></ActionForm>
                <ActionForm action={retestRequestAction}><Hidden id={a.id} /><input name="reason" className="inp" aria-label="Lý do yêu cầu thử lại" required minLength={5} placeholder="Kết quả bất thường so với lô trước" /><button className="btn sm">Yêu cầu thử lại (lần cũ ghi “không dùng”)</button></ActionForm>
                {a.status === "da_soat_xet" && <ActionForm action={uncheckAction}><Hidden id={a.id} /><input name="reason" className="inp" aria-label="Lý do bỏ kiểm" required /><button className="btn sm">Bỏ kiểm</button></ActionForm>}
              </div></details>
          )}
          {has("tiep_nhan.tao") && !["da_soat_xet", "da_phat_hanh"].includes(a.status) && (
            <details><summary className="btn sm">📅 Đổi hạn…</summary>
              <ActionForm action={dueAction}><Hidden id={a.id} /><input name="dueOn" type="date" className="inp" aria-label="Hạn mới" required /><input name="reason" className="inp" aria-label="Lý do đổi hạn" required placeholder="Khách hẹn trả riêng chỉ tiêu này" /><button className="btn sm">Đổi hạn</button></ActionForm></details>
          )}
          {has("tiep_nhan.tao") && a.status !== "da_phat_hanh" && (
            <details><summary className="btn sm" style={{ color: "var(--bad)" }}>✕ Hủy việc…</summary>
              <ActionForm action={cancelAssignmentsAction}><Hidden id={a.id} /><input name="reason" className="inp" aria-label="Lý do hủy" required minLength={5} placeholder="Khách rút yêu cầu chỉ tiêu này" /><button className="btn sm danger">Hủy việc (tiền tự giảm, phiếu ghi “không thực hiện – lý do”)</button></ActionForm></details>
          )}
        </div>
      )}
      <div className="acts sm">
        <Link href={`/mau/${a.sampleId}`}>Xem mẫu và lịch sử số liệu →</Link>
        {a.formCode && <Link href={`/phien-thu/giay?pt=${encodeURIComponent(a.formCode)}`}>In phiếu ghi giấy</Link>}
      </div>
    </Drawer>
  );
}
