/** Đợt 3 – 3.4 Thiết bị (M13): S14 máy nén hỏng → dừng hàng loạt đúng số việc → sửa xong → dùng lại, tiếp tục đúng số việc; X03 */
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { equipment, testSession } from "../src/db/schema";
import { equipmentBackInUse, pausedForEquipment, reportEquipmentDown } from "../src/lib/workflow-core";
import { asgOf, enter, newSample, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
beforeAll(async () => {
  ({ db, customerId: cust } = await setupLab());
}, 120_000);

describe("3.4 Thiết bị báo hỏng / dùng lại", () => {
  it("S14 – máy nén hỏng: dừng đúng các việc chờ máy (việc đã có kết quả không đụng), sửa xong tiếp tục đúng số việc", async () => {
    const [eqp] = await db.insert(equipment).values({ code: "MN-S14", name: "Máy nén 2000 kN" }).returning();
    await db.insert(testSession).values({ code: "PT26-91401", formCode: "BM-GACH-NEN", technicianId: "tnv", equipment: [{ id: eqp.id, code: eqp.code, name: eqp.name }] });
    const xs = [await newSample(db, cust, ["CT-07-02"]), await newSample(db, cust, ["CT-07-02"]), await newSample(db, cust, ["CT-07-02"])];
    await enter(db, xs[2].id("CT-07-02"), "tnv"); // đã có kết quả → không tạm dừng
    const down = await reportEquipmentDown(db, eqp.id, { kind: "hong", note: "Rò dầu xi lanh", watcherId: "qlkt" }, "qlkt");
    expect(down.paused).toEqual(expect.arrayContaining([xs[0].id("CT-07-02"), xs[1].id("CT-07-02")]));
    expect(down.paused).not.toContain(xs[2].id("CT-07-02"));
    expect((await db.query.equipment.findFirst({ where: eq(equipment.id, eqp.id) }))?.status).toBe("hong");
    const p = (await asgOf(db, xs[0].id("CT-07-02")))?.pause as { code: string; watcherId: string; equipmentId: string; note: string };
    expect(p.code).toBe("thiet_bi");
    expect(p.watcherId).toBe("qlkt");
    expect(p.equipmentId).toBe(eqp.id);
    expect(p.note).toMatch(/MN-S14 hỏng/);
    // Báo lần hai bị chặn; mẻ thử mới không dùng được máy hỏng
    await expect(reportEquipmentDown(db, eqp.id, { kind: "hong", watcherId: "qlkt" }, "qlkt")).rejects.toThrow(/ngừng dùng/);
    const n = (await pausedForEquipment(db, eqp.id)).length;
    expect(n).toBe(down.paused.length);
    // Sửa xong → dùng lại + tiếp tục đúng số việc
    const back = await equipmentBackInUse(db, eqp.id, true, "tp");
    expect(back.resumed).toHaveLength(n);
    expect((await asgOf(db, xs[1].id("CT-07-02")))?.pause).toBeNull();
    expect((await db.query.equipment.findFirst({ where: eq(equipment.id, eqp.id) }))?.status).toBe("dang_dung");
  });

  it("Ngừng dùng không có việc chờ: chỉ đổi trạng thái; dùng lại mà không tick tiếp tục thì việc vẫn dừng", async () => {
    const [eqp] = await db.insert(equipment).values({ code: "TS-02", name: "Tủ sấy" }).returning();
    const down = await reportEquipmentDown(db, eqp.id, { kind: "tam_ngung", watcherId: "qlkt" }, "qlkt");
    expect(down.paused).toHaveLength(0);
    const back = await equipmentBackInUse(db, eqp.id, false, "qlkt");
    expect(back.resumed).toHaveLength(0);
    await expect(equipmentBackInUse(db, eqp.id, false, "qlkt")).rejects.toThrow(/đang dùng/);
  });
});
