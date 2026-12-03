import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, desc, eq, gte } from "drizzle-orm";
import { db } from "@/db/client";
import { envLog, room, testSession } from "@/db/schema";
import { requireUser } from "@/lib/dal";
import { fmtDate, fmtMoney, todayVN } from "@/lib/catalog-core";
import { dueCount, myWork, type DueCount, type WorkItem } from "@/lib/mywork-core";
import { DueTag } from "@/components/record";
import { ObjIcon } from "@/components/icons";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { StatusTag, TaskTag } from "@/components/workbench-ui";
import { PrimaryHotkey } from "@/components/wb-client";
import { logEnvAction, startBatchAction } from "../phien-thu/actions";

export const metadata: Metadata = { title: "Việc của tôi" };
type SP = { pt?: string };
const hm = (d: Date) => d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
const taskHref = (x: WorkItem) => `/chi-tieu/${x.a.id}`;
// Quy ước 3 màu hạn (lib/due.ts): đỏ quá hạn · vàng hôm nay · xanh còn hạn
const TONE = { do: "red", cam: "yellow", xanh: "green" } as const;
function DueCounts({ c }: { c: DueCount }) {
  return <>
    {c.red > 0 && <StatusTag tone="red" sym="!" text={`${c.red} quá hạn`} />}
    {c.yellow > 0 && <StatusTag tone="yellow" sym="◷" text={`${c.yellow} hạn hôm nay`} />}
    {c.green > 0 && <StatusTag tone="green" sym="◷" text={`${c.green} còn hạn`} />}
  </>;
}

