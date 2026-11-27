/** Đợt 1 – 1.2 chuyển đổi (D08), 1.5 tạm dừng (P, X03, S07–S08), 1.6 thử lại (E04, E13, E17), 1.7 thầu phụ (T5), 1.8 hạn/ưu tiên (N10, N11), 1.9 cảnh báo sớm (N07–N09) */
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { appMeta, assignment, calibration, equipment, materialGroup, report, request, sample, staffCertificate, testSession } from "../src/db/schema";
import { addWorkingDays, dueOf, earlyWarnings, lateState, markNotTestable, saveAssignmentData, setAssignmentDue, setRequestPriority, startStage, workOrder, type PauseInfo } from "../src/lib/lab-core";
import { checkAssignments } from "../src/lib/report-core";
import { longPaused, pauseAssignments, pauseByEquipment, pauseRequest, pauseSample, pausedForEquipment, resumeAssignments, resumeByEquipment } from "../src/lib/workflow-core";
import { receiveFromSubcontractor, sendToSubcontractor } from "../src/lib/b13-core";
import { CONVERT_KEY, convertToTaskModel, reconcile } from "../src/lib/migrate-tasks";
import { addDays } from "../src/lib/catalog-core";
import { asgOf, enter, newSample, sampleOf, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
let subId = "";
beforeAll(async () => {
  ({ db, customerId: cust, subId } = await setupLab());
}, 120_000);

const day = (iso: string) => new Date(iso + "T03:00:00Z"); // 10 giờ sáng giờ Việt Nam

describe("1.5 Tạm dừng – chờ …", () => {
  it("bắt buộc lý do và người theo dõi; đang dừng thì không nhập được; mẫu “Tạm dừng”", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    const id = x.id("CT-07-02");
    await expect(pauseAssignments(db, [id], { code: "cho_khach", watcherId: null }, "tn")).rejects.toThrow(/người theo dõi/);
    await expect(pauseAssignments(db, [id], { code: "khac", watcherId: "tn", note: "" }, "tn")).rejects.toThrow(/lý do/);
    await pauseAssignments(db, [id], { code: "cho_khach", watcherId: "tn", note: "Mẫu khác mô tả" }, "tn");
    expect((await asgOf(db, id))?.status).toBe("den_han"); // bước chính không đổi
    expect(((await asgOf(db, id))?.pause as PauseInfo).label).toMatch(/Chờ khách xác nhận/);
    expect((await sampleOf(db, x.sid))?.status).toBe("tam_dung");
    await expect(saveAssignmentData(db, id, "tnv", {}, { final: true })).rejects.toThrow(/tạm dừng/);
  });

  it("S08: tiếp tục → việc về đúng bước; hạn cộng số ngày làm việc đã dừng", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    const id = x.id("CT-07-01");
    await setAssignmentDue(db, id, "2026-12-10", "Khách hẹn");
    const before = await asgOf(db, id);
    await pauseAssignments(db, [id], { code: "cho_mau", watcherId: "tn" }, "tn", day("2026-12-01")); // thứ Ba
    const r = await resumeAssignments(db, [id], "tn", { now: day("2026-12-08") }); // thứ Ba tuần sau = 5 ngày làm việc
    expect(r.resumed[0].days).toBe(5);
    const a = await asgOf(db, id);
    expect(a?.pause).toBeNull();
    expect(a?.status).toBe("den_han");
    expect(a?.pausedDays).toBe(5);
    expect(a?.dueOn).toBe(addWorkingDays("2026-12-10", 5));
    expect(a?.expectedOn).toBe(addWorkingDays(before!.expectedOn!, 5));
    expect((await db.query.request.findFirst({ where: eq(request.id, x.rid) }))?.dueOn).toBe(dueOf(a!));
  });

  it("dừng đang chuẩn bị: ghi “thời gian ngâm vẫn chạy”; tạm dừng cả mẫu / cả phiếu", async () => {
    const x = await newSample(db, cust, ["CT-07-02", "CT-07-05"]);
    await db.update(assignment).set({ status: "cho_chuan_bi" }).where(eq(assignment.id, x.id("CT-07-02")));
    await startStage(db, x.id("CT-07-02"));
    await pauseSample(db, x.sid, { code: "vat_tu", watcherId: "tp" }, "tp");
    expect(((await asgOf(db, x.id("CT-07-02")))?.pause as PauseInfo).running).toBe(true);
    expect((await asgOf(db, x.id("CT-07-05")))?.pause).not.toBeNull();
    const r = await resumeAssignments(db, [x.id("CT-07-02"), x.id("CT-07-05")], "tp");
    expect(r.warnings.join()).toMatch(/vẫn chạy/);
    const y = await newSample(db, cust, ["CT-07-01", "CT-07-05"]);
    const out = await pauseRequest(db, y.rid, { code: "khach_dung", watcherId: "tn" }, "tn");
    expect(out.paused).toHaveLength(2);
  });

  it("dừng quá 3 ngày làm việc → vào danh sách nhắc", async () => {
    const x = await newSample(db, cust, ["CT-07-05"]);
    await pauseAssignments(db, [x.id("CT-07-05")], { code: "vat_tu", watcherId: "tp" }, "tp", new Date(Date.now() - 10 * 86_400_000));
    expect((await longPaused(db)).some((l) => l.a.id === x.id("CT-07-05"))).toBe(true);
  });

  it("X03: máy hỏng → dừng hàng loạt việc chờ máy; dùng lại → tiếp tục hàng loạt", async () => {
    const [eqp] = await db.insert(equipment).values({ code: "MN-01", name: "Máy nén" }).returning();
    await db.insert(testSession).values({ code: "PT26-90001", formCode: "BM-GACH-NEN", technicianId: "tnv", equipment: [{ id: eqp.id, code: "MN-01", name: "Máy nén" }] });
    const a = await newSample(db, cust, ["CT-07-02"]);
    const b = await newSample(db, cust, ["CT-07-02"]);
    const r = await pauseByEquipment(db, eqp.id, "qlkt", "Hỏng xi lanh", "qlkt");
    expect(r.paused).toEqual(expect.arrayContaining([a.id("CT-07-02"), b.id("CT-07-02")]));
    expect((await pausedForEquipment(db, eqp.id)).length).toBe(r.paused.length);
    const back = await resumeByEquipment(db, eqp.id, "qlkt");
    expect(back.resumed.length).toBe(r.paused.length);
    expect((await asgOf(db, a.id("CT-07-02")))?.pause).toBeNull();
  });
});

