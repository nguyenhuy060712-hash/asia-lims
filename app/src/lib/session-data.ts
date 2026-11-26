import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { assignment, configVersion, request, sample, testParameter } from "@/db/schema";
import type { FormSpec, LookupTable, RequirementSet } from "@/engine/types";
import { contextFor } from "./config-core";

/** Khóa phép thử: mã biểu mẫu, hoặc "p:<mã chỉ tiêu>" với chỉ tiêu chưa có biểu mẫu */
export async function dueForKey(key: string, statuses = ["den_han"]) {
  const isParam = key.startsWith("p:");
  const pid = isParam ? (await db.query.testParameter.findFirst({ where: eq(testParameter.code, key.slice(2)) }))?.id : null;
  return db
    .select({ a: assignment, s: sample, p: { id: testParameter.id, code: testParameter.code, name: testParameter.name, unit: testParameter.unit }, req: { no: request.no, dueOn: request.dueOn, decisionRule: request.decisionRule } })
    .from(assignment)
    .innerJoin(sample, eq(sample.id, assignment.sampleId))
    .innerJoin(request, eq(request.id, sample.requestId))
    .innerJoin(testParameter, eq(testParameter.id, assignment.parameterId))
    .where(and(inArray(assignment.status, statuses), eq(assignment.outsourced, false), isParam ? eq(assignment.parameterId, pid ?? "_") : eq(assignment.formCode, key)))
    .orderBy(asc(request.dueOn), asc(sample.code));
}

/** Nội dung biểu mẫu + mức yêu cầu + bảng tra đã chốt cho các chỉ định thử (để tính ngay trên trình duyệt) */
export async function specsFor(formConfigIds: (string | null)[], reqIds: (string | null)[]) {
  const ids = [...new Set([...formConfigIds, ...reqIds].filter((x): x is string => !!x))];
  const rows = ids.length ? await db.select().from(configVersion).where(inArray(configVersion.id, ids)) : [];
  const forms: Record<string, FormSpec> = {};
  const reqs: Record<string, RequirementSet> = {};
  for (const r of rows) {
    if (r.kind === "bieu_mau") forms[r.id] = r.content as FormSpec;
    else reqs[r.id] = r.content as RequirementSet;
  }
  let tables: Record<string, LookupTable> = {};
  const any = Object.values(forms)[0];
  if (any) tables = (await contextFor(db, any)).tables;
  return { forms, reqs, tables };
}