/** M1 – Việc của tôi (Tài liệu 09 mục 11.1): mở ra là biết làm gì tiếp, không phải đi tìm */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireUser();
  const sp = await searchParams;
  // Tài liệu 12: không giao việc – mọi người có quyền thử thấy chung một danh sách
  const scope = "phong" as const;
  const today = todayVN();
  const w = await myWork(db, { id: u.id, perms: u.access.permissions }, today, { scope, key: sp.pt || null });
  const has = (p: Parameters<typeof u.access.permissions.has>[0]) => u.access.permissions.has(p);
  const canEnter = has("thu_nghiem.nhap");
  const rooms = await db.select().from(room).where(eq(room.active, true)).orderBy(asc(room.name));
  const env = await db.select().from(envLog).where(gte(envLog.at, new Date(`${today}T00:00:00+07:00`))).orderBy(desc(envLog.at));
  const roomsNoEnv = rooms.filter((r) => !env.some((e) => e.roomId === r.id));
  const openSessions = await db.select().from(testSession).where(and(eq(testSession.status, "mo"), eq(testSession.technicianId, u.id))).orderBy(desc(testSession.startedAt));
  const nothing = !w.testGroups.length && !w.returned.length && !w.retests.length;
  const d = w.desk;
  const waitCount = w.toCheck.length + w.selfCheck.length + w.toApprove.length + (w.postReview?.wait ?? 0) + w.paused.length + w.eqWarn.length + w.delay.length
    + d.drafts + d.price + d.unsent + (d.debt?.customers ?? 0);

  // 4 ô số đầu trang: vai thử nghiệm xem theo hạn; vai khác xem những gì chờ mình
  const all = [...new Map([...w.testGroups.flatMap((g) => g.items), ...w.returned, ...w.retests].map((x) => [x.a.id, x])).values()];
  const due = dueCount(all, today);
  const tiles: { l: string; v: React.ReactNode; sub: string; cls?: string }[] = w.testerView
    ? [
      { l: "Quá hạn", v: due.red, sub: "việc cần làm ngay", cls: due.red ? "text-bad" : "" },
      { l: "Hạn hôm nay", v: due.yellow, sub: "việc", cls: due.yellow ? "text-warn" : "" },
      { l: "Còn hạn", v: due.green, sub: `đã tới ngày thử · ${w.upcoming.length} việc sắp tới`, cls: due.green ? "text-ok" : "" },
      { l: "Bị trả lại, thử lại", v: new Set([...w.returned, ...w.retests].map((x) => x.a.id)).size, sub: "cần làm lại" },
    ]
    : w.kpi ? [] : [
      ...(has("tiep_nhan.tao") ? [
        { l: "Mẫu quá hạn trả", v: d.overdue, sub: "báo khách", cls: d.overdue ? "text-bad" : "" },
        { l: "Phiếu nháp", v: d.drafts, sub: "chưa nhận mẫu" },
        { l: "Chờ trả khách", v: d.unsent, sub: "phiếu kết quả" },
      ] : []),
      ...(d.debt ? [{ l: "Khách còn nợ", v: d.debt.customers, sub: `${fmtMoney(d.debt.amount)} đ` }] : []),
    ];
  if (!tiles.length && w.kpi) tiles.push(
    { l: "Việc trễ hạn", v: `${w.kpi.latePct} %`, sub: `${w.kpi.late}/${w.kpi.openTasks} việc đang mở`, cls: w.kpi.late ? "text-bad" : "" },
    { l: "Việc tạm dừng", v: w.kpi.paused, sub: "đang chờ" },
    { l: "Mẫu chờ duyệt", v: w.kpi.waitApprove, sub: "phát hành phiếu" },
    { l: "Nợ quá 30 ngày", v: <span className="money">{fmtMoney(w.kpi.debt30)} đ</span>, sub: "mọi khách" },
  );

  return (
    <div className="page">
      <PrimaryHotkey />
      <div className="phead">
        <div className="t"><div className="xs muted">{new Date().toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })} · {u.name}</div><h1>Việc của tôi</h1></div>
        <div className="acts">
          {w.testerView && w.testKeys.length > 1 && (
            <form action="/viec" method="get" className="acts">
              <select name="pt" className="inp" style={{ width: 220 }} defaultValue={sp.pt ?? ""} aria-label="Lọc theo phép thử"><option value="">Mọi phép thử</option>{w.testKeys.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
              <button className="btn">Lọc</button>
            </form>
          )}
        </div>
      </div>

      {tiles.length > 0 && (
        <div className="grid g-4" style={{ marginBottom: 20 }}>
          {tiles.slice(0, 4).map((t) => <div key={t.l} className="card kpi"><div className="l">{t.l}</div><div className={`v ${t.cls ?? ""}`}>{t.v}</div><div className="sm muted">{t.sub}</div></div>)}
        </div>
      )}

      <div className={`grid ${w.testerView ? "g-2-1" : ""}`} style={{ alignItems: "start" }}>
        <div className="grid" style={{ alignContent: "start" }}>
          {/* ===== 1. LÀM NGAY (chỉ vai thử nghiệm / Trưởng phòng) ===== */}
          {w.testerView && <section className="card">
            <div className="card-h"><ObjIcon kind="chi_tieu" size="s" /><h2>Làm ngay · {all.length} chỉ tiêu</h2><span className="r sm muted">Gom theo phép thử · quá hạn và Gấp lên đầu</span></div>
            {nothing && <div className="card-b">Không có việc nào cần làm ngay.{w.next ? <> Việc tới ngày thử tiếp theo: <b>{fmtDate(w.next)}</b>.</> : ""}</div>}
            {w.returned.length > 0 && (
              <div className="work-row red">
                <div className="t"><b>⚠ Bị trả lại · {w.returned.length}</b>
                  {w.returned.map((x) => <div key={x.a.id} className="sm"><Link href={taskHref(x)} className="mono">{x.s.code}</Link> · {x.p.name}: <b className="fw-5">{x.a.reviewNote}</b></div>)}</div>
                {canEnter && w.returned.map((x) => <ActionForm key={x.a.id} action={startBatchAction} className=""><input type="hidden" name="assignmentId" value={x.a.id} /><button className="btn sm">Sửa {x.s.code}</button></ActionForm>)}
              </div>
            )}
            {w.testGroups.map((g, i) => (
              <div key={g.key} className={`work-row ${g.late ? "red" : g.today ? "yellow" : "green"}`}>
                <div className="t">
                  <div className="acts">
                    <b>{g.name}</b>
                    <DueCounts c={{ red: g.late, yellow: g.today, green: g.items.length - g.late - g.today }} />
                    {g.urgent > 0 && <StatusTag tone="red" sym="!" text={`${g.urgent} gấp`} />}
                    {g.retests > 0 && <StatusTag tone="red" sym="⚠" text={`${g.retests} thử lại`} />}
                  </div>
                  <details className="sm"><summary className="muted">{g.samples} mẫu · {g.requests} phiếu{g.firstDue ? ` · hạn sớm nhất ${fmtDate(g.firstDue)}` : ""} · {g.items.slice(0, 3).map((x, k) => <span key={x.a.id} className="mono nowrap">{k ? ", " : ""}{x.s.code}</span>)}{g.items.length > 3 ? ` +${g.items.length - 3}` : ""}</summary>
                    <div className="stack-4" style={{ marginTop: 8 }}>{g.items.map((x) => <div key={x.a.id}><Link href={taskHref(x)} className="mono">{x.s.code}</Link> · {x.cust} · phiếu {x.reqNo} · <DueTag date={x.due} today={today} prefix="hạn " /></div>)}</div></details>
                </div>
                {canEnter && (
                  <ActionForm action={startBatchAction} className="">
                    {g.items.map((x) => <input key={x.a.id} type="hidden" name="assignmentId" value={x.a.id} />)}
                    <button className={`btn ${i === 0 ? "pri" : ""}`} {...(i === 0 ? { "data-primary": true } : {})}>{g.items.length > 1 ? `Thử cùng lúc ${g.samples} mẫu` : "Nhập kết quả"}</button>
                  </ActionForm>
                )}
                {g.key && !g.key.startsWith("p:") && <Link className="btn sm ghost" href={`/phien-thu/giay?pt=${encodeURIComponent(g.key)}`}>Phiếu ghi giấy</Link>}
              </div>
            ))}
            {w.retests.length > 0 && (
              <div className="work-row">
                <div className="t"><b>⚠ Thử lại · {w.retests.length}</b>
                  {w.retests.map((x) => <div key={x.a.id} className="sm"><Link href={taskHref(x)} className="mono">{x.s.code}</Link> · {x.p.name} · lần {x.a.attempt} · <span style={{ color: x.a.allocation?.startsWith("⚠") ? "var(--bad-fg)" : undefined }}>{x.a.allocation ?? "mẫu dự phòng"}</span></div>)}</div>
              </div>
            )}
            {(canEnter || has("thu_nghiem.phan_cong")) && (
              <p className="card-b sm muted div-t" style={{ margin: 0 }}>
                Đây là việc đã tới ngày thử của cả phòng – ai rảnh thì làm. Danh sách đầy đủ, tick từng mẫu để nhập: <Link href="/cho-thu">2 · Chờ thử</Link>. Kết quả đã nhập chờ kiểm: <Link href="/cho-kiem">3 · Chờ kiểm</Link>.
              </p>
            )}
          </section>}

          {/* ===== 4. SẮP TỚI ===== */}
          {w.testerView && <section className="card">
            <div className="card-h"><h2>Sắp tới · {w.upcoming.length}</h2><span className="r sm muted">tới ngày thử vào ngày làm việc kế tiếp</span></div>
            {w.upcoming.length === 0 ? <div className="card-b muted sm">Không có việc tới ngày thử vào ngày mai.</div> : (
              <div className="tbl-wrap"><table className="stack-sm"><tbody>{w.upcoming.map((x) => (
                <tr key={x.a.id}><td className="mono sm"><Link href={taskHref(x)}>{x.s.code}</Link></td><td className="sm wrap">{x.p.name} · {x.cust}</td><td><TaskTag a={x.a} today={today} short /></td></tr>
              ))}</tbody></table></div>
            )}
          </section>}
          {!w.testerView && waitCount === 0 && <section className="card card-b muted sm">Hôm nay chưa có việc nào chờ bạn.</section>}
        </div>

        <div className="grid" style={{ alignContent: "start" }}>
          {w.testerView && w.kpi && (
            <section className="card">
              <div className="card-h"><h2>Chỉ số phòng</h2></div>
              <div className="card-b stack-8">
                <div className="row-between"><span>Việc trễ hạn</span><b className={w.kpi.late ? "text-bad" : undefined}>{w.kpi.latePct} % ({w.kpi.late}/{w.kpi.openTasks})</b></div>
                <div className="row-between"><span>Việc tạm dừng</span><b>{w.kpi.paused}</b></div>
                <div className="row-between"><span>Mẫu chờ duyệt</span><b>{w.kpi.waitApprove}</b></div>
                <div className="row-between"><span>Nợ quá 30 ngày</span><b>{fmtMoney(w.kpi.debt30)} đ</b></div>
              </div>
            </section>
          )}
          {/* ===== 3. CHỜ TÔI ===== */}
          <section className="card">
            <div className="card-h"><h2>Chờ tôi · {waitCount}</h2></div>
            <div className="card-b stack-12">
              {waitCount === 0 && <span className="muted sm">Không có gì chờ bạn.</span>}
              {w.selfCheck.length > 0 && <div className="stack-4"><Link className="smart" href={`/soat-xet?chi=${[...new Set(w.selfCheck.map((x) => x.s.id))].join(",")}`}><span className="cnt o-chi_tieu">{w.selfCheck.length}</span><span className="tx">việc bạn tự thử – tự kiểm (Làm trọn quy trình)</span></Link><span className="acts" style={{ gap: 8 }}><DueCounts c={w.selfCheckDue} /></span></div>}
              {d.price > 0 && <Link className="smart bad" href="/tiep-nhan?loc=gia_cho_duyet"><span className="cnt o-phieu">{d.price}</span><span className="tx">phiếu có giá lệch quá giới hạn – chờ bạn duyệt giá</span></Link>}
              {d.drafts > 0 && <Link className="smart" href="/tiep-nhan?loc=nhap"><span className="cnt o-phieu">{d.drafts}</span><span className="tx">phiếu nháp / báo giá chưa nhận mẫu</span></Link>}
              {d.overdue > 0 && <Link className="smart bad" href="/tra-cuu?tt=dang_thu"><span className="cnt o-mau">{d.overdue}</span><span className="tx">mẫu quá hạn trả kết quả – báo khách</span></Link>}
              {d.unsent > 0 && <Link className={`smart${d.unsent7 ? " bad" : ""}`} href="/tra-ket-qua"><span className="cnt o-phieu">{d.unsent}</span><span className="tx">phiếu kết quả chờ trả khách{d.unsent7 ? ` · ${d.unsent7} quá 7 ngày` : ""}</span></Link>}
              {d.debt && d.debt.customers > 0 && <Link className={`smart${d.debt.d30 ? " bad" : ""}`} href="/cong-no"><span className="cnt o-khach">{d.debt.customers}</span><span className="tx">khách còn nợ · {fmtMoney(d.debt.amount)} đ{d.debt.d30 ? ` · ${fmtMoney(d.debt.d30)} đ quá 30 ngày` : ""}</span></Link>}
              {w.toCheck.length > 0 && <div className="stack-4"><Link className="smart" href="/cho-kiem"><span className="cnt o-chi_tieu">{w.toCheck.length}</span><span className="tx">việc cần kiểm ({new Set(w.toCheck.map((x) => x.s.id)).size} mẫu)</span></Link><span className="acts" style={{ gap: 8 }}><DueCounts c={w.toCheckDue} /></span></div>}
              {w.toApprove.length > 0 && <Link className="smart" href="/duyet"><span className="cnt o-mau">{w.toApprove.length}</span><span className="tx">mẫu chờ duyệt{w.toApprove.some((x) => x.warn) ? ` · ${w.toApprove.filter((x) => x.warn).length} có cảnh báo` : ""}</span></Link>}
              {w.postReview && w.postReview.wait > 0 && <Link className={`smart${w.postReview.late ? " bad" : ""}`} href="/chat-luong/hau-kiem"><span className="cnt o-chi_tieu">{w.postReview.wait}</span><span className="tx">phiếu tự phát hành chờ hậu kiểm{w.postReview.late ? ` · ${w.postReview.late} quá hạn` : ""}</span></Link>}
              {w.paused.length > 0 && (
                <div className="stack-8">
                  <b className="sm">Việc tạm dừng bạn theo dõi · {w.paused.length}</b>
                  {w.paused.slice(0, 12).map((x) => <div key={x.a.id} className="sm"><StatusTag tone={TONE[x.tone]} sym="⏸" text={x.pz.reviewOn ? `hẹn ${fmtDate(x.pz.reviewOn)}` : `${x.days} ngày`} /> <Link href={taskHref(x)} className="mono">{x.s.code}</Link> · {x.pz.label}{x.pz.note ? ` – ${x.pz.note}` : ""}</div>)}
                </div>
              )}
              {w.delay.length > 0 && (
                <div className="stack-4">
                  <b className="sm">Phiếu cần báo khách lùi hạn · {w.delay.length}</b>
                  {w.delay.map((d) => <div key={d.requestId} className="sm"><Link href={`/tiep-nhan/${d.requestId}`} className="mono">{d.reqNo}</Link> · {d.cust} · hạn lùi {d.days} ngày</div>)}
                </div>
              )}
              {w.eqWarn.length > 0 && (
                <div className="stack-4">
                  <b className="sm">Thiết bị sắp/đã hết hạn hiệu chuẩn</b>
                  {w.eqWarn.map((e) => <div key={e.id} className="sm"><StatusTag tone={e.state === "het_han" ? "red" : "yellow"} sym={e.state === "het_han" ? "✕" : "◷"} text={e.state === "het_han" ? "hết hạn – không được dùng" : `còn ${e.daysLeft} ngày`} /> <Link href="/danh-muc/thiet-bi">{e.code}</Link> {e.name}</div>)}
                </div>
              )}
            </div>
          </section>

          {openSessions.length > 0 && (
            <section className="card">
              <div className="card-h"><h2>Mẻ thử đang mở</h2></div>
              <div className="tbl-wrap"><table><tbody>{openSessions.map((s) => <tr key={s.id}><td className="mono"><Link href={`/phien-thu/${s.id}`}>{s.code}</Link></td><td className="sm">{s.formCode}</td><td className="sm muted">mở {hm(s.startedAt)}</td></tr>)}</tbody></table></div>
            </section>
          )}

          {has("thu_nghiem.moi_truong") && roomsNoEnv.length > 0 && <div className="banner warn" style={{ margin: 0 }}><span>Chưa ghi nhiệt độ – độ ẩm hôm nay: {roomsNoEnv.map((r) => r.name).join(", ")}</span></div>}
          {has("thu_nghiem.moi_truong") && rooms.length > 0 && (
            <section className="card">
              <div className="card-h"><h2>Ghi điều kiện môi trường</h2></div>
              <div className="card-b">
                <ActionForm action={logEnvAction} resetOnOk>
                  <div className="field"><label htmlFor="roomId">Phòng</label><select id="roomId" name="roomId" className="inp" defaultValue={roomsNoEnv[0]?.id ?? rooms[0].id}>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
                  <div className="grid g-2" style={{ gap: 12 }}>
                    <div className="field"><label htmlFor="temperature">Nhiệt độ (°C)</label><input id="temperature" name="temperature" className="inp num" inputMode="decimal" required placeholder="27,4" /></div>
                    <div className="field"><label htmlFor="humidity">Độ ẩm (%)</label><input id="humidity" name="humidity" className="inp num" inputMode="decimal" placeholder="66" /></div>
                  </div>
                  <button type="submit" className="btn">Ghi</button>
                </ActionForm>
                {env.length > 0 && <div className="sm muted" style={{ marginTop: 12 }}>Đã ghi hôm nay: {env.slice(0, 6).map((e) => `${rooms.find((r) => r.id === e.roomId)?.name ?? ""} ${String(e.temperature).replace(".", ",")} °C${e.humidity != null ? `/${String(e.humidity).replace(".", ",")} %` : ""} (${hm(e.at)})`).join(" · ")}</div>}
              </div>
            </section>
          )}
          <p className="sm muted" style={{ margin: 0 }}>Mở một phiếu để xem toàn bộ tiến độ: <Link href="/tiep-nhan">Phiếu yêu cầu</Link> · <Link href={sp.pt ? `/viec?pt=${encodeURIComponent(sp.pt)}` : "/viec"}>Tải lại</Link></p>
        </div>
      </div>
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