describe("1.6 Thử lại", () => {
  it("E04 / S07: viên lệch → thử lại; thiếu dự phòng → lần mới tự tạm dừng chờ mẫu, người theo dõi là Tiếp nhận", async () => {
    const x = await newSample(db, cust, ["CT-07-02"], { qty: 6 });
    const r = await enter(db, x.id("CT-07-02"), "tnv", "outlier");
    expect(r.status).toBe("thu_lai");
    expect(r.spareShort).toBe(true);
    const next = (await db.select().from(assignment).where(eq(assignment.sampleId, x.sid))).find((a) => a.attempt === 2)!;
    expect((next.pause as PauseInfo).code).toBe("cho_mau");
    expect((next.pause as PauseInfo).watcherId).toBe("tn");
    expect((await sampleOf(db, x.sid))?.status).toBe("tam_dung");
  });

  it("E13: mẫu vỡ khi thử → “Không thử được” (lý do) → lần mới bằng dự phòng", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    await expect(markNotTestable(db, x.id("CT-07-02"), "vỡ", "tnv")).rejects.toThrow(/lý do/);
    const r = await markNotTestable(db, x.id("CT-07-02"), "Viên 3 vỡ khi đặt lên máy", "tnv");
    expect((await asgOf(db, x.id("CT-07-02")))?.unusedReason).toMatch(/Không thử được/);
    expect(r.created).toBe(true);
    expect((await asgOf(db, r.id))?.status).toBe("den_han");
  });

  it("E17: vượt giới hạn số lần thử → lần mới tạm dừng chờ Trưởng phòng đồng ý", async () => {
    await db.insert(appMeta).values({ key: "gioi_han_thu_lai", value: "1" });
    const x = await newSample(db, cust, ["CT-07-02"]);
    const r = await markNotTestable(db, x.id("CT-07-02"), "Viên 1 nứt sẵn từ trước", "tnv");
    expect((await asgOf(db, r.id))?.pause).toMatchObject({ code: "cho_dong_y_thu_lai" });
    await expect(resumeAssignments(db, [r.id], "tnv")).rejects.toThrow(/Trưởng phòng/);
    await resumeAssignments(db, [r.id], "tp", { canApproveRetest: true });
    await db.delete(appMeta).where(eq(appMeta.key, "gioi_han_thu_lai"));
  });
});

