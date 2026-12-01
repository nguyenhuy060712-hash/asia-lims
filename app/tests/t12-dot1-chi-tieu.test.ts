/** Tài liệu 12 – Đợt 1 (tầng chỉ tiêu): chuyển dữ liệu chuẩn bị cũ → Chờ thử (kiểm đếm), ghi chú chuẩn bị, đường dẫn cũ, nhãn bước */
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { appMeta, assignment } from "../src/db/schema";
import { ASG_STATUS, LabError, savePrepNotes } from "../src/lib/lab-core";
import { PREP_KEY, convertPrepToWaiting } from "../src/lib/migrate-tasks";
import { TASK_STEPS, taskStepIndex, taskView } from "../src/lib/workbench-core";
import nextConfig from "../next.config";
import { asgOf, enter, newSample, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
beforeAll(async () => { ({ db, customerId: cust } = await setupLab()); }, 120_000);

describe("Chỉ tiêu 4 bước: Chờ thử → Có kết quả → Đã kiểm → Đã phát hành", () => {
  it("chờ/đang chuẩn bị cũ hiển thị là Chờ thử, cùng bước 1", () => {
    expect(TASK_STEPS).toEqual(["Chờ thử", "Có kết quả", "Đã kiểm", "Đã phát hành"]);
    for (const st of ["cho_chuan_bi", "dang_chuan_bi", "den_han"]) {
      expect(taskStepIndex(st)).toBe(0);
      expect(taskView({ status: st, attempt: 1, dueOn: null, expectedOn: null, priority: "thuong" }).text).toBe("Chờ thử");
      expect(ASG_STATUS[st]).toBe("① Chờ thử");
    }
    expect([taskStepIndex("da_nhap"), taskStepIndex("da_soat_xet"), taskStepIndex("da_phat_hanh")]).toEqual([1, 2, 3]);
  });

  it("chuyển một lần: chờ/đang chuẩn bị → Chờ thử, kiểm đếm khớp, giữ giờ đã ghi; chạy lại thì bỏ qua", async () => {
    const x = await newSample(db, cust, ["CT-07-02", "CT-07-04"]);
    await db.update(assignment).set({ status: "cho_chuan_bi" }).where(eq(assignment.id, x.id("CT-07-02")));
    await db.update(assignment).set({ status: "dang_chuan_bi", stages: [{ name: "Sấy", hours: 24, startedAt: "2026-11-30T01:00:00Z", doneAt: null }, { name: "Thử" }] }).where(eq(assignment.id, x.id("CT-07-04")));
    await db.delete(appMeta).where(eq(appMeta.key, PREP_KEY));
    const r = await convertPrepToWaiting(db);
    expect(r.skipped).toBe(false);
    if (!r.skipped) expect(r.moved).toBeGreaterThanOrEqual(2);
    expect((await asgOf(db, x.id("CT-07-02")))?.status).toBe("den_han");
    const b = await asgOf(db, x.id("CT-07-04"));
    expect(b?.status).toBe("den_han");
    expect((b?.stages as { startedAt?: string }[])[0].startedAt).toBe("2026-11-30T01:00:00Z");
    expect((await convertPrepToWaiting(db)).skipped).toBe(true);
  });

  it("ghi chú chuẩn bị: lưu được khi chờ thử / có kết quả, bị khóa khi đã kiểm", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    const id = x.id("CT-07-01");
    await db.update(assignment).set({ stages: [{ name: "Ngâm nước", hours: 24 }, { name: "Thử" }] }).where(eq(assignment.id, id));
    expect((await savePrepNotes(db, id, ["  ngâm 26 giờ  "])).after).toEqual(["ngâm 26 giờ"]);
    await enter(db, id, "tnv");
    await savePrepNotes(db, id, ["ngâm 25 giờ"]);
    await db.update(assignment).set({ status: "da_soat_xet" }).where(eq(assignment.id, id));
    await expect(savePrepNotes(db, id, ["sửa sau kiểm"])).rejects.toBeInstanceOf(LabError);
  });

  it("đường dẫn cũ (Bảng công việc, Giao việc, Mẻ thử, Kết quả) chuyển sang danh sách mới", async () => {
    const r = await nextConfig.redirects!();
    const to = (src: string) => r.find((x) => x.source === src)?.destination;
    expect([to("/bang-cong-viec"), to("/mau"), to("/phien-thu"), to("/ket-qua")]).toEqual(["/cho-thu", "/cho-thu", "/cho-thu", "/chi-tieu"]);
  });
});
