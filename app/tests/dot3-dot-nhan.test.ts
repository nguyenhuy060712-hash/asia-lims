/** Đợt 3 – 3.3 Đợt nhận (M11): N01/S23 gạch + cát + đá → 3 phiếu, 1 mã đợt; nhận tất cả (phiếu lỗi không kéo phiếu khác); thu và trả gộp; gói ZIP */
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { payment, request, requestLine, sample, testParameter } from "../src/db/schema";
import { requestMoney } from "../src/lib/money-core";
import { batchOverview, batchPayment, confirmBatch, createIntakeBatch } from "../src/lib/intake-core";
import { checkAssignments, issueReport, markReportsSent } from "../src/lib/report-core";
import { crc32, zipStore } from "../src/lib/zip";
import { deps, enter, gd, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
beforeAll(async () => {
  ({ db, customerId: cust } = await setupLab());
}, 120_000);

async function declare(rid: string, codes: string[], attrs: Record<string, unknown> = {}) {
  const params = await db.select().from(testParameter);
  await db.insert(requestLine).values(codes.map((code) => ({ requestId: rid, parameterId: params.find((p) => p.code === code)!.id, appliedPrice: 100_000 })));
  await db.insert(sample).values({ requestId: rid, seq: 1, nameRaw: "Mẫu đợt", attrs, receivedQty: 20 });
}

describe("3.3 Đợt nhận", () => {
  it("S23/N01 – gạch + cát + đá: 3 phiếu nháp cùng một mã đợt; nhận tất cả; phiếu chưa khai mẫu được báo riêng", async () => {
    const r = await createIntakeBatch(db, { customerId: cust, project: "Nhà ở xã hội Kiến Hưng", groupNos: [7, 2, 3] }, "tn");
    expect(r.batch.code).toMatch(/^DN\d{2}-0001$/);
    expect(r.requestIds).toHaveLength(3);
    const reqs = await db.select().from(request).where(eq(request.batchId, r.batch.id));
    expect(reqs.map((x) => x.groupNo).sort()).toEqual([2, 3, 7]);
    expect(reqs.every((x) => x.status === "nhap" && x.batchId === r.batch.id)).toBe(true);
    const id = (g: number) => reqs.find((x) => x.groupNo === g)!.id;
    await declare(id(7), ["CT-07-01"]);
    await declare(id(2), ["CT-02-01"], { loai_cat: "tu_nhien_tho" });
    // Đá chưa khai mẫu → không nhận được, nhưng 2 phiếu kia vẫn nhận
    const out = await confirmBatch(db, r.batch.id, "tn", { allowShort: true });
    if (out.ok.length !== 2) throw new Error(JSON.stringify(out.errors));
    expect(out.ok).toHaveLength(2);
    expect(out.errors).toHaveLength(1);
    expect(out.errors[0].groupNo).toBe(3);
    expect(out.errors[0].message).toMatch(/Chưa khai mẫu/);
    await declare(id(3), ["CT-03-01"], { co_hat: "5-10" });
    const out2 = await confirmBatch(db, r.batch.id, "tn", { allowShort: true });
    if (out2.ok.length !== 1) throw new Error(JSON.stringify(out2.errors));
    expect(out2.ok).toHaveLength(1);
    const ov = await batchOverview(db, r.batch.id);
    expect(ov!.rows.every((x) => x.r.status === "da_tiep_nhan")).toBe(true);
    // Mã đợt in sẵn mỗi phiếu và hai đợt có mã khác nhau
    const r2 = await createIntakeBatch(db, { customerId: cust, groupNos: [7] }, "tn");
    expect(r2.batch.code).not.toBe(r.batch.code);
  });

  it("Thu gộp chia vào từng phiếu (nhận trước trừ trước), không thu quá; trả gộp một lần cho nhiều phiếu; gói ZIP giữ nguyên PDF", async () => {
    const r = await createIntakeBatch(db, { customerId: cust, groupNos: [7, 7] }, "tn");
    for (const rid of r.requestIds) await declare(rid, ["CT-07-01"]);
    await confirmBatch(db, r.batch.id, "tn", { allowShort: true });
    const ov = await batchOverview(db, r.batch.id);
    const total = ov!.due;
    expect(total).toBeGreaterThan(0);
    await expect(batchPayment(db, r.batch.id, { amount: total + 1 }, "tn")).rejects.toThrow(/lớn hơn/);
    const first = ov!.rows[0].money.due;
    const pay = await batchPayment(db, r.batch.id, { amount: first + 1000 }, "tn");
    expect(pay.parts).toHaveLength(2);
    expect(pay.parts[0].amount).toBe(first);
    expect(pay.parts[1].amount).toBe(1000);
    const m = await requestMoney(db, r.requestIds);
    expect(m.get(r.requestIds[0])!.due).toBe(0);
    expect((await db.select().from(payment).where(eq(payment.requestId, r.requestIds[1])))[0].note).toContain(r.batch.code);
    // Phát hành 2 mẫu → trả gộp một lần
    for (const x of ov!.rows) {
      const asg = await db.query.assignment.findFirst({ where: (a, { eq: e }) => e(a.sampleId, x.samples[0].id) });
      await enter(db, asg!.id, "tnv", "Đạt");
      await checkAssignments(db, [asg!.id], "tp");
      await issueReport(db, x.samples[0].id, gd, deps);
    }
    const ov2 = await batchOverview(db, r.batch.id);
    expect(ov2!.unsent).toHaveLength(2);
    await batchPayment(db, r.batch.id, { amount: ov2!.due }, "tn");
    const sent = await markReportsSent(db, ov2!.unsent.map((x) => x.id), { via: "email", userId: "tn", recipient: "Anh Nam" });
    expect(sent.sent).toHaveLength(2);
    expect((await batchOverview(db, r.batch.id))!.unsent).toHaveLength(0);
  }, 120_000);

  it("Gói ZIP: đúng cấu trúc, mỗi tệp giữ nguyên nội dung (CRC khớp)", () => {
    const a = new TextEncoder().encode("%PDF-1.7 phieu A");
    const b = new TextEncoder().encode("%PDF-1.7 phieu B dài hơn");
    const z = zipStore([{ name: "KQ26-000001.pdf", data: a }, { name: "KQ26-000002.pdf", data: b }]);
    expect(z.readUInt32LE(0)).toBe(0x04034b50);
    expect(z.readUInt32LE(14)).toBe(crc32(a));
    expect(z.subarray(30 + 15, 30 + 15 + a.length).equals(Buffer.from(a))).toBe(true);
    expect(z.readUInt32LE(z.length - 22)).toBe(0x06054b50);
    expect(z.readUInt16LE(z.length - 22 + 10)).toBe(2);
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });
});