describe("1.7 Thầu phụ", () => {
  it("T5 / S12: người nhận kết quả thầu phụ không bị coi là người thử → vẫn kiểm được", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-05"], { outsourced: ["CT-07-05"] });
    await sendToSubcontractor(db, [x.id("CT-07-05")], subId, "2026-11-27", "tp");
    await receiveFromSubcontractor(db, x.id("CT-07-05"), { result: "Đạt", unit: "-", reportNo: "TP-123", receivedOn: "2026-12-01" }, "tp");
    expect((await asgOf(db, x.id("CT-07-05")))?.enteredBy).toBeNull();
    await checkAssignments(db, [x.id("CT-07-05")], "tp");
    expect((await asgOf(db, x.id("CT-07-05")))?.status).toBe("da_soat_xet");
  });
});

describe("1.8 Hạn, trễ, ưu tiên theo việc", () => {
  it("có ngày dự kiến xong theo từng việc lúc nhận", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-02"]);
    expect((await asgOf(db, x.id("CT-07-01")))?.expectedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect((await asgOf(db, x.id("CT-07-02")))?.expectedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("N11: hạn riêng từng việc (lý do); hạn phiếu = hạn lớn nhất; trễ tính theo việc", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-05"]);
    await expect(setAssignmentDue(db, x.id("CT-07-01"), "2026-12-01", "")).rejects.toThrow(/lý do/);
    await setAssignmentDue(db, x.id("CT-07-01"), "2026-12-01", "Khách cần sớm chỉ tiêu này");
    await setAssignmentDue(db, x.id("CT-07-05"), "2026-12-20", "Khách đồng ý trả sau");
    expect((await db.query.request.findFirst({ where: eq(request.id, x.rid) }))?.dueOn).toBe("2026-12-20");
    const a1 = (await asgOf(db, x.id("CT-07-01")))!;
    expect(lateState(a1, "2026-11-30")).toBe("xanh");
    expect(lateState(a1, "2026-12-01")).toBe("cam");
    expect(lateState(a1, "2026-12-02")).toBe("do");
    expect(lateState({ ...a1, pause: { code: "cho_mau" } }, "2026-12-02")).toBeNull(); // đang dừng không tính trễ
  });

  it("N10: khách yêu cầu gấp → nhãn Gấp cho việc; xếp quá hạn → gấp → hạn gần", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    await setRequestPriority(db, x.rid, "gap");
    expect((await asgOf(db, x.id("CT-07-01")))?.priority).toBe("gap");
    const base = { status: "den_han", attempt: 1, reviewNote: null, pause: null };
    const list = [
      { ...base, k: "thuong-gan", priority: "thuong", dueOn: "2026-12-02", expectedOn: null },
      { ...base, k: "gap", priority: "gap", dueOn: "2026-12-20", expectedOn: null },
      { ...base, k: "qua-han", priority: "thuong", dueOn: "2026-11-20", expectedOn: null },
      { ...base, k: "thu-lai", priority: "thuong", dueOn: "2026-12-25", expectedOn: null, attempt: 2 },
    ];
    expect(workOrder(list, "2026-11-30").map((x) => x.k)).toEqual(["qua-han", "gap", "thu-lai", "thuong-gan"]);
  });
});

describe("1.9 Cảnh báo sớm lúc nhận", () => {
  it("N07: chỉ tiêu có biểu mẫu chưa duyệt → cảnh báo ngay khi nhận", async () => {
    const x = await newSample(db, cust, ["CT-07-03"]);
    expect(x.confirm.warnings.some((w) => w.code === "N07")).toBe(true);
    const ok = await newSample(db, cust, ["CT-07-02"]);
    expect(ok.confirm.warnings.some((w) => w.code === "N07")).toBe(false);
  });

  it("N08: không ai có chứng chỉ còn hạn cho lĩnh vực → cảnh báo; có chứng chỉ → hết cảnh báo", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    expect(x.confirm.warnings.some((w) => w.code === "N08")).toBe(true);
    const g = await db.query.materialGroup.findFirst({ where: eq(materialGroup.no, 7) });
    await db.insert(staffCertificate).values({ userId: "tnv", field: g!.name, expiresOn: "2030-12-31" });
    expect((await earlyWarnings(db, x.rid, "2026-11-27")).some((w) => w.code === "N08")).toBe(false);
  });

  it("N09: thiết bị cần cho phép thử hết hạn hiệu chuẩn → cảnh báo, gợi ý hạn lùi", async () => {
    const [eqp] = await db.insert(equipment).values({ code: "MN-HH", name: "Máy nén cũ" }).returning();
    await db.insert(calibration).values({ equipmentId: eqp.id, kind: "hieu_chuan", performedOn: "2024-01-01", dueOn: "2025-01-01" });
    await db.insert(testSession).values({ code: "PT26-90002", formCode: "BM-GACH-UON", technicianId: "tnv", equipment: [{ id: eqp.id, code: "MN-HH", name: "Máy nén cũ" }] });
    const x = await newSample(db, cust, ["CT-07-03"]);
    expect(x.confirm.warnings.find((w) => w.code === "N09")?.text).toMatch(/hết hạn hiệu chuẩn/);
  });
});

