import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, desc, eq, gte, inArray, isNull, or } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, calibration, equipment, envLog, request, room, sample, testParameter, testSession, user } from "@/db/schema";
import { requireUser } from "@/lib/dal";
import { calibrationState, fmtDate, todayVN } from "@/lib/catalog-core";
import { stageStatus } from "@/lib/lab-core";
import { PageLoading } from "@/components/page-loading";
import { ActionForm } from "@/components/action-form";
import { Crumb, Empty } from "@/components/catalog-ui";
import { logEnvAction, stageAction } from "../phien-thu/actions";

export const metadata: Metadata = { title: "Hôm nay" };
type SP = { ai?: string };
type St = { name: string; hours?: number; days?: number; startedAt?: string | null; doneAt?: string | null };
const hm = (d: Date) => d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });

async function Content({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requireUser();
  const { ai } = await searchParams;
  const mine = ai !== "tat_ca";
  const canEnter = u.access.permissions.has("thu_nghiem.nhap");
  const today = todayVN();
  const now = new Date();

  const rows = await db
    .select({ a: assignment, s: { id: sample.id, code: sample.code, nameRaw: sample.nameRaw }, p: { name: testParameter.name, code: testParameter.code }, due: request.dueOn, tech: user.name })
    .from(assignment)
    .innerJoin(sample, eq(sample.id, assignment.sampleId))
    .innerJoin(request, eq(request.id, sample.requestId))
    .innerJoin(testParameter, eq(testParameter.id, assignment.parameterId))
    .leftJoin(user, eq(user.id, assignment.technicianId))
    .where(and(inArray(assignment.status, ["cho_chuan_bi", "dang_chuan_bi", "den_han"]), eq(assignment.outsourced, false), ...(mine ? [or(eq(assignment.technicianId, u.id), isNull(assignment.technicianId))!] : [])))
    .orderBy(asc(request.dueOn), asc(sample.code));

  const due = rows.filter((r) => r.a.status === "den_han");
  const prep = rows.filter((r) => r.a.status !== "den_han");
  const byForm = new Map<string, typeof due>();
  for (const r of due) { const k = r.a.formCode ?? `p:${r.p.code}`; byForm.set(k, [...(byForm.get(k) ?? []), r]); }
  // Chuẩn bị: nhóm theo chỉ tiêu + công đoạn
  const prepGroups = new Map<string, { label: string; running: boolean; items: (typeof prep[number] & { st: ReturnType<typeof stageStatus> })[] }>();
  for (const r of prep) {
    const st = stageStatus(r.a.stages as St[], now);
    const k = `${r.p.code}|${st.name}|${st.kind}`;
    const g = prepGroups.get(k) ?? { label: `${r.p.name} – ${st.name}`, running: st.kind === "dang", items: [] };
    g.items.push({ ...r, st });
    prepGroups.set(k, g);
  }
  const retests = due.filter((r) => r.a.attempt > 1);
  const overdue = rows.filter((r) => r.due && r.due < today);

  const rooms = await db.select().from(room).where(eq(room.active, true)).orderBy(asc(room.name));
  const since = new Date(`${today}T00:00:00+07:00`);
  const env = await db.select().from(envLog).where(gte(envLog.at, since)).orderBy(desc(envLog.at));
  const roomsNoEnv = rooms.filter((r) => !env.some((e) => e.roomId === r.id));
  const eqs = await db.select().from(equipment).where(eq(equipment.status, "dang_dung"));
  const cals = eqs.length ? await db.select().from(calibration).where(inArray(calibration.equipmentId, eqs.map((e) => e.id))) : [];
  const eqWarn = eqs.map((e) => ({ e, st: calibrationState(cals.filter((c) => c.equipmentId === e.id), today) })).filter((x) => x.st.state === "sap_het_han" || x.st.state === "het_han");
  const openSessions = await db.select().from(testSession).where(and(eq(testSession.status, "mo"), ...(mine ? [eq(testSession.technicianId, u.id)] : []))).orderBy(desc(testSession.startedAt));

  return (
    <div className="page">
      <Crumb items={[["Hôm nay"]]} />
      <div className="phead">
        <div className="t"><h1>Hôm nay · {new Date().toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })}</h1><p>{u.name} – việc đến hạn thử, công đoạn cần chuẩn bị, cảnh báo.</p></div>
        <div className="acts">
          <Link className={`btn ${mine ? "pri" : ""}`} href="/hom-nay">Việc của tôi</Link>
          <Link className={`btn ${!mine ? "pri" : ""}`} href="/hom-nay?ai=tat_ca">Tất cả</Link>
        </div>
      </div>

      <div className="grid g-4" style={{ marginBottom: 16 }}>
        <div className="card kpi"><div className="l">Đến hạn thử</div><div className="v">{due.length}</div></div>
        <div className="card kpi"><div className="l">Đang sấy / ngâm / dưỡng</div><div className="v" style={{ color: "#6d28d9" }}>{prep.filter((r) => r.a.status === "dang_chuan_bi").length}</div></div>
        <div className="card kpi"><div className="l">Cần thử lại</div><div className="v" style={retests.length ? { color: "var(--warn)" } : undefined}>{retests.length}</div></div>
        <div className="card kpi"><div className="l">Quá hạn trả</div><div className="v" style={overdue.length ? { color: "var(--bad)" } : undefined}>{new Set(overdue.map((r) => r.s.id)).size}</div></div>
      </div>

      <div className="grid g-2-1" style={{ alignItems: "start" }}>
        <div className="grid" style={{ alignContent: "start" }}>
          {openSessions.length > 0 && (
            <section className="card">
              <div className="card-h"><h2>Phiên thử đang mở</h2></div>
              <div className="tbl-wrap"><table><tbody>{openSessions.map((s) => <tr key={s.id}><td className="mono"><Link href={`/phien-thu/${s.id}`}>{s.code}</Link></td><td className="sm">{s.formCode}</td><td className="sm muted">mở {hm(s.startedAt)}</td></tr>)}</tbody></table></div>
            </section>
          )}

          {due.some((r) => r.a.reviewNote || r.a.allocation?.startsWith("⚠")) && (
            <section className="card" style={{ borderLeft: "4px solid var(--bad)" }}>
              <div className="card-h"><h2>Cần chú ý trước khi thử</h2></div>
              <div className="card-b" style={{ display: "grid", gap: 8 }}>
                {due.filter((r) => r.a.reviewNote).map((r) => <div key={r.a.id} className="sm"><span className="badge bad">Soát xét trả lại</span> <Link href={`/mau/${r.s.id}`} className="mono">{r.s.code}</Link> · {r.p.name}: <b style={{ fontWeight: 500 }}>{r.a.reviewNote}</b></div>)}
                {due.filter((r) => r.a.allocation?.startsWith("⚠")).map((r) => <div key={r.a.id + "s"} className="sm"><span className="badge warn">Thử lại lần {r.a.attempt}</span> <Link href={`/mau/${r.s.id}`} className="mono">{r.s.code}</Link> · {r.p.name}: {r.a.allocation}</div>)}
              </div>
            </section>
          )}

          <section className="card">
            <div className="card-h"><h2>Đến ngày thử</h2><span className="r sm muted">nhóm theo phép thử</span></div>
            {byForm.size === 0 ? <Empty>Không có mẫu đến hạn thử.</Empty> : (
              <div className="tbl-wrap"><table className="stack-sm">
                <tbody>
                  {[...byForm.entries()].map(([k, list]) => (
                    <tr key={k}>
                      <td className="wrap"><b style={{ fontWeight: 600 }}>{list[0].p.name}</b><div className="sm muted">{list.map((r) => r.s.code + (r.a.attempt > 1 ? ` (thử lại lần ${r.a.attempt})` : "")).slice(0, 8).join(", ")}{list.length > 8 ? "…" : ""}</div></td>
                      <td className="num"><b>{list.length}</b> mẫu</td>
                      <td style={{ textAlign: "right" }}>
                        {canEnter && <Link className="btn pri sm" href={`/phien-thu/moi?pt=${encodeURIComponent(k)}`}>Mở phiên thử</Link>}{" "}
                        <Link className="btn sm" href={`/phien-thu/giay?pt=${encodeURIComponent(k)}`}>In phiếu ghi giấy</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            )}
          </section>

          <section className="card">
            <div className="card-h"><h2>Cần chuẩn bị / đang sấy – ngâm – dưỡng hộ</h2></div>
            {prepGroups.size === 0 ? <Empty>Không có mẫu cần chuẩn bị.</Empty> : [...prepGroups.values()].map((g) => (
              <ActionForm key={g.label + g.running} action={stageAction} className="">
                <input type="hidden" name="op" value={g.running ? "finish" : "start"} />
                <div className="card-b" style={{ borderTop: "1px solid var(--line)", display: "grid", gap: 8 }}>
                  <div className="acts" style={{ alignItems: "center" }}>
                    <b style={{ fontWeight: 600 }}>{g.label}</b>
                    <span className={`badge ${g.running ? "purple" : ""}`}>{g.running ? "Đang chạy" : "Chờ bắt đầu"}</span>
                    {canEnter && <button type="submit" className="btn sm" style={{ marginLeft: "auto" }}>{g.running ? "Kết thúc công đoạn" : "Bắt đầu công đoạn"} cho mẫu đã chọn</button>}
                  </div>
                  <div className="perm-grid" style={{ gap: 6 }}>
                    {g.items.map((r) => (
                      <label key={r.a.id} className="check sm">
                        <input type="checkbox" name="assignmentId" value={r.a.id} defaultChecked={!g.running || !!r.st.ready} />
                        <span><span className="mono">{r.s.code}</span>{r.st.endsAt && <span className={r.st.ready ? "" : "muted"}> · {r.st.ready ? "✓ đủ thời gian" : `xong lúc ${hm(r.st.endsAt)}`}</span>}{r.tech ? <span className="muted"> · {r.tech}</span> : null}</span>
                      </label>
                    ))}
                  </div>
                  {g.running && <div className="field"><label>Lý do nếu kết thúc sớm (sẽ in là sai lệch phương pháp – K08)</label><input name="reason" className="inp" /></div>}
                </div>
              </ActionForm>
            ))}
          </section>
        </div>

        <div className="grid" style={{ alignContent: "start" }}>
          <section className="card">
            <div className="card-h"><h2>Cảnh báo</h2></div>
            <div className="card-b" style={{ display: "grid", gap: 8 }}>
              {overdue.length > 0 && <div className="banner bad" style={{ margin: 0 }}><span>🔴 {new Set(overdue.map((r) => r.s.id)).size} mẫu quá hạn trả (sớm nhất {fmtDate(overdue[0].due)}).</span></div>}
              {roomsNoEnv.map((r) => <div key={r.id} className="banner warn" style={{ margin: 0 }}><span>🟡 Chưa ghi nhiệt độ – độ ẩm hôm nay: {r.name}</span></div>)}
              {eqWarn.map(({ e, st }) => <div key={e.id} className={`banner ${st.state === "het_han" ? "bad" : "warn"}`} style={{ margin: 0 }}><span>{st.state === "het_han" ? "⛔" : "🟡"} {e.code} {e.name}: {st.state === "het_han" ? "hết hạn hiệu chuẩn – không được dùng" : `còn ${st.daysLeft} ngày hiệu chuẩn`}</span></div>)}
              {!overdue.length && !roomsNoEnv.length && !eqWarn.length && <p className="muted" style={{ margin: 0 }}>Không có cảnh báo.</p>}
            </div>
          </section>

          {u.access.permissions.has("thu_nghiem.moi_truong") && rooms.length > 0 && (
            <section className="card">
              <div className="card-h"><h2>Ghi điều kiện môi trường</h2></div>
              <div className="card-b">
                <ActionForm action={logEnvAction} resetOnOk>
                  <div className="field"><label htmlFor="roomId">Phòng</label><select id="roomId" name="roomId" className="inp" defaultValue={roomsNoEnv[0]?.id ?? rooms[0].id}>{rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
                  <div className="grid g-2" style={{ gap: 10 }}>
                    <div className="field"><label htmlFor="temperature">Nhiệt độ (°C)</label><input id="temperature" name="temperature" className="inp num" inputMode="decimal" required placeholder="27,4" /></div>
                    <div className="field"><label htmlFor="humidity">Độ ẩm (%)</label><input id="humidity" name="humidity" className="inp num" inputMode="decimal" placeholder="66" /></div>
                  </div>
                  <button type="submit" className="btn pri">Ghi</button>
                </ActionForm>
                {env.length > 0 && <div className="sm muted" style={{ marginTop: 10 }}>Đã ghi hôm nay: {env.slice(0, 6).map((e) => `${rooms.find((r) => r.id === e.roomId)?.name ?? ""} ${String(e.temperature).replace(".", ",")} °C${e.humidity != null ? `/${String(e.humidity).replace(".", ",")} %` : ""} (${hm(e.at)})`).join(" · ")}</div>}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Page(props: { searchParams: Promise<SP> }) {
  return <Suspense fallback={<PageLoading />}><Content {...props} /></Suspense>;
}
