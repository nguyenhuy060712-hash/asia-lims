import "server-only";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, customer, materialGroup, request, sample, testParameter, user } from "@/db/schema";
import type { StoredResult } from "./lab-core";
import { sampleIssues } from "./report-core";

/** Hàng đợi soát xét / duyệt: mẫu + chỉ tiêu + kết quả + vấn đề, chia nhóm theo ngoại lệ */
export async function queue(status: "cho_soat_xet" | "cho_duyet") {
  const rows = await db
    .select({ s: sample, reqNo: request.no, due: request.dueOn, groupNo: request.groupNo, cust: customer.name })
    .from(sample).innerJoin(request, eq(request.id, sample.requestId)).innerJoin(customer, eq(customer.id, request.customerId))
    .where(eq(sample.status, status)).orderBy(asc(request.dueOn), asc(sample.code)).limit(300);
  const ids = rows.map((r) => r.s.id);
  const asg = ids.length ? await db.select({ a: assignment, pname: testParameter.name, unit: testParameter.unit }).from(assignment).innerJoin(testParameter, eq(testParameter.id, assignment.parameterId)).where(inArray(assignment.sampleId, ids)) : [];
  const userIds = [...new Set(asg.flatMap((x) => [x.a.enteredBy, x.a.reviewedBy]).filter((x): x is string => !!x))];
  const users = userIds.length ? await db.select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, userIds)) : [];
  const groups = new Map((await db.select().from(materialGroup)).map((g) => [g.no, g.name]));
  const out = [];
  for (const r of rows) {
    const iss = await sampleIssues(db, r.s.id);
    const items = asg.filter((x) => x.a.sampleId === r.s.id && x.a.status !== "huy" && x.a.status !== "thu_lai").map((x) => ({
      id: x.a.id, name: x.pname, status: x.a.status, attempt: x.a.attempt, result: x.a.result as StoredResult | null,
      enteredBy: x.a.enteredBy, enteredName: users.find((u) => u.id === x.a.enteredBy)?.name ?? "", reviewedBy: x.a.reviewedBy, reviewedName: users.find((u) => u.id === x.a.reviewedBy)?.name ?? "",
      sessionId: x.a.sessionId,
    }));
    out.push({ ...r, group: groups.get(r.groupNo) ?? "", items, issues: iss.issues, bucket: iss.bucket, blocking: iss.blocking, needsAck: iss.needsAck });
  }
  return out;
}
export type QueueRow = Awaited<ReturnType<typeof queue>>[number];
