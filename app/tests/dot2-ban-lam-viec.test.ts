/** Đợt 2 – 2.3 Bàn làm việc phiếu (M3): S01, S13, S21, bước phiếu, nút chính theo ưu tiên (O09), nhãn trạng thái */
import { beforeAll, describe, expect, it } from "vitest";
import { eq, inArray } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { assignment, contact, customer, payment, report, request, requestLine, sample, testParameter } from "../src/db/schema";
import { confirmRequest, dueOf } from "../src/lib/lab-core";
import { cancelAssignments } from "../src/lib/change-core";
import { requestMoney } from "../src/lib/money-core";
import { checkAssignments, issueReport, markReportSent } from "../src/lib/report-core";
import { searchSamples } from "../src/lib/search-core";
import { primaryFor, progressSummary, requestStep, segments, taskView } from "../src/lib/workbench-core";
import { asgOf, deps, enter, gd, lastSnap, newSample, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
beforeAll(async () => {
  ({ db, customerId: cust } = await setupLab());
}, 120_000);

const stepOf = async (rid: string) => {
  const r = (await db.query.request.findFirst({ where: eq(request.id, rid) }))!;
  const sids = (await db.select({ id: sample.id }).from(sample).where(eq(sample.requestId, rid))).map((x) => x.id);
  const asg = await db.select().from(assignment).where(inArray(assignment.sampleId, sids));
  const reps = await db.select().from(report).where(inArray(report.sampleId, sids));
  const m = (await requestMoney(db, [rid])).get(rid);
  return requestStep({ status: r.status, tasks: asg.map((a) => ({ ...a, started: !["cho_chuan_bi", "den_han", "cho_gui"].includes(a.status) || !!a.inputs })), unsentReports: reps.filter((x) => x.status === "hieu_luc" && !x.sentAt).length, moneyDue: m?.due ?? null });
};

describe("2.3 Bàn làm việc phiếu", () => {
  it("S01 – nhận phiếu gạch 2 mẫu × 4 chỉ tiêu: 8 việc, mỗi việc có phân viên và hạn riêng đúng; hạn phiếu = hạn lớn nhất", async () => {
    const [r] = await db.insert(request).values({ customerId: cust, groupNo: 7, receivedOn: "2026-11-26", createdBy: "tn" }).returning();
    const params = await db.select().from(testParameter);
    const codes = ["CT-07-01", "CT-07-02", "CT-07-03", "CT-07-04"];
    await db.insert(requestLine).values(codes.map((code) => ({ requestId: r.id, parameterId: params.find((p) => p.code === code)!.id, appliedPrice: 100_000 })));
    await db.insert(sample).values([1, 2].map((seq) => ({ requestId: r.id, seq, nameRaw: `Gạch đất sét nung M75 – ${seq}`, attrs: { mac: 7.5 }, receivedQty: 20 })));
    expect(await stepOf(r.id)).toBe(0);
    const out = await confirmRequest(db, r.id, "tn");
    const sids = (await db.select({ id: sample.id }).from(sample).where(eq(sample.requestId, r.id))).map((x) => x.id);
    const asg = await db.select().from(assignment).where(inArray(assignment.sampleId, sids));
    expect(asg).toHaveLength(8);
    expect(asg.every((a) => a.allocation && a.expectedOn)).toBe(true);
    // Hai mẫu cùng chỉ tiêu → cùng hạn; hạn phiếu = hạn lớn nhất trong các việc
    for (const code of codes) expect(new Set(asg.filter((a) => a.parameterId === params.find((p) => p.code === code)!.id).map(dueOf)).size).toBe(1);
    expect(out.due).toBe(asg.map((a) => a.expectedOn!).sort().at(-1));
    expect(await stepOf(r.id)).toBe(1); // Đang thử (Tài liệu 12: bỏ bước "Đã nhận mẫu")
    expect(progressSummary(asg)).toMatch(/^0\/8 việc xong/);
  });

  it("bước phiếu đi đủ 5 bước (Tài liệu 12): Nháp → Đang thử → Chờ trả → Đã trả → Hoàn tất; nút chính theo thứ tự ưu tiên", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    const can = { nhan: true, duyet: true, tungPhan: true, tra: true, thu: true };
    expect(await stepOf(x.rid)).toBe(1);
    await enter(db, x.id("CT-07-01"), "tnv");
    expect(await stepOf(x.rid)).toBe(1); // vẫn Đang thử (có kết quả, chưa phát hành)
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    expect(await stepOf(x.rid)).toBe(1); // đã kiểm, chờ duyệt – phiếu vẫn Đang thử (mẫu ở Chờ duyệt)
    expect(primaryFor({ requestId: x.rid, step: 1, can, readySamples: 1, partialSamples: 0, unsentReports: 0, moneyDue: 100_000 })?.label).toBe("Duyệt phát hành 1 mẫu");
    // Người không có quyền duyệt (tiếp nhận kiêm thu tiền) thấy nút theo quyền của mình
    expect(primaryFor({ requestId: x.rid, step: 1, can: { ...can, duyet: false }, readySamples: 1, partialSamples: 0, unsentReports: 0, moneyDue: 100_000 })?.key).toBe("thu");
    const rp = await issueReport(db, x.sid, gd, deps);
    expect(await stepOf(x.rid)).toBe(2); // Chờ trả
    expect(primaryFor({ requestId: x.rid, step: 2, can, readySamples: 0, partialSamples: 0, unsentReports: 1, moneyDue: 100_000 })?.key).toBe("tra");
    await markReportSent(db, rp.id, "email", "tn");
    expect(await stepOf(x.rid)).toBe(3); // Đã trả – còn nợ
    await db.insert(payment).values({ requestId: x.rid, amount: 100_000, paidOn: "2026-11-27", method: "tien_mat", createdBy: "tn" });
    expect(await stepOf(x.rid)).toBe(4); // Hoàn tất (thu đủ)
    expect(primaryFor({ requestId: x.rid, step: 4, can, readySamples: 0, partialSamples: 0, unsentReports: 0, moneyDue: 0 })).toBeNull();
    expect(primaryFor({ requestId: x.rid, step: 0, can, readySamples: 0, partialSamples: 0, unsentReports: 0, moneyDue: null })?.label).toBe("Nhận mẫu");
    expect(primaryFor({ requestId: x.rid, step: 1, can, readySamples: 0, partialSamples: 1, unsentReports: 0, moneyDue: 0 })?.key).toBe("tung_phan");
  });

  it("S13 – hủy một chỉ tiêu đang ngâm: tiền giảm, việc ✕, phiếu kết quả ghi “không thực hiện – lý do”", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-04"]);
    await db.update(assignment).set({ status: "dang_chuan_bi" }).where(eq(assignment.id, x.id("CT-07-04")));
    const before = (await requestMoney(db, [x.rid])).get(x.rid)!.billed;
    await cancelAssignments(db, [x.id("CT-07-04")], "Khách rút yêu cầu độ hút nước");
    expect((await requestMoney(db, [x.rid])).get(x.rid)!.billed).toBe(before - 100_000);
    const a = (await asgOf(db, x.id("CT-07-04")))!;
    expect(taskView(a)).toMatchObject({ sym: "✕", text: "Đã hủy" });
    await enter(db, x.id("CT-07-01"), "tnv");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    await issueReport(db, x.sid, gd, deps);
    expect(lastSnap().notPerformed?.join(" ")).toMatch(/không thực hiện – Khách rút yêu cầu độ hút nước/);
  });

  it("S21 – khách gọi hỏi tiến độ: tìm theo số điện thoại (gõ liền hoặc có dấu cách/chấm)", async () => {
    const [c] = await db.insert(customer).values({ code: "HP", name: "Công ty Hòa Phát XD", phone: "0912.345.678" }).returning();
    await db.insert(contact).values({ customerId: c.id, name: "Anh Tùng", phone: "0988 111 222" });
    const x = await newSample(db, c.id, ["CT-07-01"]);
    expect((await searchSamples(db, { q: "0912345678" })).map((r) => r.s.id)).toContain(x.sid);
    expect((await searchSamples(db, { q: "0988 111 222" })).map((r) => r.s.id)).toContain(x.sid);
    expect((await searchSamples(db, { q: "345678" })).map((r) => r.s.id)).toContain(x.sid);
  });

  it("nhãn trạng thái luôn có ký hiệu + chữ; tạm dừng và thử lại được ưu tiên; thanh nhiều đoạn bỏ lần thử không dùng", () => {
    const base = { attempt: 1, dueOn: null, expectedOn: "2026-11-20", priority: "thuong", reviewNote: null, pause: null };
    expect(taskView({ ...base, status: "den_han" }, "2026-11-27")).toMatchObject({ tone: "blue", sym: "▲", late: true });
    expect(taskView({ ...base, status: "den_han", pause: { label: "Chờ khách gửi thêm mẫu" } })).toMatchObject({ tone: "orange", sym: "⏸", text: "Tạm dừng – chờ khách gửi thêm mẫu" });
    expect(taskView({ ...base, status: "den_han", attempt: 2 })).toMatchObject({ tone: "red", text: "Thử lại lần 2" });
    expect(taskView({ ...base, status: "da_soat_xet" }, "2026-11-27").late).toBe(false);
    const seg = segments([{ ...base, status: "da_phat_hanh" }, { ...base, status: "da_nhap" }, { ...base, status: "thu_lai" }, { ...base, status: "cho_chuan_bi" }]);
    expect(seg.reduce((t, s) => t + s.count, 0)).toBe(3);
    expect(seg.every((s) => s.label)).toBe(true);
  });
});
