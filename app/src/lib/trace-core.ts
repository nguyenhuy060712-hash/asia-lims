import { and, eq, gte, inArray } from "drizzle-orm";
import type { Db } from "@/db/create";
import { assignment, configVersion, report, sample, testSession } from "@/db/schema";
import { runForm } from "@/engine/run";
import type { FormSpec, RequirementSet } from "@/engine/types";
import { contextFor } from "./config-core";
import type { StoredResult } from "./lab-core";

/**
 * TRUY VẾT PHIẾU BỊ ẢNH HƯỞNG (Tài liệu 03 mục 23.2).
 * - Cấu hình có vấn đề: liệt kê phiếu còn hiệu lực đã dùng phiên bản đó, TÍNH LẠI bằng phiên bản đúng, so kết quả & kết luận.
 * - Thiết bị có vấn đề từ ngày X: liệt kê phiếu có phiên thử dùng thiết bị đó từ ngày X.
 */
export type TraceRow = { reportId: string; reportNo: string; sampleId: string; sampleCode: string; issuedAt: Date; changes: string[]; passBefore: boolean | null; passAfter: boolean | null; changed: boolean };

export async function traceConfig(db: Db, badConfigId: string, goodConfigId: string | null, fromDate: string) {
  const bad = await db.query.configVersion.findFirst({ where: eq(configVersion.id, badConfigId) });
  if (!bad) throw new Error("Không tìm thấy cấu hình");
  const good = goodConfigId ? await db.query.configVersion.findFirst({ where: eq(configVersion.id, goodConfigId) }) : null;
  const col = bad.kind === "bieu_mau" ? assignment.formConfigId : assignment.requirementConfigId;
  const asg = await db.select().from(assignment).where(eq(col, badConfigId));
  const sids = [...new Set(asg.map((a) => a.sampleId))];
  const reps = sids.length ? await db.select().from(report).where(and(inArray(report.sampleId, sids), eq(report.status, "hieu_luc"), gte(report.issuedAt, new Date(`${fromDate}T00:00:00+07:00`)))) : [];
  const samples = sids.length ? await db.select().from(sample).where(inArray(sample.id, sids)) : [];
  const rows: TraceRow[] = [];
  for (const rp of reps) {
    const s = samples.find((x) => x.id === rp.sampleId)!;
    const changes: string[] = [];
    let passBefore: boolean | null = null, passAfter: boolean | null = null;
    for (const a of asg.filter((x) => x.sampleId === rp.sampleId)) {
      const before = a.result as StoredResult | null;
      if (!before || !a.inputs) continue;
      passBefore = before.pass;
      if (!good) continue;
      const formId = bad.kind === "bieu_mau" ? good.id : a.formConfigId;
      const form = formId ? await db.query.configVersion.findFirst({ where: eq(configVersion.id, formId) }) : null;
      if (!form) continue;
      const spec = form.content as FormSpec;
      const reqRow = bad.kind === "muc_yeu_cau" ? good : a.requirementConfigId ? await db.query.configVersion.findFirst({ where: eq(configVersion.id, a.requirementConfigId) }) : null;
      const ctx = await contextFor(db, spec);
      const after = runForm(spec, { sample: s.attrs as Record<string, string | number>, inputs: a.inputs as Record<string, number | string | (number | null)[] | null> }, { requirements: (reqRow?.content as RequirementSet) ?? ctx.requirements, tables: ctx.tables });
      passAfter = after.pass;
      for (const r of after.results) {
        const old = before.results.find((x) => x.key === r.key);
        if (!old || old.published !== r.published) changes.push(`${r.label}: ${old?.published ?? "—"} → ${r.published}`);
      }
      for (const c of after.checks) {
        const old = before.checks.find((x) => x.key === c.key);
        if (old && old.print !== c.print) changes.push(`Mức yêu cầu ${c.label}: ${old.print} → ${c.print}`);
      }
    }
    rows.push({ reportId: rp.id, reportNo: rp.no, sampleId: s.id, sampleCode: s.code ?? "", issuedAt: rp.issuedAt, changes, passBefore, passAfter, changed: changes.length > 0 || passBefore !== passAfter });
  }
  return { bad, good, rows };
}

export async function traceEquipment(db: Db, equipmentId: string, fromDate: string) {
  const since = new Date(`${fromDate}T00:00:00+07:00`);
  const sessions = (await db.select().from(testSession).where(gte(testSession.startedAt, since))).filter((s) => (s.equipment as { id: string }[]).some((e) => e.id === equipmentId));
  const asg = sessions.length ? await db.select().from(assignment).where(inArray(assignment.sessionId, sessions.map((s) => s.id))) : [];
  const sids = [...new Set(asg.map((a) => a.sampleId))];
  const reps = sids.length ? await db.select().from(report).where(and(inArray(report.sampleId, sids), eq(report.status, "hieu_luc"))) : [];
  const samples = sids.length ? await db.select().from(sample).where(inArray(sample.id, sids)) : [];
  return {
    sessions: sessions.map((s) => ({ id: s.id, code: s.code, at: s.startedAt })),
    reports: reps.map((r) => ({ id: r.id, no: r.no, sampleCode: samples.find((x) => x.id === r.sampleId)?.code ?? "", issuedAt: r.issuedAt })),
    pending: samples.filter((s) => !reps.some((r) => r.sampleId === s.id)).map((s) => ({ id: s.id, code: s.code ?? "", status: s.status })),
  };
}
