import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, contact, intakeBatch, materialGroup, payment, report, request, sample, testParameter, testPrice, user } from "@/db/schema";
import { billedSamples, requestMoney } from "@/lib/money-core";
import { capabilityReview } from "@/lib/b13-core";
import { packagesOf } from "@/lib/package-core";
import { LAB_VIEW, requireAnyPermission } from "@/lib/dal";
import { fmtDate, fmtMoney, todayVN } from "@/lib/catalog-core";
import { PAUSABLE, checkSufficiency, groupSetup, nameConflicts } from "@/lib/lab-core";
import { REQUEST_STEPS, primaryFor, progressSummary, requestFlags, requestStep } from "@/lib/workbench-core";
import { filesOf, markMentionsRead, timeline } from "@/lib/activity-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { ActivityPanel } from "@/components/activity-panel";
import { Drawer, Legend, MoreMenu, SegBar, StatusTag, Tabs, TaskTag } from "@/components/workbench-ui";
import { DueTag, RecordHead, RelatedCard, type Fact, type Smart } from "@/components/record";
import { PrimaryHotkey } from "@/components/wb-client";
import { confirmRequestAction } from "../actions";
import { CHANGE_TITLE, ChangeForm, FilesTab, LinesTab, MoneyTab, ReportsTab, SamplesTab, type SampleInfo } from "./tabs";
import { TaskDrawer } from "./task-drawer";

export const metadata: Metadata = { title: "Phiếu yêu cầu" };
type SP = { the?: string; viec?: string; mo?: string; ct?: string };
type St = { startedAt?: string | null };

/**
 * M3 – BÀN LÀM VIỆC CỦA PHIẾU YÊU CẦU (Tài liệu 09 mục 11.3): thanh tiến trình 6 bước, một nút chính theo thứ tự ưu tiên,
 * nút thông minh, ma trận mẫu × chỉ tiêu (bấm ô mở khung việc M4), thẻ, menu ⋯, nhật ký bên phải.
 */