describe("1.2 Chuyển đổi dữ liệu cũ (D08)", () => {
  it("việc đã soát xét của mẫu đã phát hành → ⑥; phiếu cũ → loại “đủ” có danh sách việc; kiểm đếm khớp; chạy lại không làm gì", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-05"]);
    await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
    await enter(db, x.id("CT-07-05"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01"), x.id("CT-07-05")], "tp");
    // Dữ liệu kiểu cũ: phiếu không có loại/danh sách việc, mẫu "đã phát hành", việc vẫn "đã soát xét"
    const [rp] = await db.insert(report).values({ no: "KQ26-900001", sampleId: x.sid, approvedBy: "gd", approverTitle: "GIÁM ĐỐC", snapshot: {}, pdfPath: "/x.pdf", sha256: "abc", verifyToken: "token-cu-0000000001" }).returning();
    await db.update(sample).set({ status: "da_phat_hanh" }).where(eq(sample.id, x.sid));
    const out = await convertToTaskModel(db, { force: true });
    expect(out.skipped).toBe(false);
    if (!out.skipped) expect(out.issued).toBe(2);
    expect((await asgOf(db, x.id("CT-07-01")))?.status).toBe("da_phat_hanh");
    expect((await asgOf(db, x.id("CT-07-01")))?.reportId).toBe(rp.id);
    const after = await db.query.report.findFirst({ where: eq(report.id, rp.id) });
    expect(after?.kind).toBe("du");
    expect(after?.rootId).toBe(rp.id);
    expect((after?.assignmentIds as string[]).sort()).toEqual([x.id("CT-07-01"), x.id("CT-07-05")].sort());
    expect(after?.sha256).toBe("abc");
    expect((await sampleOf(db, x.sid))?.status).toBe("da_phat_hanh");
    expect(await db.query.appMeta.findFirst({ where: eq(appMeta.key, CONVERT_KEY) })).toBeTruthy();
    expect((await convertToTaskModel(db)).skipped).toBe(true);
  });

  it("kiểm đếm lệch → báo lỗi (giao dịch hoàn tác, không chạy tiếp)", () => {
    const c = { byStatus: { da_soat_xet: 2, den_han: 1 }, assignments: 3, reports: 1, hashes: "a" };
    expect(reconcile(c, { byStatus: { da_phat_hanh: 2, den_han: 1 }, assignments: 3, reports: 1, hashes: "a" })).toEqual([]);
    expect(reconcile(c, { byStatus: { da_phat_hanh: 1, den_han: 1 }, assignments: 2, reports: 1, hashes: "b" }).length).toBeGreaterThan(1);
  });
});

void addDays;
