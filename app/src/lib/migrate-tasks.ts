/**
 * CHUYỂN ĐỔI DỮ LIỆU CŨ SANG MÔ HÌNH "THEO VIỆC" (Tài liệu 09 mục 16.2, tình huống D08).
 * Chạy một lần trong `npm run db:migrate` (bootstrapData). Có kiểm đếm trước/sau; lệch thì hoàn tác toàn bộ (giao dịch).
 * - Việc "đã soát xét" thuộc mẫu đã phát hành → ⑥ Đã phát hành (gắn phiếu kết quả đang hiệu lực).
 * - Phiếu kết quả cũ → loại "đủ", ghi danh sách việc, phiếu gốc của chuỗi.
 * - Việc chưa có ngày dự kiến xong → lấy hạn trả của phiếu yêu cầu.
 * - Trạng thái mẫu tính lại từ các việc.
 */
import { and, eq, inArray, isNull } from "drizzle-orm";
import type { Db } from "@/db/create";
import { appMeta, assignment, report, request, sample } from "@/db/schema";
import { refreshSampleStatus } from "./lab-core";

export const CONVERT_KEY = "chuyen_doi_theo_viec";
type Counts = { byStatus: Record<string, number>; assignments: number; reports: number; hashes: string };

async function countAll(db: Db): Promise<Counts> {
  const asg = await db.select({ status: assignment.status }).from(assignment);
  const reps = await db.select({ id: report.id, sha: report.sha256 }).from(report);
  const byStatus: Record<string, number> = {};
  for (const a of asg) byStatus[a.status] = (byStatus[a.status] ?? 0) + 1;
  return { byStatus, assignments: asg.length, reports: reps.length, hashes: reps.map((r) => `${r.id}:${r.sha}`).sort().join("|") };
}

export class ConvertError extends Error {}

/** Đối chiếu kiểm đếm: tổng việc, số việc theo trạng thái (⑤ cũ = ⑤ + ⑥ mới), số phiếu, mã băm PDF không đổi */
export function reconcile(before: Counts, after: Counts): string[] {
  const errs: string[] = [];
  if (before.assignments !== after.assignments) errs.push(`Số việc đổi: ${before.assignments} → ${after.assignments}`);
  if (before.reports !== after.reports) errs.push(`Số phiếu đổi: ${before.reports} → ${after.reports}`);
  if (before.hashes !== after.hashes) errs.push("Mã băm PDF bị đổi");
  const g = (c: Counts, k: string) => c.byStatus[k] ?? 0;
  if (g(before, "da_soat_xet") + g(before, "da_phat_hanh") !== g(after, "da_soat_xet") + g(after, "da_phat_hanh")) errs.push("Số việc đã kiểm/đã phát hành không khớp");
  for (const k of new Set([...Object.keys(before.byStatus), ...Object.keys(after.byStatus)])) {
    if (k === "da_soat_xet" || k === "da_phat_hanh") continue;
    if (g(before, k) !== g(after, k)) errs.push(`Số việc "${k}" đổi: ${g(before, k)} → ${g(after, k)}`);
  }
  return errs;
}

export async function convertToTaskModel(db: Db, opts: { force?: boolean } = {}) {
  if (!opts.force && (await db.query.appMeta.findFirst({ where: eq(appMeta.key, CONVERT_KEY) }))) return { skipped: true as const };
  const before = await countAll(db);
  return db.transaction(async (txRaw) => {
    const tx = txRaw as unknown as Db;
    let issued = 0;
    const reps = await tx.select().from(report);
    const sampleIds = [...new Set(reps.map((r) => r.sampleId))];
    for (const sid of sampleIds) {
      const list = reps.filter((r) => r.sampleId === sid).sort((a, b) => a.revision - b.revision);
      const eff = list.find((r) => r.status === "hieu_luc") ?? null;
      const s = (await tx.select().from(sample).where(eq(sample.id, sid)))[0];
      const reviewed = await tx.select({ id: assignment.id }).from(assignment).where(and(eq(assignment.sampleId, sid), inArray(assignment.status, ["da_soat_xet", "da_phat_hanh"])));
      const ids = reviewed.map((a) => a.id);
      for (const r of list) {
        const cur = r.assignmentIds as string[];
        if (cur.length && r.rootId) continue; // đã chuyển
        await tx.update(report).set({ kind: "du", rootId: list[0].id, assignmentIds: cur.length ? cur : ids }).where(eq(report.id, r.id));
      }
      if (eff && s && (s.status === "da_phat_hanh" || s.status === "da_tra")) {
        const n = await tx.update(assignment).set({ status: "da_phat_hanh", reportId: eff.id }).where(and(eq(assignment.sampleId, sid), eq(assignment.status, "da_soat_xet"))).returning({ id: assignment.id });
        issued += n.length;
      }
      if (eff && s?.reopenReason && !s.reopenReportId) await tx.update(sample).set({ reopenReportId: eff.id }).where(eq(sample.id, sid));
    }
    // Ngày dự kiến xong cho việc cũ = hạn trả của phiếu
    const noExp = await tx.select({ id: assignment.id, due: request.dueOn }).from(assignment).innerJoin(sample, eq(sample.id, assignment.sampleId)).innerJoin(request, eq(request.id, sample.requestId)).where(isNull(assignment.expectedOn));
    for (const x of noExp) if (x.due) await tx.update(assignment).set({ expectedOn: x.due }).where(eq(assignment.id, x.id));
    // Trạng thái mẫu tính lại
    const all = await tx.select({ id: sample.id }).from(sample);
    for (const x of all) await refreshSampleStatus(tx, x.id);
    const after = await countAll(tx);
    const errs = reconcile(before, after);
    if (errs.length) throw new ConvertError(`Chuyển đổi dữ liệu lệch kiểm đếm – đã hoàn tác, không chạy tiếp: ${errs.join("; ")}`);
    const value = JSON.stringify({ at: new Date().toISOString(), before: before.byStatus, after: after.byStatus, reports: after.reports, issued });
    await tx.insert(appMeta).values({ key: CONVERT_KEY, value }).onConflictDoUpdate({ target: appMeta.key, set: { value } });
    return { skipped: false as const, before, after, issued };
  });
}
