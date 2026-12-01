/**
 * DANH SÁCH CHỈ TIÊU – giao diện chung cho 2 · Chờ thử, 3 · Chờ kiểm, Tra cứu chỉ tiêu (Tài liệu 12 mục 4):
 * bộ lọc sẵn + bộ lọc đã lưu, lọc theo phép thử, tìm, Bảng/Thẻ, tick nhiều → thao tác, phân trang.
 * Bấm mã mẫu / tên chỉ tiêu → trang Chỉ tiêu (/chi-tieu/[id]).
 */
import Link from "next/link";
import { db } from "@/db/client";
import type { CurrentUser } from "@/lib/dal";
import { fmtDate, todayVN } from "@/lib/catalog-core";
import { cleanQuery, listSaved, type ListKey } from "@/lib/list-core";
import { TASK_PRESETS, listTasks, taskTests, type TaskMode, type TaskRow } from "@/lib/task-list";
import { prepStages, stageRequirement, type StageState } from "@/lib/lab-core";
import { Empty, SearchBar } from "./catalog-ui";
import { ListFilters, Pager, ViewToggle } from "./data-list";
import { Bulk, type BulkAction } from "./bulk";
import { DueTag } from "./record";
import { TaskTag } from "./workbench-ui";

export type TaskSP = { q?: string; loc?: string; pt?: string; trang?: string; xem?: string };
const dt = (d: Date | null) => (d ? new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(d) : "—");
const WAITING = ["cho_chuan_bi", "dang_chuan_bi", "den_han"];

function Values({ r }: { r: TaskRow }) {
  if (!r.values.length) return <span className="muted">—</span>;
  return <>{r.values.slice(0, 3).map((x) => {
    const bad = x.checks.some((c) => c.pass === false);
    return <div key={x.key}><span className="muted">{x.label}:</span> <b style={{ color: bad ? "var(--bad)" : undefined }}>{x.value}</b> {x.unit}{x.checks.map((c) => <span key={c.key} className="muted"> · YC {c.print}{c.pass === false ? " ✗" : c.pass ? " ✓" : ""}</span>)}</div>;
  })}{r.values.length > 3 && <span className="muted">+{r.values.length - 3}</span>}</>;
}
const Verdict = ({ r }: { r: TaskRow }) => (
  <>{r.res?.pass === true ? <span className="badge ok">Đạt</span> : r.res?.pass === false ? <span className="badge bad">Không đạt</span> : null}
    {r.flags.length > 0 && <div title={r.flags.map((f) => f.message).join("\n")}><span className="badge warn">⚠ {r.flags.length} cờ</span></div>}</>
);
const Tags = ({ r }: { r: TaskRow }) => (
  <>{r.a.priority === "gap" && <span className="st t-red"><b aria-hidden="true">!</b>Gấp</span>}
    {r.a.reviewNote && WAITING.includes(r.a.status) && <span className="st t-red" title={r.a.reviewNote}><b aria-hidden="true">⚠</b>Bị trả lại</span>}
    {r.a.attempt > 1 && <span className="st t-red"><b aria-hidden="true">⚠</b>Lần {r.a.attempt}</span>}</>
);

