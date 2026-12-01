import { Fragment, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, configVersion, report, sample, sampleTransfer, testSession, user } from "@/db/schema";
import { requireUser } from "@/lib/dal";
import { ActionForm } from "@/components/action-form";
import { markSentAction, reopenAction } from "../../ket-qua/actions";
import { transferAction } from "../../thau-phu/actions";
import { fmtDate } from "@/lib/catalog-core";
import { ASG_STATUS, PAUSABLE, PAUSE_REASONS, dueOf, groupSetup, lateState, prepStages, revisionsOf, stageRequirement, todayVN, type PauseInfo, type StoredResult } from "@/lib/lab-core";
import { REPORT_KIND, type ReportKind } from "@/lib/report-core";
import { dueAction, notTestableAction, pauseAction, priorityAction, resumeAction } from "../../ket-qua/workflow-actions";
import type { FormSpec } from "@/engine/types";
import { markMentionsRead, timeline } from "@/lib/activity-core";
import { ActivityPanel } from "@/components/activity-panel";
import { SegBar, StatusTag } from "@/components/workbench-ui";
import { DueTag, RecordHead } from "@/components/record";
import { SAMPLE_STEPS, sampleStep } from "@/lib/workbench-core";
import { PageLoading } from "@/components/page-loading";
import { Crumb } from "@/components/catalog-ui";
import { ScanDrawer } from "./scan-drawer";

export const metadata: Metadata = { title: "Mẫu" };
type St = { name: string; hours?: number; days?: number; startedAt?: string | null; doneAt?: string | null };
type Dev = { text: string; by: string; at: string };
const REV: Record<string, { label: string; cls: string }> = { hoan_tat: { label: "Chốt số liệu", cls: "ok" }, sua: { label: "Mở sửa (số trước khi sửa)", cls: "warn" }, tra_lai: { label: "Người kiểm trả lại", cls: "bad" }, bo_kiem: { label: "Bỏ kiểm", cls: "warn" }, yeu_cau_thu_lai: { label: "Yêu cầu thử lại", cls: "bad" }, khong_thu_duoc: { label: "Không thử được", cls: "bad" } };
const vn = (v: unknown) => (v == null || v === "" ? "–" : typeof v === "number" ? v.toLocaleString("vi-VN", { maximumFractionDigits: 6 }) : String(v));
const cell = (v: unknown) => (Array.isArray(v) ? v.map(vn).join(" · ") : vn(v));
const dt = (d: Date | string) => new Date(d).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

