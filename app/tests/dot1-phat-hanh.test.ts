/** Đợt 1 – bước 1.10: phát hành đủ / từng phần / bổ sung (-B1) / thay thế; R01–R12, S11, S12, S36 */
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { appMeta, payment, report } from "../src/db/schema";
import { checkAssignments, issueMany, issueReport, issuePlan, markReportSent, reopenForReplacement, reportChain } from "../src/lib/report-core";
import { requestMoney } from "../src/lib/money-core";
import { cancelAssignments } from "../src/lib/change-core";
import { pauseAssignments } from "../src/lib/workflow-core";
import { grantFullProcess } from "../src/lib/workflow-core";
import { receiveFromSubcontractor, sendToSubcontractor } from "../src/lib/b13-core";
import { noticesFor } from "../src/lib/notify-core";
import { getAccess } from "../src/lib/rbac-core";
import { todayVN } from "../src/lib/lab-core";
import { TICKS, asgOf, deps, enter, gd, lastSnap, later, newSample, sampleOf, setupLab, solo } from "./dot1-fixture";

let db: Db;
let cust = "";
let subId = "";
beforeAll(async () => {
  ({ db, customerId: cust, subId } = await setupLab());
}, 120_000);

describe("1.10 Phát hành theo việc", () => {
  it("R01 / R11 / S11: phát hành từng phần (lý do bắt buộc), 28 ngày sau phát hành bổ sung -B1; QR liên kết; tiền không đổi", async () => {
    const x = await newSample(db, cust, ["CT-07-02", "CT-07-01"], { printConclusion: true });
    const money0 = (await requestMoney(db, [x.rid])).get(x.rid)!.billed;
    await enter(db, x.id("CT-07-02"), "tnv");
    await checkAssignments(db, [x.id("CT-07-02")], "tp");
    expect((await issuePlan(db, x.sid)).kind).toBe("tung_phan");
    await expect(issueReport(db, x.sid, gd, deps)).rejects.toThrow(/từng phần phải ghi lý do/);
    const p1 = await issueReport(db, x.sid, gd, deps, { partialReason: "Khách cần gấp kết quả nén" });
    expect(p1.kind).toBe("tung_phan");
    expect(lastSnap().partialNote).toMatch(/Phiếu kết quả từng phần.*sẽ được báo tại phiếu bổ sung/);
    expect(lastSnap().conclusion).toMatch(/kết luận chung khi đủ chỉ tiêu/); // R11
    expect((await sampleOf(db, x.sid))?.status).toBe("phat_hanh_mot_phan");
    // phần còn lại
    await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    const b1 = await issueReport(db, x.sid, gd, deps, { overallConclusion: true });
    expect(b1.kind).toBe("bo_sung");
    expect(b1.no).toBe(`${p1.no}-B1`);
    expect(lastSnap().supplementOf?.no).toBe(p1.no);
    expect(lastSnap().rows).toHaveLength(1); // chỉ chứa việc mới
    expect(lastSnap().conclusion).toMatch(/Kết luận chung cho mẫu/);
    expect((await sampleOf(db, x.sid))?.status).toBe("da_phat_hanh");
    const chain = await reportChain(db, p1.id);
    expect(chain.map((c) => c.no)).toEqual([p1.no, b1.no]);
    expect((await requestMoney(db, [x.rid])).get(x.rid)!.billed).toBe(money0);
  });

  it("R02 / S12: thầu phụ trễ → phiếu từng phần; phần thầu phụ vào phiếu bổ sung", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-05"], { outsourced: ["CT-07-05"] });
    await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    await sendToSubcontractor(db, [x.id("CT-07-05")], subId, "2026-11-27", "tp");
    const p = await issueReport(db, x.sid, gd, deps, { partialReason: "Thầu phụ trễ hẹn" });
    expect(lastSnap().partialNote).toMatch(/Phiếu kết quả từng phần/);
    await receiveFromSubcontractor(db, x.id("CT-07-05"), { result: "Đạt", unit: "-", reportNo: "TP-9", receivedOn: "2026-12-20" }, "tn");
    await checkAssignments(db, [x.id("CT-07-05")], "tp");
    const b = await issueReport(db, x.sid, gd, deps);
    expect(b.no).toBe(`${p.no}-B1`);
    expect(lastSnap().rows[0].outsourced).toBe(true);
  });

  it("R03: việc bị hủy → phiếu ghi “không thực hiện – lý do”", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-05"]);
    await cancelAssignments(db, [x.id("CT-07-05")], "Khách rút chỉ tiêu này");
    await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    const r = await issueReport(db, x.sid, gd, deps);
    expect(r.kind).toBe("du");
    expect(lastSnap().notPerformed?.[0]).toMatch(/không thực hiện – Khách rút chỉ tiêu này/);
  });

  it("R04: duyệt nhiều phiếu – PDF lần lượt có tiến độ; một phiếu lỗi không làm hỏng phiếu khác", async () => {
    const xs = [];
    for (let i = 0; i < 3; i++) {
      const x = await newSample(db, cust, ["CT-07-01"]);
      await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
      await checkAssignments(db, [x.id("CT-07-01")], "tp");
      xs.push(x);
    }
    let n = 0;
    const bad = { ...deps, render: async (s: Parameters<typeof deps.render>[0]) => { if (++n === 2) throw new Error("hỏng phông chữ"); return deps.render(s); } };
    const progress: number[] = [];
    const out = await issueMany(db, xs.map((x) => ({ sampleId: x.sid })), gd, bad, (p) => { progress.push(p.done); });
    expect(out.ok).toHaveLength(2);
    expect(out.errors[0]).toMatch(/hỏng phông chữ/);
    expect(progress).toEqual([1, 2, 3]);
    expect((await sampleOf(db, xs[1].sid))?.status).toBe("cho_duyet"); // phiếu lỗi vẫn chờ, làm lại được
    expect((await sampleOf(db, xs[2].sid))?.status).toBe("da_phat_hanh");
  });

  it("R05 / R06 / R09: bản thay thế đúng phiếu chứa việc (-B1-R1); QR phiếu cũ báo đã bị thay", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-05"]);
    await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    const p = await issueReport(db, x.sid, gd, deps, { partialReason: "Khách cần gấp" });
    await enter(db, x.id("CT-07-05"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-05")], "tp");
    const b = await issueReport(db, x.sid, gd, deps);
    // Sửa tên mẫu ở phiếu bổ sung, không thử lại (R06)
    await reopenForReplacement(db, x.sid, "Khách đề nghị sửa tên mẫu", [], b.id);
    expect((await asgOf(db, x.id("CT-07-01")))?.status).toBe("da_phat_hanh"); // phiếu kia không đụng tới
    await checkAssignments(db, [x.id("CT-07-05")], "tp");
    const r = await issueReport(db, x.sid, gd, deps);
    expect(r.no).toBe(`${p.no}-B1-R1`);
    const chain = await reportChain(db, b.id);
    expect(chain.find((c) => c.no === b.no)?.status).toBe("bi_thay_the");
    expect(chain.find((c) => c.no === p.no)?.status).toBe("hieu_luc");
  });

  it("chốt kỹ thuật: cấu hình chưa duyệt chặn phát hành; tạm dừng vì sự không phù hợp giữ phiếu", async () => {
    const x = await newSample(db, cust, ["CT-07-03"]);
    await db.update((await import("../src/db/schema")).assignment).set({ status: "da_soat_xet", result: { complete: true, results: [], flags: [], checks: [], rows: {}, rowLabels: [], rejected: [], errors: [], retest: false, pass: true } }).where(eq((await import("../src/db/schema")).assignment.id, x.id("CT-07-03")));
    await expect(issueReport(db, x.sid, gd, deps)).rejects.toThrow(/chưa xác minh|chưa được Giám đốc duyệt/);
    const y = await newSample(db, cust, ["CT-07-01", "CT-07-05"]);
    await enter(db, y.id("CT-07-01"), "tnv", "Đạt");
    await checkAssignments(db, [y.id("CT-07-01")], "tp");
    await pauseAssignments(db, [y.id("CT-07-05")], { code: "khong_phu_hop", watcherId: "qlkt" }, "qlkt");
    await expect(issueReport(db, y.sid, gd, deps, { partialReason: "Khách cần gấp" })).rejects.toThrow(/sự không phù hợp/);
  });

  it("R07 / R08 / R10: trả từng phiếu; chưa thu đủ → cảnh báo, phải ghi lý do; mẫu “đã trả” khi mọi phiếu đã trả", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-05"]);
    await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    const p = await issueReport(db, x.sid, gd, deps, { partialReason: "Khách cần gấp" });
    await expect(markReportSent(db, p.id, "email", "tn")).rejects.toThrow(/chưa thu đủ/);
    const s1 = await markReportSent(db, p.id, "email", "tn", "Khách cam kết chuyển khoản tuần sau");
    expect(s1.debt).toBeGreaterThan(0);
    await enter(db, x.id("CT-07-05"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-05")], "tp");
    const b = await issueReport(db, x.sid, gd, deps);
    expect((await sampleOf(db, x.sid))?.status).toBe("da_phat_hanh");
    // R10: phiếu quá 7 ngày chưa trả → nhắc
    await db.update(report).set({ issuedAt: new Date(Date.now() - 9 * 86_400_000) }).where(eq(report.id, b.id));
    const n = await noticesFor(db, "tn", (await getAccess(db, "tn")).permissions, todayVN());
    expect(n.find((v) => /quá 7 ngày/.test(v.text))?.count).toBeGreaterThan(0);
    await db.insert(payment).values({ requestId: x.rid, amount: 1_000_000, paidOn: todayVN() });
    await markReportSent(db, b.id, "zalo", "tn");
    expect((await sampleOf(db, x.sid))?.status).toBe("da_tra");
  });

  it("R12: in ảnh chữ ký theo cấu hình của Giám đốc", async () => {
    await db.insert(appMeta).values({ key: "in_chu_ky", value: "1" });
    const x = await newSample(db, cust, ["CT-07-01"]);
    await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    await issueReport(db, x.sid, gd, deps);
    expect(lastSnap().signers.signatureFiles).not.toBeNull();
    await db.delete(appMeta).where(eq(appMeta.key, "in_chu_ky"));
  });

  it("S36: một người làm trọn: nhận → thử → tự kiểm → phát hành → trả → thu tiền; phiếu một ô ký", async () => {
    await grantFullProcess(db, { userId: "solo", groupNos: null, fromOn: "2026-01-01", toOn: null, reason: "Chiều chỉ còn một người" }, "gd");
    const x = await newSample(db, cust, ["CT-07-02"]);
    await enter(db, x.id("CT-07-02"), "solo");
    await checkAssignments(db, [x.id("CT-07-02")], "solo", { selfCheck: { ticks: TICKS }, now: later() });
    const r = await issueReport(db, x.sid, solo, deps, { selfIssue: { ticks: TICKS }, now: later() });
    expect(r.selfIssued).toBe(true);
    expect(lastSnap().signers.single).toBe(true);
    await db.insert(payment).values({ requestId: x.rid, amount: 1_000_000, paidOn: todayVN() });
    expect((await requestMoney(db, [x.rid])).get(x.rid)?.status).toBe("da_thu");
    await markReportSent(db, r.id, "email", "solo");
    expect((await sampleOf(db, x.sid))?.status).toBe("da_tra");
  });
});