export async function TaskListView({ mode, base, list, sp, u, actions, intro }: {
  mode: TaskMode; base: string; list: ListKey; sp: TaskSP; u: CurrentUser; actions: BulkAction[]; intro: React.ReactNode;
}) {
  const today = todayVN();
  const { rows, total, page, pages } = await listTasks(db, mode, { q: sp.q, loc: sp.loc, pt: sp.pt, page: Number(sp.trang) || 1 }, u.id, today);
  const tests = await taskTests(db, mode);
  const saved = await listSaved(db, u.id, list);
  const view = sp.xem === "the" ? "the" : "bang";
  const query = cleanQuery({ q: sp.q, loc: sp.loc, pt: sp.pt }, ["q", "loc", "pt"]);
  const cur = { q: sp.q, loc: sp.loc, pt: sp.pt, xem: sp.xem };
  const canPick = actions.length > 0;
  const pick = (r: TaskRow) => canPick && <input type="checkbox" name="pick" value={r.a.id} aria-label={`Chọn ${r.code} ${r.param}`} />;
  const link = (r: TaskRow) => `/chi-tieu/${r.a.id}`;

  return (
    <>
      {intro}
      <ListFilters base={base} list={list} presets={Object.entries(TASK_PRESETS[mode]).map(([key, label]) => ({ key, label }))} current={sp.loc} query={query} saved={saved} keep={{ xem: sp.xem }} />
      <SearchBar q={sp.q} placeholder="Mã mẫu, số phiếu, khách hàng, tên mẫu, chỉ tiêu" extra={<>
        {sp.loc && <input type="hidden" name="loc" value={sp.loc} />}{sp.xem && <input type="hidden" name="xem" value={sp.xem} />}
        {tests.length > 1 && <div className="field" style={{ width: 230 }}><label htmlFor="pt">Phép thử</label><select id="pt" name="pt" className="inp" defaultValue={sp.pt ?? ""}><option value="">Mọi phép thử</option>{tests.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>}
        <ViewToggle base={base} cur={cur} view={view} />
      </>} />
      <Bulk unit="chỉ tiêu" actions={actions}>
        <section className="card tbl-wrap">
          {rows.length === 0 ? <Empty>{query ? "Không có chỉ tiêu nào khớp bộ lọc." : mode === "cho_thu" ? "Không có chỉ tiêu nào chờ thử." : mode === "cho_kiem" ? "Không có kết quả nào chờ kiểm." : "Chưa có chỉ tiêu nào."}</Empty> : view === "the" ? (
            <div className="lcards">
              {rows.map((r) => (
                <article key={r.a.id} className="lcard">
                  <span className="pick">{pick(r)}</span>
                  <Link href={link(r)} className="mono"><b>{r.code}</b></Link>
                  <div className="sm"><b style={{ fontWeight: 500 }}>{r.param}</b></div>
                  <div className="sm muted">{r.cust} · {r.reqNo}</div>
                  {mode !== "cho_thu" && <div className="sm"><Values r={r} /></div>}
                  <div className="acts" style={{ gap: 6 }}>
                    {mode === "tat_ca" ? <TaskTag a={r.a} today={today} short /> : <DueTag date={r.a.dueOn ?? r.a.expectedOn} today={today} prefix="Hạn " />}
                    <Tags r={r} />{mode !== "cho_thu" && <Verdict r={r} />}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <table>
              <thead><tr>
                {canPick && <th style={{ width: 32 }}><input type="checkbox" data-pick-all aria-label="Chọn tất cả trên trang" /></th>}
                <th>Mẫu</th><th>Chỉ tiêu</th>
                {mode === "cho_thu" && <><th>Thử từ</th><th>Hạn</th><th>Chuẩn bị</th></>}
                {mode === "cho_kiem" && <><th>Kết quả</th><th>Đánh giá</th><th>Người nhập · lúc</th><th>Hạn</th></>}
                {mode === "tat_ca" && <><th>Bước</th><th>Kết quả</th><th>Người làm</th><th>Hạn</th></>}
              </tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.a.id}>
                    {canPick && <td>{pick(r)}</td>}
                    <td className="mono sm"><Link href={link(r)}>{r.code}</Link><div className="muted">{r.reqNo}</div></td>
                    <td className="wrap sm"><Link href={link(r)} style={{ fontWeight: 500 }}>{r.param}</Link><div className="muted">{r.cust}</div><div className="acts" style={{ gap: 4 }}><Tags r={r} />{r.a.pause ? <span className="st t-orange"><b aria-hidden="true">⏸</b>{(r.a.pause as { label: string }).label}</span> : null}</div></td>
                    {mode === "cho_thu" && <>
                      <td className="sm">{r.readyOn > today ? <span className="muted" title="Theo kế hoạch chuẩn bị (ví dụ dưỡng hộ đủ ngày)">{fmtDate(r.readyOn)}</span> : <span>Đã tới</span>}</td>
                      <td className="sm"><DueTag date={r.a.dueOn ?? r.a.expectedOn} today={today} /></td>
                      <td className="wrap sm muted">{prepStages(r.a.stages as StageState[]).map((x, i) => <div key={i}>{stageRequirement(x)}</div>)}</td>
                    </>}
                    {mode === "cho_kiem" && <>
                      <td className="wrap sm"><Values r={r} /></td>
                      <td className="sm"><Verdict r={r} /></td>
                      <td className="sm">{r.by ?? "—"}{r.a.enteredBy === u.id && <span className="muted"> (bạn)</span>}<div className="muted">{dt(r.a.enteredAt)}</div></td>
                      <td className="sm"><DueTag date={r.a.dueOn ?? r.a.expectedOn} today={today} /></td>
                    </>}
                    {mode === "tat_ca" && <>
                      <td className="sm"><TaskTag a={r.a} today={today} short /></td>
                      <td className="wrap sm"><Values r={r} /><Verdict r={r} /></td>
                      <td className="sm">{r.by ?? "—"}</td>
                      <td className="sm"><DueTag date={r.a.dueOn ?? r.a.expectedOn} today={today} open={!["da_soat_xet", "da_phat_hanh", "huy"].includes(r.a.status) && !r.a.pause} /></td>
                    </>}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </Bulk>
      <Pager base={base} cur={cur} page={page} pages={pages} total={total} unit="chỉ tiêu" />
    </>
  );
}
