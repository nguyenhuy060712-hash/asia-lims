import { beforeAll, describe, expect, it } from "vitest";
import { and, eq, inArray } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { freshDb } from "./test-db";
import { assignment, customer, request, requestLine, sample, testParameter, user } from "../src/db/schema";
import { bootstrapData } from "../src/lib/bootstrap";
import { LabError, addWorkingDays, checkSufficiency, confirmRequest, formatNumber, groupSetup, nameConflicts, nextNumber, prepStages, readyOn, revisionsOf, saveAssignmentData, savePrepNotes, stageRequirement, type StageState } from "../src/lib/lab-core";
import { addDays, todayVN } from "../src/lib/catalog-core";

describe("Đánh số & ngày làm việc", () => {
  it("định dạng đúng khuôn Tài liệu 03 mục 8", () => {
    expect(formatNumber("phieu_yc", 18901, 2026, "GREENCERT")).toBe("18901.26/VLXD.ASIA-GREENCERT");
    expect(formatNumber("mau", 4512, 2026)).toBe("M26-004512");
    expect(formatNumber("phien_thu", 321, 2026)).toBe("PT26-00321");
  });
  it("cộng ngày làm việc bỏ thứ Bảy, Chủ nhật, ngày lễ", () => {
    expect(addWorkingDays("2026-11-27", 1)).toBe("2026-11-30"); // thứ Sáu + 1 → thứ Hai
    expect(addWorkingDays("2026-11-27", 2, ["2026-11-30"])).toBe("2026-12-02");
  });
  it("tên mẫu mâu thuẫn thuộc tính (K04)", () => {
    expect(nameConflicts("Gạch đặc 215x96x56 M75", { mac: 5 })).toHaveLength(1);
    expect(nameConflicts("Gạch đặc 215x96x56 M75", { mac: 7.5 })).toEqual([]);
    expect(nameConflicts("Đá dăm (5-20 mm)", { co_hat: "10-40" })).toHaveLength(1);
    expect(nameConflicts("Đá dăm (5-20 mm)", { co_hat: "5-20" })).toEqual([]);
  });
});

