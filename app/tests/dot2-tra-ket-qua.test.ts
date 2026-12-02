/** Đợt 2 – 2.6 Trả kết quả (M10): R07 / S22 (trả khi còn nợ: cảnh báo, ghi lý do), nhiều phiếu một lần, người nhận */
import { beforeAll, describe, expect, it } from "vitest";
import { eq, inArray } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { payment, report, sample } from "../src/db/schema";
import { checkAssignments, issueReport, markReportsSent } from "../src/lib/report-core";
import { deps, enter, gd, newSample, sampleOf, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
beforeAll(async () => {
  ({ db, customerId: cust } = await setupLab());
}, 120_000);

async function issued(codes = ["CT-07-01"]) {
  const x = await newSample(db, cust, codes);
  for (const c of codes) { await enter(db, x.id(c), "tnv"); await checkAssignments(db, [x.id(c)], "tp"); }
  const rp = await issueReport(db, x.sid, gd, deps);
  return { ...x, rp };
}

describe("2.6 Trả kết quả", () => {
  it("R07/S22 – còn nợ: linh hoạt (Tài liệu 12) – không ghi lý do vẫn trả được, nhật ký ghi số nợ; có lý do thì lưu lý do; lưu cách trả + người nhận", async () => {
    const y = await issued();
    const r0 = await markReportsSent(db, [y.rp.id], { via: "email", userId: "tn" });
    expect(r0.debt).toBe(100_000);
    expect(r0.reason).toBe("Trả khi còn nợ – không ghi lý do");
    const x = await issued();
    const r = await markReportsSent(db, [x.rp.id], { via: "zalo", userId: "tn", recipient: "Anh Tùng – Zalo 0988111222", reasonIfDebt: "Khách quen, thanh toán cuối tháng" });
    expect(r.debt).toBe(100_000);
    expect(r.reason).toBe("Khách quen, thanh toán cuối tháng");
    const rp = await db.query.report.findFirst({ where: eq(report.id, x.rp.id) });
    expect(rp).toMatchObject({ sentVia: "zalo", sentBy: "tn", sentTo: "Anh Tùng – Zalo 0988111222" });
    expect((await sampleOf(db, x.sid))?.status).toBe("da_tra");
    await expect(markReportsSent(db, [x.rp.id], { via: "email", userId: "tn" })).rejects.toThrow(/đã trả rồi/);  });

  it("trả gộp phiếu còn nợ + phiếu đã thu đủ: nhật ký chỉ ghi “còn nợ” cho đúng phiếu còn nợ (Đợt 4)", async () => {
    const owe = await issued();
    const paid = await issued();
    await db.insert(payment).values({ requestId: paid.rid, amount: 100_000, paidOn: "2026-12-01", method: "tien_mat", createdBy: "tn" });
    const r = await markReportsSent(db, [owe.rp.id, paid.rp.id], { via: "email", userId: "tn" });
    const by = new Map(r.sent.map((x) => [x.id, x]));
    expect(by.get(owe.rp.id)).toMatchObject({ debt: 100_000, reason: "Trả khi còn nợ – không ghi lý do" });
    expect(by.get(paid.rp.id)).toMatchObject({ debt: 0, reason: null });
  });

  it("đã thu đủ: trả nhiều phiếu (nhiều mẫu của cùng phiếu yêu cầu) một lần, không cần lý do", async () => {
    const a = await issued();
    // Thêm mẫu thứ hai vào cùng phiếu: phát hành riêng
    const b = await issued();
    await db.update(sample).set({ requestId: a.rid }).where(eq(sample.id, b.sid));
    await db.insert(payment).values({ requestId: a.rid, amount: 1_000_000, paidOn: "2026-11-27", method: "chuyen_khoan", createdBy: "tn" });
    const r = await markReportsSent(db, [a.rp.id, b.rp.id], { via: "email", userId: "tn", recipient: "ketqua@khach.vn" });
    expect(r.sent).toHaveLength(2);
    expect(r.debt).toBe(0);
    const rows = await db.select().from(report).where(inArray(report.id, [a.rp.id, b.rp.id]));
    expect(rows.every((x) => x.sentAt && x.sentTo === "ketqua@khach.vn")).toBe(true);
  });

  it("phiếu đã bị thay thế không trả được; danh sách rỗng báo lỗi", async () => {
    const x = await issued();
    await db.update(report).set({ status: "bi_thay_the" }).where(eq(report.id, x.rp.id));
    await expect(markReportsSent(db, [x.rp.id], { via: "email", userId: "tn", reasonIfDebt: "abc" })).rejects.toThrow(/đã bị thay thế/);
    await expect(markReportsSent(db, [], { via: "email", userId: "tn" })).rejects.toThrow(/Chọn phiếu/);
  });
});
