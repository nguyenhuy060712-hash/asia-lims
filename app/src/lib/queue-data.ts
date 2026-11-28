import "server-only";
import { and, asc, countDistinct, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, customer, materialGroup, request, sample, testParameter, user } from "@/db/schema";
import { ASG_STATUS, dueOf, lateState, priorityOf, todayVN, type PauseInfo, type StoredResult } from "./lab-core";
import { REPORT_KIND, issuePlan, sampleIssues, type ReportKind } from "./report-core";

/**
 * Hàng đợi theo VIỆC (Tài liệu 09 mục 6.1): "kiem" = mẫu có việc ④ Có kết quả; "phat_hanh" = mẫu có việc ⑤ Đã kiểm chưa phát hành.
 * Mỗi mẫu một thẻ; vấn đề và nhóm ngoại lệ tính trên các việc đang ở bước đó.
 */
export const QUEUE_PAGE = 50;
/**
 * o.page: phân trang ở máy chủ (50 mẫu/trang, hạn sớm trước – D05); o.samples / o.requestId: chỉ các mẫu đó / của phiếu đó.
 */
export async function queue(mode: "kiem" | "phat_hanh", o: { page?: number; samples?: string[]; requestId?: string } = {}) {
  const st = mode === "kiem" ? "da_nhap" : "da_soat_xet";
  const atStep = mode === "kiem" ? and(eq(assignment.status, st), isNull(assignment.pause)) : eq(assignment.status, st);
  const has = sql`exists (select 1 from ${assignment} where ${assignment.sampleId} = ${sample.id} and ${atStep})`;
  const page = Math.max(1, o.page ?? 1);
  const rows = await db
    .select({ s: sample, reqNo: request.no, due: request.dueOn, groupNo: request.groupNo, priority: request.priority, cust: customer.name })
    .from(sample).innerJoin(request, eq(request.id, sample.requestId)).innerJoin(customer, eq(customer.id, request.customerId))
    .where(and(has, ...(o.samples?.length ? [inArray(sample.id, o.samples)] : []), ...(o.requestId ? [eq(sample.requestId, o.requestId)] : [])))
    .orderBy(asc(request.dueOn), asc(sample.code)).limit(QUEUE_PAGE).offset((page - 1) * QUEUE_PAGE);
  if (!rows.length) return [];
  const ids = rows.map((r) => r.s.id);
  const asg = await db.select({ a: assignment, pname: testParameter.name, unit: testParameter.unit }).from(assignment).innerJoin(testParameter, eq(testParameter.id, assignment.parameterId)).where(inArray(assignment.sampleId, ids));
  const userIds = [...new Set(asg.flatMap((x) => [x.a.enteredBy, x.a.reviewedBy]).filter((x): x is string => !!x))];
  const users = userIds.length ? await db.select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, userIds)) : [];
  const groups = new Map((await db.select().from(materialGroup)).map((g) => [g.no, g.name]));
  const today = todayVN();
  const out = [];
  for (const r of rows) {
    const mine = asg.filter((x) => x.a.sampleId === r.s.id && x.a.status !== "huy" && x.a.status !== "thu_lai");
    const atStep = mine.filter((x) => x.a.status === st).map((x) => x.a.id);
    const iss = await sampleIssues(db, r.s.id, atStep);
    const items = mine.map((x) => ({
      id: x.a.id, name: x.pname, status: x.a.status, statusLabel: ASG_STATUS[x.a.status] ?? x.a.status, attempt: x.a.attempt, result: x.a.result as StoredResult | null,
      enteredBy: x.a.enteredBy, enteredName: users.find((u) => u.id === x.a.enteredBy)?.name ?? "", reviewedBy: x.a.reviewedBy, reviewedName: users.find((u) => u.id === x.a.reviewedBy)?.name ?? "",
      sessionId: x.a.sessionId, pause: x.a.pause as PauseInfo | null, due: dueOf(x.a), late: lateState(x.a, today), priority: priorityOf(x.a), outsourced: x.a.outsourced, enteredAt: x.a.enteredAt,
    }));
    let plan: { kind: ReportKind; kindLabel: string; pending: string[]; replacing: string | null } | null = null;
    if (mode === "phat_hanh") {
      const p = await issuePlan(db, r.s.id);
      plan = { kind: p.kind, kindLabel: p.replacing ? `Bản thay thế ${p.replacing.no}` : REPORT_KIND[p.kind], pending: [...new Set(p.pending.map((a) => mine.find((x) => x.a.id === a.id)?.pname ?? ""))], replacing: p.replacing?.no ?? null };
    }
    out.push({ ...r, group: groups.get(r.groupNo) ?? "", items, issues: iss.issues, bucket: iss.bucket, blocking: iss.blocking, needsAck: iss.needsAck, plan });
  }
  return out;
}
export type QueueRow = Awaited<ReturnType<typeof queue>>[number];

/** Số mẫu chờ kiểm / chờ phát hành – một truy vấn mỗi hàng đợi (cho thẻ Kiểm và duyệt) */
export async function queueCounts() {
  const [k] = await db.select({ n: countDistinct(assignment.sampleId) }).from(assignment).where(and(eq(assignment.status, "da_nhap"), isNull(assignment.pause)));
  const [d] = await db.select({ n: countDistinct(assignment.sampleId) }).from(assignment).where(eq(assignment.status, "da_soat_xet"));
  return { kiem: Number(k?.n ?? 0), duyet: Number(d?.n ?? 0) };
}