describe("Luồng tiếp nhận → công đoạn → nhập số liệu", () => {
  let db: Db;
  let reqId = "";
  beforeAll(async () => {
    db = await freshDb();
    await bootstrapData(db);
    const now = new Date();
    await db.insert(user).values({ id: "tn", name: "Tiếp nhận", email: "tn@x.vn", emailVerified: true, createdAt: now, updatedAt: now });
  }, 60_000);

  it("số tăng dần, không trùng", async () => {
    const a = await nextNumber(db, "phien_thu", 2026);
    const b = await nextNumber(db, "phien_thu", 2026);
    expect(b).toBe(a + 1);
  });

  it("kiểm đủ mẫu gạch: 20 đủ, 15 thiếu lưu, 8 không đủ", async () => {
    const g = await groupSetup(db, 7);
    expect(g.sampling?.code).toBe("SM-GACH-DAT-SET");
    expect(g.attrs.map((a) => a.key)).toContain("mac");
    const p = ["CT-07-01", "CT-07-02", "CT-07-03", "CT-07-04"];
    expect(checkSufficiency(g.sampling, p, {}, 20).level).toBe("du");
    expect(checkSufficiency(g.sampling, p, {}, 15).level).toBe("thieu_luu");
    expect(checkSufficiency(g.sampling, p, {}, 8).level).toBe("khong_du");
  });

  it("xác nhận tiếp nhận tạo số phiếu, mã mẫu, chỉ định thử, phân viên", async () => {
    const [c] = await db.insert(customer).values({ code: "GREENCERT", name: "GreenCert" }).returning();
    const [r] = await db.insert(request).values({ customerId: c.id, groupNo: 7, receivedOn: "2026-11-26", createdBy: "tn" }).returning();
    reqId = r.id;
    const params = await db.select().from(testParameter);
    const pick = (code: string) => params.find((p) => p.code === code)!.id;
    await db.insert(requestLine).values(["CT-07-02", "CT-07-04"].map((code) => ({ requestId: r.id, parameterId: pick(code), qty: 1 })));
    await db.insert(sample).values({ requestId: r.id, seq: 1, nameRaw: "Gạch đất sét nung 6 lỗ M75", attrs: {}, receivedQty: 20 });
    await expect(confirmRequest(db, r.id, "tn")).rejects.toThrow(/chưa khai mác/);
    await db.update(sample).set({ attrs: { mac: 7.5 } }).where(eq(sample.requestId, r.id));
    const out = await confirmRequest(db, r.id, "tn");
    expect(out.no).toMatch(/^\d{5}\.26\/VLXD\.ASIA-GREENCERT$/);
    const s = await db.query.sample.findFirst({ where: eq(sample.requestId, r.id) });
    expect(s?.code).toMatch(/^M26-\d{6}$/);
    expect(s?.status).toBe("da_tiep_nhan");
    const asg = await db.select().from(assignment).where(eq(assignment.sampleId, s!.id));
    expect(asg).toHaveLength(2);
    const nen = asg.find((a) => a.formCode === "BM-GACH-NEN")!;
    expect(nen.allocation).toBe("viên 1–5");
    // Tài liệu 12: không còn bước chuẩn bị riêng – việc mới vào thẳng Chờ thử
    expect(nen.status).toBe("den_han");
    await expect(confirmRequest(db, r.id, "tn")).rejects.toThrow(LabError);
  });

  it("chuẩn bị chỉ là ghi chú (Tài liệu 12): không bấm giờ, ghi thực tế không bắt buộc, có ngày thử sớm nhất theo kế hoạch", async () => {
    const s = await db.query.sample.findFirst({ where: eq(sample.requestId, reqId) });
    const nen = (await db.select().from(assignment).where(and(eq(assignment.sampleId, s!.id), eq(assignment.formCode, "BM-GACH-NEN"))))[0];
    const prep = prepStages(nen.stages as StageState[]);
    expect(prep.length).toBeGreaterThan(0);
    expect(stageRequirement({ name: "Sấy", hours: 24 })).toBe("Sấy · 24 giờ");
    expect(stageRequirement({ name: "Dưỡng hộ", days: 28 })).toBe("Dưỡng hộ · 28 ngày");
    expect(readyOn("2026-11-26", [{ days: 28 }, {}])).toBe("2026-12-24");
    expect(readyOn("2026-11-26", [{}, {}])).toBe("2026-11-26");
    const r = await savePrepNotes(db, nen.id, ["Sấy từ 8h 26/11, đủ 24 giờ, 105 °C"]);
    expect(r.after[0]).toBe("Sấy từ 8h 26/11, đủ 24 giờ, 105 °C");
    const after = await db.query.assignment.findFirst({ where: eq(assignment.id, nen.id) });
    expect(after?.status).toBe("den_han");
    expect((after?.deviations as unknown[]).length).toBe(0);
  });

  it("nhập số liệu mẫu 67 → đã nhập, máy chủ tự tính; 2 viên lệch → tạo lần thử 2", async () => {
    const s = await db.query.sample.findFirst({ where: eq(sample.requestId, reqId) });
    const nen = (await db.select().from(assignment).where(and(eq(assignment.sampleId, s!.id), eq(assignment.formCode, "BM-GACH-NEN"))))[0];
    const faces = { a1: [105, 106, 103, 103, 105], b1: [95, 94, 94, 95, 93], a2: [105, 106, 103, 103, 105], b2: [95, 94, 94, 95, 93] };
    const bad = await saveAssignmentData(db, nen.id, "tn", { ...faces, P: [78.96, 83.21, 30, 89.88, 200] }, { final: true });
    expect(bad.status).toBe("thu_lai");
    expect(bad.retestCreated).toBe(true);
    const retry = (await db.select().from(assignment).where(and(eq(assignment.sampleId, s!.id), eq(assignment.attempt, 2))))[0];
    expect(retry.status).toBe("den_han");
    const ok = await saveAssignmentData(db, retry.id, "tn", { ...faces, P: [78.96, 83.21, 74.02, 89.88, 74.81] }, { final: true });
    expect(ok.status).toBe("da_nhap");
    expect(ok.stored.results.map((r) => r.published)).toEqual(["8,2", "7,6"]);
    expect(ok.stored.pass).toBe(true);
    const s2 = await db.query.sample.findFirst({ where: eq(sample.id, s!.id) });
    expect(s2?.status).toBe("dang_thuc_hien"); // hút nước chưa làm
  });

  it("K10: sửa số liệu đã chốt phải có lý do, số cũ vẫn giữ trong lịch sử", async () => {
    const s = await db.query.sample.findFirst({ where: eq(sample.requestId, reqId) });
    const retry = (await db.select().from(assignment).where(and(eq(assignment.sampleId, s!.id), eq(assignment.attempt, 2))))[0];
    const faces = { a1: [105, 106, 103, 103, 105], b1: [95, 94, 94, 95, 93], a2: [105, 106, 103, 103, 105], b2: [95, 94, 94, 95, 93] };
    // Lưu lại y nguyên → không đổi gì, không cần lý do
    const same = await saveAssignmentData(db, retry.id, "tn", { ...faces, P: [78.96, 83.21, 74.02, 89.88, 74.81] });
    expect(same.status).toBe("da_nhap");
    const changed = { ...faces, P: [78.96, 83.21, 74.02, 89.88, 75.5] };
    await expect(saveAssignmentData(db, retry.id, "tn", changed)).rejects.toThrow(/lý do/);
    const r = await saveAssignmentData(db, retry.id, "tn", changed, { final: true, reason: "Chép nhầm viên 5 từ phiếu giấy" });
    expect(r.revised).toBe(true);
    expect(r.status).toBe("da_nhap");
    const hist = await revisionsOf(db, [retry.id]);
    expect(hist.map((h) => h.kind)).toEqual(["hoan_tat", "sua", "hoan_tat"]);
    expect((hist[1].inputs as { P: number[] }).P[4]).toBe(74.81); // số gốc còn nguyên
    expect(hist[1].reason).toMatch(/Chép nhầm/);
    expect((hist[2].inputs as { P: number[] }).P[4]).toBe(75.5);
  });
});

