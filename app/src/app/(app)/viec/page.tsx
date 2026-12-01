import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, desc, eq, gte } from "drizzle-orm";
import { db } from "@/db/client";
import { envLog, room, testSession } from "@/db/schema";
import { requireUser } from "@/lib/dal";
import { fmtDate, fmtMoney, todayVN } from "@/lib/catalog-core";
import { myWork, type WorkItem } from "@/lib/mywork-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb } from "@/components/catalog-ui";
import { StatusTag, TaskTag } from "@/components/workbench-ui";
import { PrimaryHotkey } from "@/components/wb-client";
import { logEnvAction, stageAction, startBatchAction } from "../phien-thu/actions";

export const metadata: Metadata = { title: "Việc của tôi" };
type SP = { ai?: string; pt?: string };
const hm = (d: Date) => d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
const taskHref = (x: WorkItem) => `/tiep-nhan/${x.s.requestId}?the=tien-do&viec=${x.a.id}`;
const TONE = { do: "red", cam: "orange", xanh: "green" } as const;

/** M1 – Việc của tôi (Tài liệu 09 mục 11.1): mở ra là biết làm gì tiếp, không phải đi tìm */
async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const scope = sp.ai === "phong" || sp.ai === "tat_ca" ? "phong" : "toi";
  const today = todayVN();
  const w = await myWork(db, { id: u.id, perms: u.access.permissions }, today, { scope, key: sp.pt || null });
  const has = (p: Parameters<typeof u.access.permissions.has>[0]) => u.access.permissions.has(p);
  const canEnter = has("thu_nghiem.nhap");
  const rooms = await db.select().from(room).where(eq(room.active, true)).orderBy(asc(room.name));
  const env = await db.select().from(envLog).where(gte(envLog.at, new Date(`${today}T00:00:00+07:00`))).orderBy(desc(envLog.at));
  const roomsNoEnv = rooms.filter((r) => !env.some((e) => e.roomId === r.id));
  const openSessions = await db.select().from(testSession).where(and(eq(testSession.status, "mo"), ...(scope === "toi" ? [eq(testSession.technicianId, u.id)] : []))).orderBy(desc(testSession.startedAt));
  const q = (extra: Record<string, string>) => `/viec?${new URLSearchParams({ ...(scope === "phong" ? { ai: "phong" } : {}), ...(sp.pt ? { pt: sp.pt } : {}), ...extra })}`;
  const nothing = !w.testGroups.length && !w.stageGroups.length && !w.returned.length && !w.retests.length;
  const waitCount = w.toCheck.length + w.selfCheck.length + w.toApprove.length + w.paused.length + w.eqWarn.length + w.delay.length;

  return (
    <div className="page">
      <PrimaryHotkey />
      <Crumb items={[["Việc của tôi"]]} />
      <div className="phead">
        <div className="t"><h1>Việc của tôi</h1><p>{u.name} · {new Date().toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })}</p></div>
        <div className="acts">
          <Link className={`btn ${scope === "toi" ? "pri" : ""}`} href={sp.pt ? `/viec?pt=${encodeURIComponent(sp.pt)}` : "/viec"} aria-current={scope === "toi" ? "page" : undefined}>Của tôi</Link>
          <Link className={`btn ${scope === "phong" ? "pri" : ""}`} href={`/viec?ai=phong${sp.pt ? `&pt=${encodeURIComponent(sp.pt)}` : ""}`} aria-current={scope === "phong" ? "page" : undefined}>Cả phòng</Link>
          {w.testKeys.length > 1 && (
            <form action="/viec" method="get" className="acts">
              {scope === "phong" && <input type="hidden" name="ai" value="phong" />}
              <select name="pt" className="inp" style={{ width: 220 }} defaultValue={sp.pt ?? ""} aria-label="Lọc theo phép thử"><option value="">Mọi phép thử</option>{w.testKeys.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
              <button className="btn">Lọc</button>
            </form>
          )}
        </div>
      </div>

      {w.kpi && (
        <div className="grid g-4" style={{ marginBottom: 16 }}>
          <div className="card kpi"><div className="l">Việc trễ hạn</div><div className="v" style={w.kpi.late ? { color: "var(--bad)" } : undefined}>{w.kpi.latePct} %</div><div className="sm muted">{w.kpi.late}/{w.kpi.openTasks} việc đang mở</div></div>
          <div className="card kpi"><div className="l">Việc tạm dừng</div><div className="v" style={w.kpi.paused ? { color: "var(--pause)" } : undefined}>{w.kpi.paused}</div></div>
          <div className="card kpi"><div className="l">Mẫu chờ duyệt</div><div className="v">{w.kpi.waitApprove}</div></div>
          <div className="card kpi"><div className="l">Nợ quá 30 ngày</div><div className="v" style={{ fontSize: 20 }}>{fmtMoney(w.kpi.debt30)} đ</div></div>
        </div>
      )}

      <div className="grid g-2-1" style={{ alignItems: "start" }}>
        <div className="grid" style={{ alignContent: "start" }}>
          {/* ===== 1. LÀM NGAY ===== */}
          <section className="card">
            <div className="card-h"><h2>Làm ngay</h2><span className="r sm muted">gom theo phép thử · quá hạn và Gấp lên đầu</span></div>
            {nothing && <div className="card-b">Không có việc nào cần làm ngay.{w.next ? <> Việc tới hạn tiếp theo: <b>{fmtDate(w.next)}</b>.</> : ""}</div>}
            {w.returned.length > 0 && (
              <div className="work-row" style={{ background: "var(--bad-soft)" }}>
                <div className="t"><b>⚠ Bị trả lại · {w.returned.length}</b>
                  {w.returned.map((x) => <div key={x.a.id} className="sm"><Link href={taskHref(x)} className="mono">{x.s.code}</Link> · {x.p.name}: <b style={{ fontWeight: 500 }}>{x.a.reviewNote}</b></div>)}</div>
                {canEnter && w.returned.map((x) => <ActionForm key={x.a.id} action={startBatchAction} className=""><input type="hidden" name="assignmentId" value={x.a.id} /><button className="btn sm">Sửa {x.s.code}</button></ActionForm>)}
              </div>
            )}
            {w.testGroups.map((g, i) => (
              <div key={g.key} className="work-row">
                <div className="t">
                  <b>{g.name}</b> · {g.samples} mẫu · {g.requests} phiếu
                  <div className="acts" style={{ gap: 6, marginTop: 4 }}>
                    {g.late > 0 && <StatusTag tone="red" sym="!" text={`${g.late} quá hạn`} />}
                    {g.urgent > 0 && <StatusTag tone="red" sym="!" text={`${g.urgent} gấp`} />}
                    {g.retests > 0 && <StatusTag tone="red" sym="⚠" text={`${g.retests} thử lại`} />}
                    {g.items.some((x) => x.absent) && <StatusTag tone="orange" sym="👤" text={`người được giao vắng: ${[...new Set(g.items.filter((x) => x.absent).map((x) => w.absentNames.get(x.a.technicianId!)))].join(", ")}`} />}
                    {g.firstDue && <span className="sm muted">hạn sớm nhất {fmtDate(g.firstDue)}</span>}
                  </div>
                  <details className="sm" style={{ marginTop: 4 }}><summary style={{ cursor: "pointer" }} className="muted">{g.items.slice(0, 6).map((x) => x.s.code).join(", ")}{g.items.length > 6 ? "…" : ""}</summary>
                    <div style={{ display: "grid", gap: 4, marginTop: 4 }}>{g.items.map((x) => <div key={x.a.id}><Link href={taskHref(x)} className="mono">{x.s.code}</Link> · {x.cust} · phiếu {x.reqNo} · hạn {fmtDate(x.due)} {x.tech && <span className="muted">· {x.tech}</span>}</div>)}</div></details>
                </div>
                {canEnter && (
                  <ActionForm action={startBatchAction} className="">
                    {g.items.map((x) => <input key={x.a.id} type="hidden" name="assignmentId" value={x.a.id} />)}
                    <button className={`btn ${i === 0 ? "pri" : ""}`} {...(i === 0 ? { "data-primary": true } : {})}>{g.items.length > 1 ? "Thử cùng lúc" : "Nhập kết quả"} ▶</button>
                  </ActionForm>
                )}
                {g.key && !g.key.startsWith("p:") && <Link className="btn sm ghost" href={`/phien-thu/giay?pt=${encodeURIComponent(g.key)}`}>Phiếu ghi giấy</Link>}
              </div>
            ))}
            {w.retests.length > 0 && (
              <div className="work-row">
                <div className="t"><b>⚠ Thử lại · {w.retests.length}</b>
                  {w.retests.map((x) => <div key={x.a.id} className="sm"><Link href={taskHref(x)} className="mono">{x.s.code}</Link> · {x.p.name} · lần {x.a.attempt} · <span style={{ color: x.a.allocation?.startsWith("⚠") ? "var(--bad)" : undefined }}>{x.a.allocation ?? "mẫu dự phòng"}</span></div>)}</div>
              </div>
            )}
            {w.stageGroups.map((g) => (
              <ActionForm key={g.key} action={stageAction} className="">
                <input type="hidden" name="op" value={g.op} />
                <div className="work-row">
                  <div className="t">
                    <b>{g.op === "finish" ? `${g.stage} đủ giờ` : `Cần bắt đầu ${g.stage.toLowerCase()}`} · {g.name} · {g.items.length} mẫu</b>
                    <div className="perm-grid" style={{ gap: 4, marginTop: 6 }}>
                      {g.items.map((x) => <label key={x.a.id} className="check sm"><input type="checkbox" name="assignmentId" value={x.a.id} defaultChecked /> <span><span className="mono">{x.s.code}</span>{x.endsAt ? <span className="muted"> · đủ giờ {hm(x.endsAt)}</span> : null}</span></label>)}
                    </div>
                  </div>
                  {canEnter && <button className="btn">{g.op === "finish" ? "Kết thúc" : "Bắt đầu"} {g.stage.toLowerCase()}</button>}
                </div>
              </ActionForm>
            ))}
            {(canEnter || has("thu_nghiem.phan_cong")) && (
              <p className="card-b sm muted" style={{ margin: 0, borderTop: "1px solid var(--line)" }}>
                Ở đây chỉ có việc của bạn. Nhập kết quả việc khác (chưa giao, người làm vắng): <Link href="/bang-cong-viec">Bảng công việc</Link> › nút <b>Nhập kết quả ▶</b> trên thẻ ở cột Tới hạn thử. Xem kết quả đã nhập: <Link href="/ket-qua">2 · Thử nghiệm › Kết quả</Link>.
              </p>
            )}
          </section>

          {/* ===== 2. ĐANG CHẠY ===== */}
          {w.running.length > 0 && (
            <section className="card">
              <div className="card-h"><h2>Đang chạy · {w.running.length}</h2><span className="r sm muted">sấy, ngâm, dưỡng hộ – theo giờ xong</span></div>
              <div className="tbl-wrap"><table className="stack-sm"><tbody>{w.running.map((x) => (
                <tr key={x.a.id}><td className="mono sm"><Link href={taskHref(x)}>{x.s.code}</Link></td><td className="sm wrap">{x.p.name} – {x.st.name}</td><td className="sm"><StatusTag tone="purple" sym="◐" text={`xong ${hm(x.st.endsAt!)}`} /></td></tr>
              ))}</tbody></table></div>
            </section>
          )}

          {/* ===== 4. SẮP TỚI ===== */}
          <section className="card">
            <div className="card-h"><h2>Sắp tới · {w.upcoming.length}</h2><span className="r sm muted">tới hạn ngày làm việc kế tiếp</span></div>
            {w.upcoming.length === 0 ? <div className="card-b muted sm">Không có việc tới hạn ngày mai.</div> : (
              <div className="tbl-wrap"><table className="stack-sm"><tbody>{w.upcoming.map((x) => (
                <tr key={x.a.id}><td className="mono sm"><Link href={taskHref(x)}>{x.s.code}</Link></td><td className="sm wrap">{x.p.name} · {x.cust}</td><td><TaskTag a={x.a} today={today} short /></td></tr>
              ))}</tbody></table></div>
            )}
          </section>
        </div>

        <div className="grid" style={{ alignContent: "start" }}>
          {/* ===== 3. CHỜ TÔI ===== */}
          <section className="card">
            <div className="card-h"><h2>Chờ tôi · {waitCount}</h2></div>
            <div className="card-b" style={{ display: "grid", gap: 10 }}>
              {waitCount === 0 && <span className="muted sm">Không có gì chờ bạn.</span>}
              {w.selfCheck.length > 0 && <Link className="smart" href={`/soat-xet?chi=${[...new Set(w.selfCheck.map((x) => x.s.id))].join(",")}`}><b>{w.selfCheck.length}</b> việc bạn tự thử – tự kiểm (Làm trọn quy trình)</Link>}
              {w.toCheck.length > 0 && <Link className="smart" href="/soat-xet"><b>{w.toCheck.length}</b> việc cần kiểm ({new Set(w.toCheck.map((x) => x.s.id)).size} mẫu)</Link>}
              {w.toApprove.length > 0 && <Link className="smart" href="/duyet"><b>{w.toApprove.length}</b> mẫu cần duyệt phát hành{w.toApprove.some((x) => x.warn) ? ` · ${w.toApprove.filter((x) => x.warn).length} có cảnh báo` : ""}</Link>}
              {w.paused.length > 0 && (
                <div style={{ display: "grid", gap: 6 }}>
                  <b className="sm">Việc tạm dừng bạn theo dõi · {w.paused.length}</b>
                  {w.paused.slice(0, 12).map((x) => <div key={x.a.id} className="sm"><StatusTag tone={TONE[x.tone]} sym="⏸" text={x.pz.reviewOn ? `hẹn ${fmtDate(x.pz.reviewOn)}` : `${x.days} ngày`} /> <Link href={taskHref(x)} className="mono">{x.s.code}</Link> · {x.pz.label}{x.pz.note ? ` – ${x.pz.note}` : ""}</div>)}
                </div>
              )}
              {w.delay.length > 0 && (
                <div style={{ display: "grid", gap: 4 }}>
                  <b className="sm">Phiếu cần báo khách lùi hạn · {w.delay.length}</b>
                  {w.delay.map((d) => <div key={d.requestId} className="sm"><Link href={`/tiep-nhan/${d.requestId}`} className="mono">{d.reqNo}</Link> · {d.cust} · hạn lùi {d.days} ngày</div>)}
                </div>
              )}
              {w.eqWarn.length > 0 && (
                <div style={{ display: "grid", gap: 4 }}>
                  <b className="sm">Thiết bị sắp/đã hết hạn hiệu chuẩn</b>
                  {w.eqWarn.map((e) => <div key={e.id} className="sm"><StatusTag tone={e.state === "het_han" ? "red" : "orange"} sym={e.state === "het_han" ? "✕" : "◷"} text={e.state === "het_han" ? "hết hạn – không được dùng" : `còn ${e.daysLeft} ngày`} /> <Link href="/danh-muc/thiet-bi">{e.code}</Link> {e.name}</div>)}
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

          {roomsNoEnv.length > 0 && <div className="banner warn" style={{ margin: 0 }}><span>Chưa ghi nhiệt độ – độ ẩm hôm nay: {roomsNoEnv.map((r) => r.name).join(", ")}</span></div>}
          {has("thu_nghiem.moi_truong") && rooms.length > 0 && (
            <section className="card">
              <div className="card-h"><h2>Ghi điều kiện môi trường</h2></div>
              <div className="card-b">
                <ActionForm action={logEnvAction} resetOnOk>
                  <div className="field"><label htmlFor="roomId">Phòng</label><select id="roomId" name="roomId" className="inp" defaultValue={roomsNoEnv[0]?.id ?? rooms[0].id}>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
                  <div className="grid g-2" style={{ gap: 10 }}>
                    <div className="field"><label htmlFor="temperature">Nhiệt độ (°C)</label><input id="temperature" name="temperature" className="inp num" inputMode="decimal" required placeholder="27,4" /></div>
                    <div className="field"><label htmlFor="humidity">Độ ẩm (%)</label><input id="humidity" name="humidity" className="inp num" inputMode="decimal" placeholder="66" /></div>
                  </div>
                  <button type="submit" className="btn">Ghi</button>
                </ActionForm>
                {env.length > 0 && <div className="sm muted" style={{ marginTop: 10 }}>Đã ghi hôm nay: {env.slice(0, 6).map((e) => `${rooms.find((r) => r.id === e.roomId)?.name ?? ""} ${String(e.temperature).replace(".", ",")} °C${e.humidity != null ? `/${String(e.humidity).replace(".", ",")} %` : ""} (${hm(e.at)})`).join(" · ")}</div>}
              </div>
            </section>
          )}
          <p className="sm muted" style={{ margin: 0 }}>Mở một phiếu để xem toàn bộ tiến độ: <Link href="/tiep-nhan">Phiếu yêu cầu</Link> · <Link href={q({})}>Tải lại</Link></p>
        </div>
      </div>
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
