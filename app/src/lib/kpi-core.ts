import { and, gte, inArray, lte } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, report, request, sample } from "@/db/schema";
import { debtByCustomer } from "./money-core";

const days = (a: Date | string, b: Date | string) => (new Date(b).getTime() - new Date(a).getTime()) / 86_400_000;

/**
 * KPI (Tài liệu 03 mục 16) – tính trên dữ liệu thật trong khoảng [from, to].
 * Thời gian trả TB = ngày nhận → phát hành lần đầu; trễ hạn = phát hành sau hạn trả hoặc quá hạn chưa phát hành.
 */
export async function kpis(db: Db, from: string, to: string, today: string) {
  const reqs = await db.select().from(request).where(and(gte(request.receivedOn, from), lte(request.receivedOn, to), inArray(request.status, ["da_tiep_nhan"])));
  const samples = reqs.length ? await db.select().from(sample).where(inArray(sample.requestId, reqs.map((r) => r.id))) : [];
  const active = samples.filter((s) => s.status !== "huy");
  const reps = active.length ? await db.select().from(report).where(inArray(report.sampleId, active.map((s) => s.id))) : [];
  const first = new Map<string, Date>();
  for (const r of reps) if (r.revision === 0) first.set(r.sampleId, r.issuedAt);
  const reqOf = (s: (typeof active)[number]) => reqs.find((r) => r.id === s.requestId)!;
  const issued = active.filter((s) => first.has(s.id));
  const tat = issued.length ? issued.reduce((t, s) => t + days(reqOf(s).receivedOn, first.get(s.id)!), 0) / issued.length : null;
  const late = active.filter((s) => {
    const due = reqOf(s).dueOn;
    if (!due) return false;
    const f = first.get(s.id);
    return f ? f.toISOString().slice(0, 10) > due : due < today;
  });
  const reissued = reps.filter((r) => r.revision > 0).length;
  const short = active.filter((s) => s.receivedQty != null && s.requiredQty != null && s.receivedQty < s.requiredQty);
  const asg = active.length ? await db.select().from(assignment).where(inArray(assignment.sampleId, active.map((s) => s.id))) : [];
  const entered = asg.filter((a) => a.enteredAt && a.enteredBy && (a.status === "da_nhap" || a.status === "da_soat_xet"));
  const techDays = new Set(entered.map((a) => `${a.enteredBy}|${a.enteredAt!.toISOString().slice(0, 10)}`)).size;
  const debt = await debtByCustomer(db, today);
  const over30 = debt.reduce((t, c) => t + c.aging.d60 + c.aging.d90 + c.aging.d90p, 0);
  const retest = asg.filter((a) => a.attempt > 1).length;
  return {
    received: active.length,
    issued: issued.length,
    tatDays: tat,
    latePct: active.length ? (late.length / active.length) * 100 : null,
    lateCount: late.length,
    reissued,
    shortPct: active.length ? (short.length / active.length) * 100 : null,
    perTechDay: techDays ? entered.length / techDays : null,
    debtOver30: over30,
    debtTotal: debt.reduce((t, c) => t + c.due, 0),
    retest,
  };
}