describe("Soát xét → duyệt → phát hành phiếu PDF", () => {
  let db: Db;
  let sid = "";
  beforeAll(async () => {
    db = await freshDb();
    await bootstrapData(db);
    const now = new Date();
    await db.insert(user).values(["tnv", "tp", "gd"].map((id) => ({ id, name: id.toUpperCase(), email: `${id}@x.vn`, emailVerified: true, createdAt: now, updatedAt: now })));
    // Duyệt cấu hình nén gạch + mức yêu cầu (bản nháp → đang dùng)
    const { submitConfig, approveConfig } = await import("../src/lib/config-core");
    const { configVersion } = await import("../src/db/schema");
    for (const code of ["YC-GACH-DAT-SET", "BM-GACH-NEN"]) {
      const c = await db.query.configVersion.findFirst({ where: eq(configVersion.code, code) });
      await submitConfig(db, c!.id, "tnv");
      await approveConfig(db, c!.id, "gd", null);
    }
    const [c] = await db.insert(customer).values({ code: "ICB", name: "Công ty Chứng nhận ICB", address: "Hà Nội" }).returning();
    const [r] = await db.insert(request).values({ customerId: c.id, groupNo: 7, receivedOn: "2026-11-26", purpose: "Chứng nhận hợp quy", printNote: "Được đối chiếu ráp mã sau khi có kết quả thử nghiệm" }).returning();
    const nen = (await db.select().from(testParameter)).find((p) => p.code === "CT-07-02")!;
    await db.insert(requestLine).values({ requestId: r.id, parameterId: nen.id });
    const [s] = await db.insert(sample).values({ requestId: r.id, seq: 1, nameRaw: "Gạch đất sét nung 6 lỗ M75", attrs: { mac: 7.5 }, receivedQty: 20 }).returning();
    sid = s.id;
    await confirmRequest(db, r.id, "tnv");
    const a = (await db.select().from(assignment).where(eq(assignment.sampleId, s.id)))[0];
    await db.update(assignment).set({ status: "den_han" }).where(eq(assignment.id, a.id));
    const faces = { a1: [105, 106, 103, 103, 105], b1: [95, 94, 94, 95, 93], a2: [105, 106, 103, 103, 105], b2: [95, 94, 94, 95, 93] };
    await saveAssignmentData(db, a.id, "tnv", { ...faces, P: [78.96, 83.21, 74.02, 89.88, 74.81] }, { final: true });
  }, 60_000);

  it("người nhập không tự soát xét; V03 🔴 chặn phát hành", async () => {
    const { acceptReview, sampleIssues } = await import("../src/lib/report-core");
    expect((await db.query.sample.findFirst({ where: eq(sample.id, sid) }))?.status).toBe("cho_soat_xet");
    await expect(acceptReview(db, sid, "tnv", true)).rejects.toThrow(/bốn mắt/);
    const iss = await sampleIssues(db, sid);
    expect(iss.blocking.some((b) => b.code === "CAU_HINH")).toBe(true);
    await acceptReview(db, sid, "tp", true);
    expect((await db.query.sample.findFirst({ where: eq(sample.id, sid) }))?.status).toBe("cho_duyet");
  });

  it("đủ xác minh → GĐ duyệt: số KQ, PDF có mã băm, bản thay thế -R1", async () => {
    const { issueReport, reopenForReplacement, acceptReview } = await import("../src/lib/report-core");
    const { renderReportPdf } = await import("../src/lib/pdf/report-pdf");
    const { verificationItem, report } = await import("../src/db/schema");
    const stored: Buffer[] = [];
    const deps = {
      render: renderReportPdf,
      store: async (_: string[], __: string, b: Buffer) => {
        stored.push(b);
        // Đặt PDF_OUT=<thư mục> để xem phiếu mẫu bằng mắt
        if (process.env.PDF_OUT) (await import("node:fs")).writeFileSync(`${process.env.PDF_OUT}/phieu-${stored.length}.pdf`, b);
        return { path: "/tmp/x.pdf", sha256: "h" + stored.length };
      },
      baseUrl: "https://lims.example",
    };
    await expect(issueReport(db, sid, { id: "gd", name: "GĐ", title: "GIÁM ĐỐC" }, deps)).rejects.toThrow(/chưa xác minh/);
    await db.update(verificationItem).set({ level: "g", verifiedOn: "2026-11-26" }).where(inArray(verificationItem.code, ["V02", "V03", "V05"]));
    // Người thử không duyệt được (cách A); cách B: người kiểm cũng không duyệt được
    await expect(issueReport(db, sid, { id: "tnv", name: "TNV", title: "GIÁM ĐỐC" }, deps)).rejects.toThrow(/bốn mắt/);
    const { appMeta } = await import("../src/db/schema");
    await db.insert(appMeta).values({ key: "cach_kiem", value: "B" });
    await expect(issueReport(db, sid, { id: "tp", name: "TP", title: "GIÁM ĐỐC" }, deps)).rejects.toThrow(/bốn mắt/);
    await db.update(appMeta).set({ value: "A" }).where(eq(appMeta.key, "cach_kiem"));
    const r1 = await issueReport(db, sid, { id: "gd", name: "GĐ", title: "GIÁM ĐỐC" }, deps);
    expect(r1.no).toMatch(/^KQ26-\d{6}$/);
    expect(stored[0].subarray(0, 5).toString()).toBe("%PDF-");
    expect(stored[0].length).toBeGreaterThan(5000);
    const s = await db.query.sample.findFirst({ where: eq(sample.id, sid) });
    expect(s?.status).toBe("da_phat_hanh");
    expect(s?.retainUntil).toBe(addDays(todayVN(), 30));
    // Bản thay thế (sửa thông tin, không thử lại)
    await reopenForReplacement(db, sid, "Sửa tên mẫu theo yêu cầu khách", []);
    await acceptReview(db, sid, "tp", true);
    const r2 = await issueReport(db, sid, { id: "gd", name: "GĐ", title: "GIÁM ĐỐC" }, deps);
    expect(r2.no).toBe(`${r1.no}-R1`);
    const old = await db.query.report.findFirst({ where: eq(report.no, r1.no) });
    expect(old?.status).toBe("bi_thay_the");
  });

  it("A6: phiếu có số hợp đồng, người lấy mẫu, lưu mẫu, quy tắc quyết định khi in kết luận; A7 biên bản thử nghiệm", async () => {
    const { buildSnapshot } = await import("../src/lib/report-core");
    const { buildRecord, renderRecordPdf } = await import("../src/lib/pdf/record-pdf");
    const s = await db.query.sample.findFirst({ where: eq(sample.id, sid) });
    await db.update(request).set({ contractNo: "HĐ 12/2026", sampledBy: null, retainSample: false, printConclusion: true }).where(eq(request.id, s!.requestId));
    const snap = await buildSnapshot(db, sid, { no: "KQ-THU", revision: 0, replaces: null, approverName: "GĐ", approverTitle: "GIÁM ĐỐC", verifyUrl: "https://x", issuedOn: todayVN(), approverId: "gd" });
    expect(snap.request.contractNo).toBe("HĐ 12/2026");
    expect(snap.request.retainSample).toBe(false);
    expect(snap.conclusion).toBeTruthy();
    expect(snap.decisionRule).toMatch(/Quy tắc quyết định/);
    expect(snap.signers.signatureFiles).toBeNull(); // chưa bật in chữ ký
    const rec = await buildRecord(db, sid);
    expect(rec!.blocks[0].rows).toHaveLength(5);
    expect(rec!.blocks[0].rows[0].values[4]).toBe("78,96"); // lực phá hủy viên 1 – số gốc
    const pdf = await renderRecordPdf(rec!);
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    if (process.env.PDF_OUT) {
      const fs = await import("node:fs");
      const { renderReportPdf } = await import("../src/lib/pdf/report-pdf");
      fs.writeFileSync(`${process.env.PDF_OUT}/bien-ban.pdf`, pdf);
      fs.writeFileSync(`${process.env.PDF_OUT}/phieu-moi.pdf`, await renderReportPdf(snap));
    }
  });
});
