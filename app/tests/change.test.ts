import { beforeAll, describe, expect, it } from "vitest";
import { and, eq } from "drizzle-orm";
import { createDb, type Db } from "../src/db/create";
import { migrateDb } from "../src/db/migrate";
import { assignment, customer, request, requestLine, sample, testParameter, user } from "../src/db/schema";
import { bootstrapData } from "../src/lib/bootstrap";
import { confirmRequest, saveAssignmentData, LabError } from "../src/lib/lab-core";
import { addParameter, addSampleAfterConfirm, cancelAssignments, cancelSample } from "../src/lib/change-core";
import { requestMoney } from "../src/lib/money-core";

describe("Thay đổi sau tiếp nhận (A5) + mẫu dự phòng khi thử lại (B04)", () => {
  let db: Db;
  let reqId = "";
  const pid = async (code: string) => (await db.query.testParameter.findFirst({ where: eq(testParameter.code, code) }))!.id;
  beforeAll(async () => {
    db = createDb("pglite:memory");
    await migrateDb(db, "pglite:memory");
    await bootstrapData(db);
    const now = new Date();
    await db.insert(user).values({ id: "tn", name: "Tiếp nhận", email: "tn@x.vn", emailVerified: true, createdAt: now, updatedAt: now });
    const [c] = await db.insert(customer).values({ code: "KH", name: "Khách" }).returning();
    const [r] = await db.insert(request).values({ customerId: c.id, groupNo: 7, receivedOn: "2026-11-26", createdBy: "tn" }).returning();
    reqId = r.id;
    await db.insert(requestLine).values({ requestId: r.id, parameterId: await pid("CT-07-02"), qty: 1, appliedPrice: 100_000 });
    await db.insert(sample).values([
      { requestId: r.id, seq: 1, nameRaw: "Gạch M75 lô 1", attrs: { mac: 7.5 }, receivedQty: 20 },
      { requestId: r.id, seq: 2, nameRaw: "Gạch M75 lô 2", attrs: { mac: 7.5 }, receivedQty: 6 }, // đủ thử nhưng thiếu dự phòng
    ]);
    await confirmRequest(db, r.id, "tn");
  }, 60_000);

  it("tiền phiếu = giá × số mẫu có chỉ tiêu; hủy chỉ tiêu → tiền giảm", async () => {
    expect((await requestMoney(db, [reqId])).get(reqId)!.billed).toBe(200_000);
    const s2 = (await db.select().from(sample).where(and(eq(sample.requestId, reqId), eq(sample.seq, 2))))[0];
    const a2 = (await db.select().from(assignment).where(eq(assignment.sampleId, s2.id)))[0];
    await expect(cancelAssignments(db, [a2.id], "x")).rejects.toThrow(/lý do/);
    await cancelAssignments(db, [a2.id], "Khách rút yêu cầu cho mẫu 2");
    expect((await db.query.assignment.findFirst({ where: eq(assignment.id, a2.id) }))!.cancelReason).toMatch(/rút/);
    expect((await requestMoney(db, [reqId])).get(reqId)!.billed).toBe(100_000);
  });

  it("thêm chỉ tiêu sau tiếp nhận → tạo dòng giá + chỉ định thử cho mẫu chọn", async () => {
    const s1 = (await db.select().from(sample).where(and(eq(sample.requestId, reqId), eq(sample.seq, 1))))[0];
    const r = await addParameter(db, reqId, await pid("CT-07-04"), [s1.id], "Khách bổ sung qua email");
    expect(r.created).toHaveLength(1);
    await expect(addParameter(db, reqId, await pid("CT-07-04"), [s1.id], "Lặp lại lần nữa")).rejects.toThrow(/đã có/);
    const a = await db.query.assignment.findFirst({ where: eq(assignment.id, r.created[0]) });
    expect(a?.addedNote).toMatch(/bổ sung/);
  });

  it("thêm mẫu bổ sung → cấp mã mới, đủ chỉ tiêu của phiếu; hủy mẫu giữ mã", async () => {
    await expect(addSampleAfterConfirm(db, reqId, { nameRaw: "Gạch lô 3", attrs: {}, receivedQty: 20, sealNo: null }, "Khách gửi thêm")).rejects.toThrow(/mác/);
    const x = await addSampleAfterConfirm(db, reqId, { nameRaw: "Gạch lô 3", attrs: { mac: 7.5 }, receivedQty: 20, sealNo: null }, "Khách gửi thêm mẫu");
    expect(x.code).toMatch(/^M26-\d{6}$/);
    expect((await db.select().from(assignment).where(eq(assignment.sampleId, x.id))).length).toBe(2);
    await cancelSample(db, x.id, "Mẫu vỡ khi vận chuyển");
    const s = await db.query.sample.findFirst({ where: eq(sample.id, x.id) });
    expect([s?.status, s?.code]).toEqual(["huy", x.code]);
    expect((await db.select().from(assignment).where(eq(assignment.sampleId, x.id))).every((a) => a.status === "huy")).toBe(true);
    await expect(cancelSample(db, x.id, "Hủy lần nữa")).rejects.toThrow(LabError);
  });

  it("B04: thử lại khi mẫu thiếu dự phòng → cảnh báo trên chỉ định thử mới", async () => {
    // Mẫu 2 nhận 6 viên (< 20 cần) – thêm lại chỉ tiêu nén rồi nhập lệch để phải thử lại
    const s2 = (await db.select().from(sample).where(and(eq(sample.requestId, reqId), eq(sample.seq, 2))))[0];
    const r = await addParameter(db, reqId, await pid("CT-07-02"), [s2.id], "Khách đồng ý thử lại nén");
    const id = r.created[0];
    const a = await db.query.assignment.findFirst({ where: eq(assignment.id, id) });
    if (a!.status !== "den_han") await db.update(assignment).set({ status: "den_han", stages: [] }).where(eq(assignment.id, id));
    const faces = { a1: [105, 106, 103, 103, 105], b1: [95, 94, 94, 95, 93], a2: [105, 106, 103, 103, 105], b2: [95, 94, 94, 95, 93] };
    const out = await saveAssignmentData(db, id, "tn", { ...faces, P: [78.96, 83.21, 30, 89.88, 200] }, { final: true });
    expect(out.status).toBe("thu_lai");
    expect(out.spareShort).toBe(true);
    const retry = (await db.select().from(assignment).where(and(eq(assignment.sampleId, s2.id), eq(assignment.attempt, 2))))[0];
    expect(retry.allocation).toMatch(/Thiếu mẫu dự phòng/);
  });

  it("A11: báo cáo năm gửi Sở Xây dựng – đếm đúng, xuất Excel nhiều trang tính", async () => {
    const { annualReport, annualSheets } = await import("../src/lib/annual-core");
    const { toXlsxSheets } = await import("../src/lib/excel");
    const r = await annualReport(db, 2026, "2026-11-27");
    expect(r.summary.requests).toBe(1);
    expect(r.summary.samples).toBe(2); // mẫu bổ sung đã hủy không tính
    expect(r.byGroup[0].no).toBe(7);
    expect(r.capability.length).toBeGreaterThan(100);
    const sheets = annualSheets(r);
    expect(sheets.map((x) => x.name)).toContain("Nang luc cong bo");
    const buf = await toXlsxSheets(sheets);
    expect(buf.subarray(0, 2).toString()).toBe("PK");
  });
});