/** S11 – Chi tiết mẫu: thông tin, chỉ tiêu, kết quả, công đoạn, dòng thời gian (quét QR trên tem tới đây) */
async function Content({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ quet?: string }> }) {
  const u = await requireUser();
  const { id } = await params;
  const scanned = (await searchParams).quet === "1";
  const s = await db.query.sample.findFirst({ where: eq(sample.id, id), with: { request: { with: { customer: { columns: { name: true } } } } } });
  if (!s) notFound();
  const asg = await db.query.assignment.findMany({ where: eq(assignment.sampleId, id), with: { parameter: { columns: { code: true, name: true, unit: true } }, technician: { columns: { name: true } } }, orderBy: [asc(assignment.createdAt)] });
  const sessIds = asg.map((a) => a.sessionId).filter((x): x is string => !!x);
  const sessions = sessIds.length ? await db.select().from(testSession).where(inArray(testSession.id, sessIds)) : [];
  await markMentionsRead(db, u.id, "sample", id);
  const items = await timeline(db, "sample", id);
  const allStaff = await db.select({ id: user.id, name: user.name }).from(user).where(eq(user.active, true)).orderBy(asc(user.name));
  const setup = await groupSetup(db, s.request.groupNo);
  const reports = await db.select().from(report).where(eq(report.sampleId, id)).orderBy(desc(report.revision));
  const transfers = await db.select().from(sampleTransfer).where(eq(sampleTransfer.sampleId, id)).orderBy(desc(sampleTransfer.at));
  const revs = await revisionsOf(db, asg.map((a) => a.id));
  const formIds = [...new Set(asg.map((a) => a.formConfigId).filter((x): x is string => !!x))];
  const forms = formIds.length ? await db.select({ id: configVersion.id, content: configVersion.content }).from(configVersion).where(inArray(configVersion.id, formIds)) : [];
  const specOf = (asgId: string) => forms.find((x) => x.id === asg.find((a) => a.id === asgId)?.formConfigId)?.content as FormSpec | undefined;
  const labelOf = (asgId: string, key: string) => {
    const i = specOf(asgId)?.inputs.find((x) => x.key === key);
    return i ? `${i.label}${i.unit ? ` (${i.unit})` : ""}` : key;
  };
  /** Khóa số đo theo thứ tự cột của biểu mẫu */
  const keysOf = (asgId: string, inp: Record<string, unknown>) => {
    const order = specOf(asgId)?.inputs.map((x) => x.key) ?? [];
    return Object.keys(inp).filter((k) => inp[k] != null).sort((a, b) => (order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999));
  };
  const can = (p: "tiep_nhan.tao" | "ket_qua.ban_thay_the" | "thu_nghiem.tam_dung" | "thu_nghiem.nhap") => u.access.permissions.has(p);
  const today = todayVN();
  const staff = can("thu_nghiem.tam_dung") ? await db.select({ id: user.id, name: user.name }).from(user).where(eq(user.active, true)) : [];
  const live = asg.filter((a) => a.status !== "huy" && a.status !== "thu_lai");
  const pausable = live.filter((a) => PAUSABLE.includes(a.status) && !a.pause);
  const paused = live.filter((a) => a.pause);
  const effReports = reports.filter((r) => r.status === "hieu_luc");
  const VIA: Record<string, string> = { email: "Email", tai_ve: "Khách tải về", ban_in: "Bản in", zalo: "Zalo" };
  const attrs = s.attrs as Record<string, unknown>;

  return (
    <div className="page">
      <Crumb items={[["Phiếu yêu cầu", "/tiep-nhan"], [s.request.no ?? "Phiếu nháp", `/tiep-nhan/${s.requestId}?the=tien-do`], [s.code ?? `Mẫu ${s.seq}`]]} />
      <RecordHead
        title={s.code ?? `Mẫu ${s.seq} (nháp)`} mono
        tags={<>
          {s.request.priority === "gap" && <StatusTag tone="red" sym="!" text="Gấp" />}
          {s.status === "huy" && <StatusTag tone="red" sym="✕" text="Đã hủy" />}
          {s.status === "phat_hanh_mot_phan" && <StatusTag tone="green" sym="◑" text="Phát hành một phần" />}
          {paused.length > 0 && <StatusTag tone="orange" sym="⏸" text={`${paused.length} việc tạm dừng`} />}
        </>}
        sub={<>{s.nameRaw} · {s.request.customer.name}{s.request.dueOn ? <> · hạn <DueTag date={s.request.dueOn} today={today} open={sampleStep(s.status) === 0 || sampleStep(s.status) === 1} /></> : null}</>}
        actions={asg.some((a) => a.inputs || a.result) ? <a className="btn" href={`/api/bien-ban/${s.id}`} target="_blank" rel="noopener">In biên bản thử nghiệm</a> : undefined}
        steps={SAMPLE_STEPS} current={sampleStep(s.status)} stepLabel="Bước của mẫu"
        smart={[
          { up: true, label: `Phiếu ${s.request.no ?? "nháp"}`, href: `/tiep-nhan/${s.requestId}?the=tien-do` },
          { count: live.length, label: "chỉ tiêu", href: "#chi-tieu" },
          { count: effReports.length, label: "phiếu KQ", href: "#phieu-kq" },
          { count: items.length, label: "nhật ký", href: "#nhat-ky" },
        ]}
      >
        {asg.length > 0 && <div className="sum" style={{ maxWidth: 480 }}><SegBar tasks={asg} /></div>}
        {(() => {
          // Phát hành từng phần: tự ghi phần còn lại (sẽ ra phiếu bổ sung khi xong) – Tài liệu 12 mục 3 ④
          const rest = live.filter((a) => a.status !== "da_phat_hanh");
          return effReports.length > 0 && rest.length > 0 && live.some((a) => a.status === "da_phat_hanh") ? (
            <div className="sum">◑ Đã phát hành từng phần ({live.length - rest.length}/{live.length} chỉ tiêu). Còn lại: <b>{rest.map((a) => a.parameter.name).join(", ")}</b> – xong và duyệt sẽ ra <b>phiếu bổ sung</b> (-B…), không phải làm gì thêm.</div>
          ) : null;
        })()}
      </RecordHead>
      <div className="grid g-2-1" style={{ alignItems: "start" }}>
        <div className="grid" style={{ alignContent: "start" }}>
          <section className="card">
            <div className="card-h" id="chi-tieu"><h2>Chỉ tiêu &amp; kết quả</h2></div>
            <div className="tbl-wrap"><table>
              <thead><tr><th>Chỉ tiêu</th><th>Phân</th><th>Lần</th><th>Trạng thái</th><th>Kết quả</th><th>Người làm</th></tr></thead>
              <tbody>{asg.map((a) => {
                const res = a.result as StoredResult | null;
                const prep = prepStages(a.stages as St[]);
                return (
                  <tr key={a.id}>
                    <td className="wrap sm"><span className="mono">{a.parameter.code}</span> <Link href={`/chi-tieu/${a.id}`}>{a.parameter.name}</Link>{a.formCode && <div className="muted mono">{a.formCode}</div>}{prep.map((x, i) => <div key={i} className="muted">Chuẩn bị: {stageRequirement(x)}{x.note ? <> – <b style={{ fontWeight: 500 }}>{x.note}</b></> : ""}</div>)}</td>
                    <td className="sm">{a.allocation ?? "—"}</td>
                    <td className="sm">{a.attempt}</td>
                    <td className="sm"><span className={`badge ${a.status === "da_nhap" ? "ok" : a.status === "thu_lai" ? "warn" : ""}`}>{ASG_STATUS[a.status] ?? a.status}</span>
                      {a.pause ? <div><span className="badge warn">⏸ {(a.pause as PauseInfo).label}</span>{(a.pause as PauseInfo).note && <span className="muted"> {(a.pause as PauseInfo).note}</span>}</div> : null}
                      {a.unusedReason && <div className="muted">{a.unusedReason}</div>}
                      {a.priority === "gap" && <span className="badge bad">Gấp</span>}
                      {dueOf(a) && a.status !== "thu_lai" && a.status !== "huy" && <div style={{ marginTop: 2 }}><DueTag date={dueOf(a)} today={today} open={!!lateState(a, today)} prefix="Hạn " />{a.dueOn ? <span className="muted"> (hạn riêng)</span> : ""}</div>}
                      {a.reviewKind === "tu_kiem" && <div className="muted">Tự kiểm</div>}</td>
                    <td className="wrap sm">{res?.results.map((r) => <div key={r.key}>{r.label}: <b>{r.published}</b> {r.unit}</div>)}{res?.pass === true && <span className="badge ok">Đạt (nội bộ)</span>}{res?.pass === false && <span className="badge bad">Không đạt (nội bộ)</span>}{(a.deviations as Dev[]).map((d, i) => <div key={i} style={{ color: "var(--warn)" }}>Sai lệch PP: {d.text}</div>)}</td>
                    <td className="sm">{a.technician?.name ?? "—"}{a.sessionId && <div><Link href={`/phien-thu/${a.sessionId}`} className="mono">{sessions.find((x) => x.id === a.sessionId)?.code}</Link></div>}</td>
                  </tr>
                );
              })}</tbody>
            </table></div>
          </section>
          {revs.length > 0 && (
            <section className="card">
              <div className="card-h"><h2>Lịch sử số liệu gốc</h2><span className="r sm muted">Mọi lần chốt/sửa đều giữ lại – không ghi đè (ISO/IEC 17025 mục 7.5)</span></div>
              <div className="card-b" style={{ display: "grid", gap: 12 }}>
                {revs.map((r, idx) => {
                  const prev = revs.slice(0, idx).reverse().find((x) => x.assignmentId === r.assignmentId);
                  const a = asg.find((x) => x.id === r.assignmentId);
                  const inp = (r.inputs ?? {}) as Record<string, unknown>;
                  const before = (prev?.inputs ?? null) as Record<string, unknown> | null;
                  const res = (r.results ?? []) as { label: string; published: string; unit: string | null }[];
                  return (
                    <div key={r.id} style={{ borderLeft: `3px solid var(--${REV[r.kind]?.cls === "ok" ? "ok" : REV[r.kind]?.cls === "bad" ? "bad" : "warn"})`, paddingLeft: 10 }}>
                      <div className="sm"><span className={`badge ${REV[r.kind]?.cls ?? ""}`}>{REV[r.kind]?.label ?? r.kind}</span> <b style={{ fontWeight: 500 }}>{a?.parameter.name}</b>{a && a.attempt > 1 ? ` (lần ${a.attempt})` : ""} <span className="muted">· {r.userName ?? "—"} · {dt(r.at)}</span></div>
                      {r.reason && <div className="sm">Lý do: {r.reason}</div>}
                      <div className="sm" style={{ display: "grid", gridTemplateColumns: "minmax(120px,auto) 1fr", gap: "2px 10px", marginTop: 4 }}>
                        {keysOf(r.assignmentId, inp).filter((k) => before == null || JSON.stringify(before[k] ?? null) !== JSON.stringify(inp[k])).map((k) => {
                          const diff = before != null;
                          return <Fragment key={k}><span className="muted">{labelOf(r.assignmentId, k)}</span><span className="mono" style={diff ? { color: "var(--warn)", fontWeight: 600 } : undefined}>{cell(inp[k])}{diff && <span className="muted" style={{ fontWeight: 400 }}> (trước: {cell(before![k])})</span>}</span></Fragment>;
                        })}
                      </div>
                      {before != null && r.kind !== "sua" && keysOf(r.assignmentId, inp).every((k) => JSON.stringify(before[k] ?? null) === JSON.stringify(inp[k])) && <div className="sm muted">Số đo như lần trước.</div>}
                      {res.length > 0 && <div className="sm muted" style={{ marginTop: 2 }}>Kết quả lúc đó: {res.map((x) => `${x.label} ${x.published}${x.unit ? ` ${x.unit}` : ""}`).join(" · ")}</div>}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
          {reports.length > 0 && (
            <section className="card">
              <div className="card-h" id="phieu-kq"><h2>Phiếu kết quả</h2></div>
              <div className="tbl-wrap"><table><tbody>{reports.map((r) => (
                <tr key={r.id}>
                  <td className="mono"><a href={`/api/phieu/${r.id}`} target="_blank" rel="noopener">{r.no}.pdf</a></td>
                  <td className="sm">{r.status === "hieu_luc" ? <span className="badge ok">Hiệu lực</span> : <span className="badge">Đã bị thay thế</span>} · {r.revision ? "Bản thay thế" : REPORT_KIND[r.kind as ReportKind]} · {r.approverTitle} · {dt(r.issuedAt)}{r.selfIssued && <div className="muted">Tự kiểm, tự phát hành{r.postReview ? ` · hậu kiểm: ${r.postReview === "cho" ? "chờ" : r.postReview === "dat" ? "đạt" : "có vấn đề"}` : ""}</div>}</td>
                  <td className="sm">{r.sentAt ? <>Đã trả: {VIA[r.sentVia ?? ""] ?? r.sentVia} · {dt(r.sentAt)}</> : r.status === "hieu_luc" && can("tiep_nhan.tao") ? (
                    <ActionForm action={markSentAction} className="acts"><input type="hidden" name="reportId" value={r.id} /><input name="debtReason" className="inp" aria-label="Lý do vẫn trả khi chưa thu đủ" placeholder="Lý do nếu chưa thu đủ tiền" style={{ width: 180, height: 32 }} /><select name="via" aria-label="Cách trả kết quả" className="inp" style={{ width: 130, height: 32 }} defaultValue="email">{Object.entries(VIA).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select><button className="btn sm">Ghi nhận đã trả</button></ActionForm>
                  ) : "Chưa trả"}</td>
                </tr>
              ))}</tbody></table></div>
              {can("ket_qua.ban_thay_the") && effReports.length > 0 && !s.reopenReportId && (
                <details className="card-b" style={{ borderTop: "1px solid var(--line)" }}>
                  <summary style={{ cursor: "pointer" }}>Phát hành bản thay thế…</summary>
                  <ActionForm action={reopenAction}>
                    <input type="hidden" name="sampleId" value={s.id} />
                    <div className="field"><label htmlFor="rpid">Phiếu cần thay thế</label><select id="rpid" name="reportId" className="inp">{effReports.map((r) => <option key={r.id} value={r.id}>{r.no}</option>)}</select></div>
                    <div className="field"><label htmlFor="reason">Lý do (in trên bản thay thế)</label><input id="reason" name="reason" className="inp" required placeholder="Sửa tên mẫu theo đề nghị của khách hàng" /></div>
                    <span className="sm muted">Chỉ tiêu cần thử/nhập lại (để trống nếu chỉ sửa thông tin):</span>
                    <div className="perm-grid" style={{ gap: 6 }}>{asg.filter((a) => a.status === "da_phat_hanh").map((a) => <label key={a.id} className="check sm"><input type="checkbox" name="assignmentId" value={a.id} /> {a.parameter.name} <span className="muted mono">({reports.find((r) => r.id === a.reportId)?.no})</span></label>)}</div>
                    <button type="submit" className="btn sm">Mở lại để phát hành bản thay thế</button>
                    <span className="hint">Phiếu hiện tại vẫn hiệu lực đến khi bản thay thế (-R1, -R2…) được duyệt; trang xác thực QR sẽ báo phiếu cũ “đã bị thay thế”.</span>
                  </ActionForm>
                </details>
              )}
            </section>
          )}
          <ActivityPanel entity="sample" entityId={s.id} items={items} staff={allStaff} me={u.id} labelOf={(e, eid) => (e === "chi_dinh_thu" ? asg.find((x) => x.id === eid)?.parameter.name ?? null : null)} />
        </div>
        <div className="grid" style={{ alignContent: "start" }}>
        {can("thu_nghiem.tam_dung") && (pausable.length > 0 || paused.length > 0) && (
          <section className="card">
            <div className="card-h"><h2>Tạm dừng – chờ …</h2></div>
            <div className="card-b" style={{ display: "grid", gap: 12 }}>
              {paused.length > 0 && (
                <ActionForm action={resumeAction}>
                  <b className="sm">Đang tạm dừng</b>
                  {paused.map((a) => <label key={a.id} className="check sm"><input type="checkbox" name="assignmentId" value={a.id} defaultChecked /> {a.parameter.name} – {(a.pause as PauseInfo).label}</label>)}
                  <button type="submit" className="btn sm">Tiếp tục (hạn lùi theo số ngày dừng)</button>
                </ActionForm>
              )}
              {pausable.length > 0 && (
                <ActionForm action={pauseAction}>
                  <b className="sm">Tạm dừng việc chọn</b>
                  {pausable.map((a) => <label key={a.id} className="check sm"><input type="checkbox" name="assignmentId" value={a.id} defaultChecked /> {a.parameter.name}</label>)}
                  <div className="field"><label htmlFor="pcode">Lý do</label><select id="pcode" name="code" className="inp">{Object.entries(PAUSE_REASONS).filter(([k]) => k !== "cho_dong_y_thu_lai").map(([k, v]) => <option key={k} value={k}>{v.label} (theo dõi: {v.watcher})</option>)}</select></div>
                  <div className="field"><label htmlFor="pw">Người theo dõi</label><select id="pw" name="watcherId" className="inp" defaultValue={u.id}>{staff.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
                  <div className="field"><label htmlFor="pn">Ghi rõ</label><input id="pn" name="note" className="inp" placeholder="Khách hẹn gửi thêm 5 viên ngày 03/12" /></div>
                  <div className="field"><label htmlFor="pr">Hẹn xem lại</label><input id="pr" name="reviewOn" type="date" className="inp" /></div>
                  <button type="submit" className="btn sm">Tạm dừng</button>
                </ActionForm>
              )}
            </div>
          </section>
        )}
        {(can("thu_nghiem.nhap") || can("tiep_nhan.tao")) && live.some((a) => !["da_soat_xet", "da_phat_hanh"].includes(a.status)) && (
          <section className="card">
            <div className="card-h"><h2>Thao tác trên việc</h2></div>
            <div className="card-b" style={{ display: "grid", gap: 12 }}>
              {can("thu_nghiem.nhap") && live.some((a) => ["cho_chuan_bi", "dang_chuan_bi", "den_han"].includes(a.status) && !a.pause) && (
                <ActionForm action={notTestableAction}>
                  <b className="sm">Không thử được (mẫu vỡ, hỏng khi thử)</b>
                  <select name="assignmentId" className="inp" aria-label="Việc không thử được">{live.filter((a) => ["cho_chuan_bi", "dang_chuan_bi", "den_han"].includes(a.status) && !a.pause).map((a) => <option key={a.id} value={a.id}>{a.parameter.name}</option>)}</select>
                  <input name="reason" className="inp" aria-label="Lý do không thử được" placeholder="Viên 3 vỡ khi đặt lên máy" required />
                  <button type="submit" className="btn sm">Ghi “Không thử được” – thử lại bằng dự phòng</button>
                </ActionForm>
              )}
              {can("tiep_nhan.tao") && (
                <>
                  <ActionForm action={dueAction}>
                    <b className="sm">Hạn riêng cho một chỉ tiêu (khách hẹn)</b>
                    <select name="assignmentId" className="inp" aria-label="Việc đổi hạn">{live.filter((a) => !["da_soat_xet", "da_phat_hanh"].includes(a.status)).map((a) => <option key={a.id} value={a.id}>{a.parameter.name} – hạn {fmtDate(dueOf(a))}</option>)}</select>
                    <input name="dueOn" type="date" className="inp" aria-label="Hạn mới" required />
                    <input name="reason" className="inp" aria-label="Lý do đổi hạn" placeholder="Khách hẹn trả riêng chỉ tiêu này" required />
                    <button type="submit" className="btn sm">Đổi hạn</button>
                  </ActionForm>
                  <ActionForm action={priorityAction} className="acts">
                    <input type="hidden" name="requestId" value={s.requestId} />
                    <input type="hidden" name="priority" value={s.request.priority === "gap" ? "thuong" : "gap"} />
                    <button type="submit" className="btn sm">{s.request.priority === "gap" ? "Bỏ nhãn Gấp của phiếu" : "Khách yêu cầu gấp – gắn nhãn Gấp"}</button>
                  </ActionForm>
                </>
              )}
            </div>
          </section>
        )}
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
        <section className="card">
          <div className="card-h"><h2>Giao nhận mẫu</h2></div>
          <div className="card-b" style={{ display: "grid", gap: 8 }}>
            {transfers.map((t) => <div key={t.id} className="sm"><b style={{ fontWeight: 500 }}>{t.fromWho} → {t.toWho}</b>{t.location ? ` · ${t.location}` : ""} <span className="muted">· {dt(t.at)}</span>{t.note && <div className="muted">{t.note}</div>}</div>)}
            {transfers.length === 0 && <span className="sm muted">Chưa ghi giao nhận.</span>}
            {u.access.permissions.has("chat_luong.bao_khong_phu_hop") && (
              <ActionForm action={transferAction} resetOnOk>
                <input type="hidden" name="sampleId" value={s.id} />
                <div className="grid g-2" style={{ gap: 8 }}>
                  <div className="field"><label htmlFor="from">Người giao</label><input id="from" name="from" className="inp" defaultValue={u.name} required /></div>
                  <div className="field"><label htmlFor="to">Người nhận</label><input id="to" name="to" className="inp" required /></div>
                </div>
                <div className="field"><label htmlFor="location">Vị trí / nơi để</label><input id="location" name="location" className="inp" placeholder="Bể ngâm 2, kệ B3…" /></div>
                <div className="field"><label htmlFor="tnote">Ghi chú</label><input id="tnote" name="note" className="inp" /></div>
                <button type="submit" className="btn sm">Ghi giao nhận</button>
              </ActionForm>
            )}
          </div>
        </section>
        </div>
      </div>
      {scanned && <ScanDrawer sampleId={s.id} requestId={s.requestId} code={s.code ?? ""} u={u} closeHref={`/mau/${s.id}`} />}
    </div>
  );
}

export default function Page(props: { params: Promise<{ id: string }>; searchParams: Promise<{ quet?: string }> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
