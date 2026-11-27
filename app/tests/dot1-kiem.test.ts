/** Đợt 1 – bước 1.3 (kiểm theo việc, K-01…K-08) và 1.4 (làm trọn quy trình, O01–O12) */
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { appMeta, fullProcessGrant, nonconformity, report, verificationItem } from "../src/db/schema";
import { checkAssignments, acceptReview, issueReport, returnForRework, uncheckAssignments, reopenForReplacement } from "../src/lib/report-core";
import { requestRetest, todayVN, addWorkingDays } from "../src/lib/lab-core";
import { assertSelfCheck, grantFullProcess, recordPostReview, revokeFullProcess, reviewerWarning } from "../src/lib/workflow-core";
import { noticesFor } from "../src/lib/notify-core";
import { getAccess } from "../src/lib/rbac-core";
import { renderReportPdf } from "../src/lib/pdf/report-pdf";
import { addDays } from "../src/lib/catalog-core";
import { freshDb } from "./test-db";
import { bootstrapData } from "../src/lib/bootstrap";
import { TICKS, asgOf, deps, enter, gd, lastSnap, later, newSample, sampleOf, setupLab, solo } from "./dot1-fixture";

let db: Db;
let cust = "";
beforeAll(async () => {
  ({ db, customerId: cust } = await setupLab());
}, 120_000);

describe("1.3 Kiểm theo việc, bốn mắt theo việc", () => {
  it("K-01 / S10: việc xong ngày 1 kiểm ngay, việc khác còn đang làm", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-02"]);
    await enter(db, x.id("CT-07-01"), "tnv", "Không nứt vỡ");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    expect((await asgOf(db, x.id("CT-07-01")))?.status).toBe("da_soat_xet");
    expect((await asgOf(db, x.id("CT-07-02")))?.status).toBe("den_han");
    expect((await sampleOf(db, x.sid))?.status).toBe("dang_thuc_hien");
  });

  it("K-02 / S09: Trưởng phòng tự thử 1 chỉ tiêu – chỉ việc đó cần người khác kiểm", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-02", "CT-07-05"]);
    await enter(db, x.id("CT-07-01"), "tp", "Đạt");
    await enter(db, x.id("CT-07-02"), "tnv");
    await enter(db, x.id("CT-07-05"), "tnv", "Đạt");
    await expect(checkAssignments(db, [x.id("CT-07-01")], "tp")).rejects.toThrow(/bốn mắt/);
    await checkAssignments(db, [x.id("CT-07-02"), x.id("CT-07-05")], "tp"); // K-07: nhiều việc một lúc
    expect((await asgOf(db, x.id("CT-07-01")))?.status).toBe("da_nhap");
    await checkAssignments(db, [x.id("CT-07-01")], "gd");
    expect((await sampleOf(db, x.sid))?.status).toBe("cho_duyet");
    // Cách A: người duyệt được là người kiểm (tp kiểm, nhưng tp thử 07-01 → tp không duyệt được; gd thì được dù gd đã kiểm 07-01)
    const r = await issueReport(db, x.sid, gd, deps);
    expect(r.kind).toBe("du");
  });

  it("acceptReview (màn hình cũ) chỉ kiểm việc của người khác; mẫu toàn việc của mình → bốn mắt", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    await enter(db, x.id("CT-07-01"), "tp", "Đạt");
    await expect(acceptReview(db, x.sid, "tp", false)).rejects.toThrow(/bốn mắt/);
    expect(await acceptReview(db, x.sid, "gd", false)).toBe("cho_duyet");
  });

  it("K-03 / O02: không còn ai khác có quyền kiểm → báo sớm “cần Giám đốc kiểm”", async () => {
    const d2 = await freshDb();
    await bootstrapData(d2);
    const { user, role, userRole } = await import("../src/db/schema");
    const now = new Date();
    await d2.insert(user).values({ id: "mot", name: "MỘT", email: "m@x.vn", emailVerified: true, createdAt: now, updatedAt: now });
    const tpRole = (await d2.select().from(role)).find((r) => r.code === "truong_phong")!;
    await d2.insert(userRole).values({ userId: "mot", roleId: tpRole.id });
    expect(await reviewerWarning(d2, "mot", 7)).toMatch(/Giám đốc/);
    expect(await reviewerWarning(db, "tp", 7)).toBeNull(); // phòng còn gd, solo
  }, 60_000);

  it("K-04: trả lại một việc – chỉ việc đó về ③, việc khác giữ Đã kiểm", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-05"]);
    await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
    await enter(db, x.id("CT-07-05"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01"), x.id("CT-07-05")], "tp");
    await returnForRework(db, [x.id("CT-07-05")], "Ghi sai đơn vị", "tp");
    expect((await asgOf(db, x.id("CT-07-05")))?.status).toBe("den_han");
    expect((await asgOf(db, x.id("CT-07-01")))?.status).toBe("da_soat_xet");
  });

  it("K-05: người kiểm yêu cầu thử lại – lần cũ “không dùng – lý do”, lần mới ở ③", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    await enter(db, x.id("CT-07-02"), "tnv");
    await expect(requestRetest(db, x.id("CT-07-02"), "x", "tp")).rejects.toThrow(/lý do/);
    const r = await requestRetest(db, x.id("CT-07-02"), "Viên 4 lực cao bất thường", "tp");
    const old = await asgOf(db, x.id("CT-07-02"));
    expect(old?.status).toBe("thu_lai");
    expect(old?.unusedReason).toMatch(/Người kiểm yêu cầu thử lại/);
    expect((await asgOf(db, r.id))?.status).toBe("den_han");
    expect((await asgOf(db, r.id))?.attempt).toBe(2);
  });

  it("K-06: cấu hình dùng có điều kiện (K09) phải tick đã xem", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    await enter(db, x.id("CT-07-02"), "tnv");
    await db.update(verificationItem).set({ level: "y" }).where(eq(verificationItem.code, "V05"));
    await expect(checkAssignments(db, [x.id("CT-07-02")], "tp")).rejects.toThrow(/K09/);
    await checkAssignments(db, [x.id("CT-07-02")], "tp", { ack: true });
    await db.update(verificationItem).set({ level: "g" }).where(eq(verificationItem.code, "V05"));
  });

  it("K-08: kiểm xong phát hiện sai trước phát hành → bỏ kiểm (lý do) về ④", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    await expect(uncheckAssignments(db, [x.id("CT-07-01")], "", "tp")).rejects.toThrow(/lý do/);
    await uncheckAssignments(db, [x.id("CT-07-01")], "Nhầm mẫu khi đối chiếu", "tp");
    expect((await asgOf(db, x.id("CT-07-01")))?.status).toBe("da_nhap");
    expect((await sampleOf(db, x.sid))?.status).toBe("cho_soat_xet");
  });
});