async function Content({ params: routeParams, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  const u = await requireAnyPermission(LAB_VIEW);
  const { id } = await routeParams;
  const sp = await searchParams;
  const r = await db.query.request.findFirst({ where: eq(request.id, id), with: { customer: true, lines: { with: { parameter: true } } } });
  if (!r) notFound();
  const has = (p: Parameters<typeof u.access.permissions.has>[0]) => u.access.permissions.has(p);
  const draft = r.status === "nhap";
  const today = todayVN();
  const samples = await db.select().from(sample).where(eq(sample.requestId, id)).orderBy(asc(sample.seq));
  const grp = await db.query.materialGroup.findFirst({ where: eq(materialGroup.no, r.groupNo) });
  const params = grp ? await db.select().from(testParameter).where(eq(testParameter.groupId, grp.id)).orderBy(asc(testParameter.code)) : [];
  const prices = params.length && draft ? await db.select().from(testPrice).where(inArray(testPrice.parameterId, params.map((p) => p.id))) : [];
  const contacts = await db.select().from(contact).where(eq(contact.customerId, r.customerId));
  const setup = await groupSetup(db, r.groupNo);
  const lineCodes = r.lines.map((l) => l.parameter.code);
  const asg = samples.length && !draft ? await db.query.assignment.findMany({ where: inArray(assignment.sampleId, samples.map((s) => s.id)), with: { parameter: { columns: { code: true, name: true } } } }) : [];
  const reports = samples.length && !draft ? await db.select().from(report).where(inArray(report.sampleId, samples.map((s) => s.id))).orderBy(asc(report.issuedAt)) : [];
  const nOf = (l: { parameterId: string }) => (samples.length ? billedSamples(l, samples, asg) : 1);
  const total = r.lines.reduce((t, l) => t + (l.appliedPrice ?? 0) * l.qty * nOf(l), 0);
  const money = r.status === "da_tiep_nhan" ? (await requestMoney(db, [r.id])).get(r.id) : null;
  const canMoney = has("tai_chinh.cong_no");
  const pays = money && (canMoney || has("tiep_nhan.tao")) ? await db.select().from(payment).where(eq(payment.requestId, r.id)) : [];
  const files = await filesOf(db, "request", r.id);
  await markMentionsRead(db, u.id, "request", r.id);
  const items = await timeline(db, "request", r.id);
  const staff = await db.select({ id: user.id, name: user.name }).from(user).where(eq(user.active, true)).orderBy(asc(user.name));
  const capIssues = draft && r.lines.length && has("tiep_nhan.tao") ? await capabilityReview(db, r.id, today) : [];

  // Kiểm khai mẫu (K04, K05) – như trang phiếu cũ
  const info: SampleInfo[] = samples.map((s) => {
    const attrs = s.attrs as Record<string, unknown>;
    const missing = lineCodes.flatMap((c) => setup.forms.get(c)?.spec.sampleParams ?? []).filter((p) => attrs[p.key] == null || attrs[p.key] === "").map((p) => p.label);
    return { s, attrs, suf: checkSufficiency(setup.sampling, lineCodes, attrs, s.receivedQty), conflicts: nameConflicts(s.nameRaw, attrs), missing: [...new Set(missing)] };
  });
  const blocking = draft ? [...(samples.length ? [] : ["Chưa khai mẫu"]), ...(r.lines.length ? [] : ["Chưa chọn chỉ tiêu"]), ...(r.lines.some((l) => l.pricePending) ? ["Giá chờ Giám đốc duyệt"] : []), ...info.filter((x) => x.missing.length).map((x) => `Mẫu ${x.s.seq}: chưa khai ${x.missing.join(", ").toLowerCase()}`)] : [];
  const shorts = info.filter((x) => x.suf.level === "khong_du");

  // Tiến độ, bước, nút chính
  const live = asg.filter((a) => a.status !== "huy" && a.status !== "thu_lai");
  const unsent = reports.filter((x) => x.status === "hieu_luc" && !x.sentAt).length;
  const tasks = asg.map((a) => ({ ...a, started: !["cho_chuan_bi", "den_han", "cho_gui"].includes(a.status) || !!a.inputs || (a.stages as St[]).some((x) => x.startedAt) }));
  const step = requestStep({ status: r.status, tasks, unsentReports: unsent, moneyDue: money?.due ?? null });
  const flags = requestFlags({ priority: r.priority, tasks: asg });
  const openOf = (sid: string) => live.filter((a) => a.sampleId === sid && a.status !== "da_phat_hanh");
  const readySamples = samples.filter((s) => { const o = openOf(s.id); return o.length > 0 && o.every((a) => a.status === "da_soat_xet"); }).length;
  const partialSamples = samples.filter((s) => { const o = openOf(s.id); return o.some((a) => a.status === "da_soat_xet") && o.some((a) => a.status !== "da_soat_xet"); }).length;
  const primary = primaryFor({ requestId: r.id, step, can: { nhan: has("tiep_nhan.tao"), duyet: has("ket_qua.duyet"), tungPhan: has("ket_qua.phat_hanh_tung_phan"), tra: has("tiep_nhan.tao"), thu: canMoney }, readySamples, partialSamples, unsentReports: unsent, moneyDue: money?.due ?? null });

  // Thẻ
  const tabList = draft
    ? [{ key: "mau", label: "Mẫu", count: samples.length }, { key: "chi-tieu", label: "Chỉ tiêu và giá", count: r.lines.length }, { key: "tep", label: "Tệp", count: files.length }]
    : [{ key: "tien-do", label: "Tiến độ" }, { key: "mau", label: "Mẫu", count: samples.length }, { key: "chi-tieu", label: "Chỉ tiêu và giá", count: r.lines.length }, { key: "phieu", label: "Phiếu kết quả", count: reports.length }, { key: "tien", label: "Tiền" }, { key: "tep", label: "Tệp", count: files.length }];
  const tab = tabList.some((t) => t.key === sp.the) ? sp.the! : tabList[0].key;
  const base = `/tiep-nhan/${r.id}`;
  const here = `${base}?the=${tab}${sp.ct ? `&ct=${sp.ct}` : ""}`;

  // Ma trận mẫu × chỉ tiêu (D15: cuộn được, cố định cột mã mẫu, lọc theo chỉ tiêu)
  const cols = [...r.lines].sort((a, b) => a.parameter.code.localeCompare(b.parameter.code)).filter((l) => !sp.ct || l.parameterId === sp.ct);
  const rowsM = samples.filter((s) => s.code);
  const cellOf = (sid: string, pid: string) => {
    const list = asg.filter((a) => a.sampleId === sid && a.parameterId === pid).sort((a, b) => b.attempt - a.attempt);
    return list.find((a) => a.status !== "thu_lai") ?? list[0] ?? null;
  };
  const codeOf = (sid: string) => samples.find((x) => x.id === sid)?.code ?? "";
  const labelOf = (entity: string, eid: string | null) => {
    if (entity === "mau") return codeOf(eid ?? "") || null;
    if (entity === "chi_dinh_thu") { const a = asg.find((x) => x.id === eid); return a ? `${codeOf(a.sampleId)} · ${a.parameter.name}` : null; }
    return null;
  };

  // Menu ⋯ (thao tác ít dùng) – chỉ hiện mục người dùng có quyền
  const canRecv = has("tiep_nhan.tao") && r.status === "da_tiep_nhan";
  const more = [
    ...(canRecv ? [{ label: "＋ Thêm mẫu", href: `${here}&mo=them-mau` }, { label: "＋ Thêm chỉ tiêu", href: `${here}&mo=them-ct` }, { label: "✕ Hủy chỉ tiêu", href: `${here}&mo=huy-ct` }, { label: "✕ Hủy mẫu", href: `${here}&mo=huy-mau` }] : []),
    ...(has("thu_nghiem.tam_dung") && r.status === "da_tiep_nhan" ? [{ label: "⏸ Tạm dừng cả phiếu", href: `${here}&mo=tam-dung` }] : []),
    ...(canRecv ? [{ label: r.priority === "gap" ? "Bỏ nhãn Gấp" : "Khách cần gấp – gắn nhãn Gấp", href: `${here}&mo=gap` }] : []),
    ...(r.status === "da_tiep_nhan" ? ["sep" as const, { label: "In tem", href: `${base}/tem` }, { label: "Biên bản thử nghiệm (theo mẫu)", href: `${base}?the=mau` }] : []),
    ...(draft && has("tiep_nhan.tao") ? [{ label: "In báo giá", href: `${base}/bao-gia` }] : []),
    ...(has("tiep_nhan.tao") && r.status !== "huy" ? ["sep" as const, { label: "Hủy phiếu…", href: `${here}&mo=huy-phieu`, danger: true }] : []),
  ];
  const liveSamples = samples.filter((x) => x.code && !["huy", "da_phat_hanh", "da_tra"].includes(x.status));
  const cancellable = asg.filter((a) => a.status !== "huy" && a.status !== "thu_lai" && a.status !== "da_phat_hanh" && liveSamples.some((x) => x.id === a.sampleId));
  const pausableIds = live.filter((a) => PAUSABLE.includes(a.status) && !a.pause).map((a) => a.id);

  // Hàng thông tin chính + hồ sơ liên quan (cột phải)
  const facts: Fact[] = [
    { label: "Khách hàng", value: has("danh_muc.khach_hang.xem") ? <Link href={`/danh-muc/khach-hang/${r.customerId}`}>{r.customer.name}</Link> : r.customer.name },
    { label: "Ngày nhận", value: fmtDate(r.receivedOn) },
    { label: "Hạn trả", value: r.dueOn ? <DueTag date={r.dueOn} today={today} open={step === 1} /> : "—" },
    ...(money
      ? [{ label: "Thành tiền", value: money.billed > 0 ? `${fmtMoney(money.billed)} đ` : "Không tính tiền" }, ...(money.billed > 0 ? [money.due > 0 ? { label: "Còn nợ", value: `${fmtMoney(money.due)} đ`, tone: "bad" as const } : { label: "Còn nợ", value: "✓ Đã thu đủ", tone: "ok" as const }] : [])]
      : draft ? [{ label: "Thành tiền dự kiến", value: `${fmtMoney(total)} đ` }] : []),
  ];
  const related: Smart[] = [
    { kind: "mau", count: samples.length, label: "Mẫu", href: `${base}?the=mau` },
    draft ? { kind: "chi_tieu", count: r.lines.length, label: "Chỉ tiêu", href: `${base}?the=chi-tieu` } : { kind: "chi_tieu", count: live.length, label: "Chỉ tiêu", href: `${base}?the=tien-do`, title: "Mỗi chỉ tiêu của một mẫu là một việc" },
    ...(!draft ? [{ kind: "ok" as const, count: reports.filter((x) => x.status === "hieu_luc").length, label: `Phiếu kết quả${unsent ? ` · ${unsent} chưa trả` : ""}`, href: `${base}?the=phieu` }] : []),
    ...(money ? [{ kind: "khach" as const, icon: "tien" as const, label: "Tiền của phiếu", href: `${base}?the=tien` }] : []),
    ...(draft ? [{ kind: "khach" as const, icon: "tien" as const, label: "Báo giá", href: `${base}/bao-gia` }] : []),
    ...(flags.paused > 0 ? [{ count: flags.paused, label: "Việc đang chờ", href: `${base}?the=tien-do` }] : []),
    { count: files.length, label: "Tệp", href: `${base}?the=tep` },
  ];

  return (
    <div className="page" style={{ maxWidth: 1440 }}>
      <PrimaryHotkey />
      <Crumb items={[["Phiếu yêu cầu", "/tiep-nhan"], [r.no ?? "Phiếu nháp"]]} />
      <RecordHead
        kind="phieu" eyebrow={<>Phiếu yêu cầu{grp ? ` · ${grp.name}` : ""}</>} mono={!!r.no}
        title={r.no ?? "Phiếu yêu cầu (nháp)"}
        tags={<>
          {flags.urgent && <StatusTag tone="red" sym="!" text="Gấp" />}
          {flags.partial && <StatusTag tone="green" sym="◑" text="Phát hành một phần" />}
          {flags.paused > 0 && <StatusTag tone="orange" sym="⏸" text={`${flags.paused} việc tạm dừng`} />}
          {r.status === "huy" && <StatusTag tone="red" sym="✕" text={`Đã hủy: ${r.cancelReason ?? ""}`} />}
          {r.batchId && <BatchTag id={r.batchId} />}
        </>}
        facts={facts}
        actions={<>
          {primary?.key === "nhan" && (
            <ActionForm action={confirmRequestAction} className="">
              <input type="hidden" name="requestId" value={r.id} />
              <div className="stack-8 at-end">
                {capIssues.some((i) => i.level === "canh_bao") && <input name="capabilityNote" className="inp" style={{ width: 320 }} aria-label="Cách xử lý vấn đề năng lực đã thống nhất với khách" placeholder="Cách xử lý vấn đề năng lực đã thống nhất với khách" />}
                {shorts.length > 0 && <label className="check sm"><input type="checkbox" name="allowShort" /> {shorts.length} mẫu thiếu số lượng – khách đồng ý nhận thiếu</label>}
                <button type="submit" className="btn pri" data-primary disabled={blocking.length > 0} title={blocking.join(" · ") || "Cấp số phiếu, mã mẫu, chốt biểu mẫu, phân viên, hạn từng việc (Ctrl+Enter)"}>Nhận mẫu</button>
                {blocking.length > 0 && <span className="err" style={{ margin: 0, textAlign: "right" }}>Chưa nhận được: {blocking.join(" · ")}</span>}
              </div>
            </ActionForm>
          )}
          {primary && primary.key !== "nhan" && <Link className="btn pri" data-primary href={primary.href!} title={primary.title}>▶ {primary.label}</Link>}
          <MoreMenu items={more} />
        </>}
        steps={REQUEST_STEPS} current={step} stepLabel="Bước của phiếu yêu cầu"
      >
        {!draft && <div className="sum">{progressSummary(asg) || "Chưa có việc."}</div>}
        {draft && capIssues.length > 0 && (
          <div className="sum stack-4"><b>Xem xét năng lực (ISO/IEC 17025 mục 7.1):</b>{capIssues.map((i, k) => <span key={k} style={{ color: i.level === "canh_bao" ? "var(--warn-fg)" : undefined }}>{i.level === "canh_bao" ? "⚠" : "ℹ"} {i.text}</span>)}</div>
        )}
        {draft && info.some((x) => x.conflicts.length) && <div className="sum text-bad">⚠ Có tên mẫu mâu thuẫn thuộc tính (K04) – xác nhận với khách trước khi nhận.</div>}
      </RecordHead>

      <div className="wb">
        <div style={{ minWidth: 0 }}>
          <Tabs base={base} current={tab} items={tabList} />
          {tab === "tien-do" && (
            rowsM.length === 0 ? <section className="card card-b muted">Chưa có mẫu đã cấp mã.</section> : (
              <section className="card">
                <div className="card-h">
                  <h2>Tiến độ · {rowsM.length} mẫu × {r.lines.length} chỉ tiêu</h2>
                  {r.lines.length > 1 && (
                    <form className="r acts" action={base} method="get">
                      <input type="hidden" name="the" value="tien-do" />
                      <select name="ct" className="inp sm" style={{ width: 220 }} defaultValue={sp.ct ?? ""} aria-label="Lọc theo chỉ tiêu"><option value="">Mọi chỉ tiêu</option>{r.lines.map((l) => <option key={l.parameterId} value={l.parameterId}>{l.parameter.name}</option>)}</select>
                      <button className="btn sm">Lọc</button>
                    </form>
                  )}
                </div>
                <div className="matrix-wrap has-cards">
                  <table className="matrix">
                    <thead><tr><th className="stick">Mẫu</th><th>Tiến độ</th>{cols.map((l) => <th key={l.id}>{l.parameter.name}</th>)}</tr></thead>
                    <tbody>{rowsM.map((s) => (
                      <tr key={s.id}>
                        <td className="stick mono sm"><Link href={`/mau/${s.id}`}>{s.code}</Link></td>
                        <td style={{ minWidth: 120 }}><SegBar tasks={asg.filter((a) => a.sampleId === s.id)} legend={false} /></td>
                        {cols.map((l) => { const a = cellOf(s.id, l.parameterId); return <td key={l.id}>{a ? <TaskTag a={a} today={today} short href={`${here}&viec=${a.id}`} /> : <span className="muted">—</span>}</td>; })}
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
                <div className="matrix-cards card-b">
                  {rowsM.map((s) => (
                    <div key={s.id} className="card card-b stack-8">
                      <div className="acts"><Link href={`/mau/${s.id}`} className="mono"><b>{s.code}</b></Link></div>
                      <SegBar tasks={asg.filter((a) => a.sampleId === s.id)} />
                      {cols.map((l) => { const a = cellOf(s.id, l.parameterId); return a ? <div key={l.id} className="acts" style={{ justifyContent: "space-between" }}><span className="sm">{l.parameter.name}</span><TaskTag a={a} today={today} short href={`${here}&viec=${a.id}`} /></div> : null; })}
                    </div>
                  ))}
                </div>
                <div className="card-b div-t"><Legend /><div className="sm muted" style={{ marginTop: 4 }}>Bấm một ô để xem chi tiết việc và làm bước tiếp theo.</div></div>
              </section>
            )
          )}
          {tab === "mau" && <SamplesTab r={r} info={info} setup={setup} draft={draft} asg={asg} contacts={contacts} />}
          {tab === "chi-tieu" && <LinesTab r={r} setup={setup} draft={draft} params={params} prices={prices} nOf={nOf} total={total} sampleCount={samples.length} canPrice={has("tiep_nhan.sua_gia")} canOutsource={has("thu_nghiem.thue_ngoai")} today={today} packages={draft ? await packagesOf(db, r.groupNo) : []} canApprovePrice={has("ket_qua.duyet")} issuedOf={(pid) => new Set(asg.filter((a) => a.parameterId === pid && a.status === "da_phat_hanh").map((a) => a.sampleId)).size} />}
          {tab === "phieu" && <ReportsTab reports={reports} samples={samples} requestId={r.id} canSend={has("tiep_nhan.tao")} />}
          {tab === "tien" && <MoneyTab requestId={r.id} money={money} pays={pays} canMoney={canMoney} today={today} />}
          {tab === "tep" && <FilesTab requestId={r.id} files={files} samples={samples} />}
        </div>
        <aside>
          <RelatedCard items={related} />
          <ActivityPanel entity="request" entityId={r.id} items={items} staff={staff} me={u.id} labelOf={labelOf} />
        </aside>
      </div>

      {sp.viec && <TaskDrawer id={sp.viec} u={u} closeHref={here} staff={staff} groupNo={r.groupNo} />}
      {sp.mo && CHANGE_TITLE[sp.mo] && (
        <Drawer closeHref={here} title={CHANGE_TITLE[sp.mo]} sub={<>Phiếu {r.no ?? "nháp"} · mọi thay đổi ghi nhật ký, có lý do, không xóa</>}>
          <ChangeForm kind={sp.mo} r={r} live={liveSamples} cancellable={cancellable} params={params} setup={setup} staff={staff} me={u.id} pausableIds={pausableIds} />
        </Drawer>
      )}
    </div>
  );
}

/** Nhãn đợt nhận – bấm về màn hình tiến độ chung của đợt */
async function BatchTag({ id }: { id: string }) {
  const b = await db.query.intakeBatch.findFirst({ where: eq(intakeBatch.id, id), columns: { code: true } });
  return b ? <StatusTag tone="blue" sym="▦" text={`Lần nhận ${b.code}`} href={`/tiep-nhan/dot/${id}`} /> : null;
}

export default function Page(props: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