describe("1.4 Làm trọn quy trình, tự kiểm, hậu kiểm", () => {
  it("chỉ cấp cho người có đủ quyền thử + kiểm + duyệt; có lý do", async () => {
    await expect(grantFullProcess(db, { userId: "tnv", groupNos: null, fromOn: "2026-01-01", toOn: null, reason: "Phòng ít người" }, "gd")).rejects.toThrow(/đồng thời/);
    await expect(grantFullProcess(db, { userId: "solo", groupNos: null, fromOn: "2026-01-01", toOn: null, reason: "" }, "gd")).rejects.toThrow(/lý do/);
    await grantFullProcess(db, { userId: "solo", groupNos: [7], fromOn: "2026-01-01", toOn: null, reason: "Phòng chỉ còn một người buổi chiều" }, "gd");
  });

  it("O01 / O10 / S36: một người nhận → thử → tự kiểm → phát hành; phiếu một ô ký; nhật ký ghi tự kiểm", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    await enter(db, x.id("CT-07-02"), "solo");
    // O03: vừa nhập xong bấm ngay → phải chờ
    await expect(checkAssignments(db, [x.id("CT-07-02")], "solo", { selfCheck: { ticks: TICKS } })).rejects.toThrow(/chờ thêm/);
    await expect(checkAssignments(db, [x.id("CT-07-02")], "solo", { selfCheck: { ticks: ["doi_chieu"] }, now: later() })).rejects.toThrow(/3 ô/);
    await checkAssignments(db, [x.id("CT-07-02")], "solo", { selfCheck: { ticks: TICKS }, now: later() });
    const a = await asgOf(db, x.id("CT-07-02"));
    expect(a?.reviewKind).toBe("tu_kiem");
    expect((a?.selfCheck as { ticks: string[] }).ticks).toHaveLength(3);
    await expect(issueReport(db, x.sid, solo, deps)).rejects.toThrow(/bốn mắt/);
    const r = await issueReport(db, x.sid, solo, deps, { selfIssue: { ticks: TICKS }, now: later() });
    expect(r.selfIssued).toBe(true);
    expect(lastSnap().signers.single).toBe(true);
    const pdf = await renderReportPdf(lastSnap());
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect((await sampleOf(db, x.sid))?.status).toBe("da_phat_hanh");
    // Tối thiểu 1 phiếu mỗi người mỗi tuần vào hậu kiểm
    const rp = await db.query.report.findFirst({ where: eq(report.id, r.id) });
    expect(rp?.postReview).toBe("cho");
  });

  it("O04: người làm trọn gửi người khác kiểm → đi theo cách A, phiếu ký đủ 3 ô, không hậu kiểm", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    await enter(db, x.id("CT-07-02"), "solo");
    await checkAssignments(db, [x.id("CT-07-02")], "tp");
    const r = await issueReport(db, x.sid, gd, deps);
    expect(r.selfIssued).toBe(false);
    expect(lastSnap().signers.single).toBe(false);
    expect((await db.query.report.findFirst({ where: eq(report.id, r.id) }))?.postReview).toBeNull();
  });

  it("O05 / S38: tự phát hành phiếu không đạt → hậu kiểm bắt buộc 100 %", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    await enter(db, x.id("CT-07-02"), "solo", "fail");
    await checkAssignments(db, [x.id("CT-07-02")], "solo", { selfCheck: { ticks: TICKS }, now: later() });
    const r = await issueReport(db, x.sid, solo, deps, { selfIssue: { ticks: TICKS }, now: later(), rng: () => 0.99 });
    expect(r.postReview?.mandatory).toBe(true);
    expect(r.postReview?.reasons.join()).toMatch(/không đạt/);
    // Giám đốc thấy trong chuông "chờ hậu kiểm"
    const n = await noticesFor(db, "gd", (await getAccess(db, "gd")).permissions, todayVN());
    expect(n.some((x) => /hậu kiểm/.test(x.text))).toBe(true);
  });

  it("O06 / S39: hậu kiểm phát hiện sai → sự không phù hợp + bản thay thế; người tự phát hành không tự hậu kiểm", async () => {
    const rp = (await db.select().from(report).where(eq(report.postReview, "cho")))[0];
    await expect(recordPostReview(db, rp.id, "dat", "", "solo")).rejects.toThrow(/không tự hậu kiểm/);
    await expect(recordPostReview(db, rp.id, "co_van_de", "", "gd")).rejects.toThrow(/vấn đề/);
    const out = await recordPostReview(db, rp.id, "co_van_de", "Đơn vị diện tích ghi sai", "gd");
    expect(out.ncNo).toBeGreaterThan(0);
    expect((await db.select().from(nonconformity)).some((n) => n.no === out.ncNo)).toBe(true);
    await reopenForReplacement(db, rp.sampleId, "Hậu kiểm phát hiện sai đơn vị", [], rp.id);
    const ids = rp.assignmentIds as string[];
    await checkAssignments(db, ids, "tp");
    const r2 = await issueReport(db, rp.sampleId, gd, deps);
    expect(r2.no).toBe(`${rp.no}-R1`);
    expect((await db.query.report.findFirst({ where: eq(report.id, rp.id) }))?.status).toBe("bi_thay_the");
  });

  it("O12: quyền làm trọn chỉ cho nhóm khác → không tự kiểm được nhóm gạch", async () => {
    await expect(assertSelfCheck(db, { userId: "solo", groupNo: 8, enteredAts: [], ticks: TICKS })).rejects.toThrow(/không có quyền/);
  });

  it("O07 / S40: quyền hết hạn giữa chừng → việc chờ người khác kiểm; Giám đốc nhận chuông", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    await enter(db, x.id("CT-07-01"), "solo", "Đạt");
    await db.update(fullProcessGrant).set({ toOn: addDays(todayVN(), -1) }).where(eq(fullProcessGrant.userId, "solo"));
    await expect(checkAssignments(db, [x.id("CT-07-01")], "solo", { selfCheck: { ticks: TICKS }, now: later() })).rejects.toThrow(/không có quyền/);
    const n = await noticesFor(db, "gd", (await getAccess(db, "gd")).permissions, todayVN());
    expect(n.find((x) => /hết quyền/.test(x.text))?.count).toBeGreaterThan(0);
    await checkAssignments(db, [x.id("CT-07-01")], "gd");
  });

  it("O08: thu hồi → từ lúc thu hồi tự kiểm bị chặn; phiếu đã phát hành giữ nguyên", async () => {
    const g = await grantFullProcess(db, { userId: "solo", groupNos: null, fromOn: "2026-01-01", toOn: null, reason: "Cấp lại để thử thu hồi" }, "gd");
    const before = await db.select().from(report).where(eq(report.selfIssued, true));
    await revokeFullProcess(db, g.id, "Đủ người trở lại", "gd");
    await expect(assertSelfCheck(db, { userId: "solo", groupNo: 7, enteredAts: [], ticks: TICKS })).rejects.toThrow(/không có quyền/);
    const after = await db.select().from(report).where(eq(report.selfIssued, true));
    expect(after.map((r) => r.status)).toEqual(before.map((r) => r.status));
  });

  it("O09: không tự báo cho mình việc chính mình vừa thử (chuông “việc chờ kiểm”)", async () => {
    const x = await newSample(db, cust, ["CT-07-05"]);
    await enter(db, x.id("CT-07-05"), "tp", "Đạt");
    const cnt = async (u: string) => (await noticesFor(db, u, (await getAccess(db, u)).permissions, todayVN())).find((n) => n.text === "việc chờ kiểm")?.count ?? 0;
    const forTp = await cnt("tp");
    const forGd = await cnt("gd");
    expect(forGd).toBe(forTp + 1);
  });

  it("O11: hậu kiểm quá 3 ngày → nhắc đỏ", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    await grantFullProcess(db, { userId: "solo", groupNos: null, fromOn: "2026-01-01", toOn: null, reason: "Cấp lại cho O11" }, "gd");
    await enter(db, x.id("CT-07-01"), "solo", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01")], "solo", { selfCheck: { ticks: TICKS }, now: later() });
    const r = await issueReport(db, x.sid, solo, deps, { selfIssue: { ticks: TICKS }, now: later() });
    const due = (await db.query.report.findFirst({ where: eq(report.id, r.id) }))?.postReviewDue;
    expect(due).toBe(addWorkingDays(todayVN(), 3));
    await db.update(report).set({ postReviewDue: addDays(todayVN(), -1) }).where(eq(report.id, r.id));
    const n = await noticesFor(db, "gd", (await getAccess(db, "gd")).permissions, todayVN());
    expect(n.find((x) => x.text === "phiếu hậu kiểm quá hạn")?.level).toBe("bad");
  });

  it("S37: người không có quyền làm trọn tự kiểm → bị chặn ở máy chủ, có hướng dẫn", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    await enter(db, x.id("CT-07-01"), "tp", "Đạt");
    await expect(checkAssignments(db, [x.id("CT-07-01")], "tp", { selfCheck: { ticks: TICKS }, now: later() })).rejects.toThrow(/người khác kiểm hoặc Giám đốc/);
  });

  it("S41: cùng ngày sáng đủ người (cách A), chiều một người (làm trọn) – không phải đổi cài đặt", async () => {
    const a = await newSample(db, cust, ["CT-07-05"]);
    await enter(db, a.id("CT-07-05"), "tnv", "Đạt");
    await checkAssignments(db, [a.id("CT-07-05")], "tp");
    expect((await issueReport(db, a.sid, gd, deps)).selfIssued).toBe(false);
    const b = await newSample(db, cust, ["CT-07-05"]);
    await enter(db, b.id("CT-07-05"), "solo", "Đạt");
    await checkAssignments(db, [b.id("CT-07-05")], "solo", { selfCheck: { ticks: TICKS }, now: later() });
    expect((await issueReport(db, b.sid, solo, deps, { selfIssue: { ticks: TICKS }, now: later() })).selfIssued).toBe(true);
    expect((await db.query.appMeta.findFirst({ where: eq(appMeta.key, "cach_kiem") }))).toBeUndefined();
  });
});
