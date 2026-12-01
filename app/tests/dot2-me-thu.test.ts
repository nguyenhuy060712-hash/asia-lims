/** Đợt 2 – 2.4 Mẻ thử tự tạo: E01 (nhiều phiếu một mẻ), S04 (tự điền thiết bị, môi trường), E07/S15 (khóa mềm, tiếp quản), E09 (thiết bị hết hạn giữa mẻ) */
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { assignment, calibration, envLog, equipment, room, testSession } from "../src/db/schema";
import { LockedByOther, NeedSetup, batchDefaults, changeBatchEquipment, openBatch, removeFromBatch, saveInBatch } from "../src/lib/batch-core";
import { addDays, todayVN } from "../src/lib/catalog-core";
import { GOOD, asgOf, newSample, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
let eqGood = "", eqSoon = "", roomId = "";
const today = todayVN();
beforeAll(async () => {
  ({ db, customerId: cust } = await setupLab());
  const [r] = await db.insert(room).values({ code: "P1", name: "Phòng cơ lý" }).returning();
  roomId = r.id;
  const [e1] = await db.insert(equipment).values({ code: "MN-01", name: "Máy nén 2000 kN" }).returning();
  const [e2] = await db.insert(equipment).values({ code: "MN-02", name: "Máy nén 300 kN" }).returning();
  eqGood = e1.id; eqSoon = e2.id;
  await db.insert(calibration).values([
    { equipmentId: e1.id, kind: "hieu_chuan", performedOn: addDays(today, -100), dueOn: addDays(today, 200), result: "dat" },
    { equipmentId: e2.id, kind: "hieu_chuan", performedOn: addDays(today, -300), dueOn: addDays(today, 60), result: "dat" },
  ]);
  await db.insert(envLog).values({ roomId, temperature: 27.4, humidity: 66 });
}, 120_000);

const nen = async () => (await newSample(db, cust, ["CT-07-02"])).id("CT-07-02");
const user = (id: string) => ({ userId: id, userName: id.toUpperCase() });

describe("2.4 Mẻ thử tự tạo", () => {
  it("S04 – chưa có mẻ trong ngày thì phải chọn thiết bị một lần; mẻ sau tự điền thiết bị và môi trường", async () => {
    const a1 = await nen();
    await expect(openBatch(db, { ids: [a1], ...user("tnv") })).rejects.toBeInstanceOf(NeedSetup);
    const m1 = await openBatch(db, { ids: [a1], ...user("tnv"), equipmentIds: [eqGood], roomId });
    expect(m1.auto).toBe(false);
    const ss = await db.query.testSession.findFirst({ where: eq(testSession.id, m1.id) });
    expect(ss?.temperature).toBe(27.4); // lấy lần ghi môi trường hôm nay của phòng
    const def = await batchDefaults(db, "BM-GACH-NEN", today);
    expect(def?.equipmentIds).toEqual([eqGood]);
    // E01 – nhiều mẫu của nhiều phiếu, cùng phép thử: một mẻ, tự điền
    const [b1, b2, b3] = [await nen(), await nen(), await nen()];
    const m2 = await openBatch(db, { ids: [b1, b2, b3], ...user("tnv2") });
    expect(m2.auto).toBe(true);
    const s2 = await db.query.testSession.findFirst({ where: eq(testSession.id, m2.id) });
    expect((s2?.equipment as { code: string }[]).map((e) => e.code)).toEqual(["MN-01"]);
    expect(s2?.roomId).toBe(roomId);
    for (const id of [b1, b2, b3]) expect((await asgOf(db, id))?.sessionId).toBe(m2.id);
  });

  it("E01 – không trộn hai phép thử trong một mẻ; việc đã kiểm bị chặn; chờ chuẩn bị cũ nhập được", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-02"]);
    await expect(openBatch(db, { ids: [x.id("CT-07-01"), x.id("CT-07-02")], ...user("tnv"), equipmentIds: [eqGood], roomId })).rejects.toThrow(/cùng một phép thử/);
    // Việc đã kiểm không đưa vào mẻ được; chờ chuẩn bị cũ coi như Chờ thử (Tài liệu 12)
    await db.update(assignment).set({ status: "da_soat_xet" }).where(eq(assignment.id, x.id("CT-07-02")));
    await expect(openBatch(db, { ids: [x.id("CT-07-02")], ...user("tnv"), equipmentIds: [eqGood], roomId })).rejects.toThrow(/đã kiểm/);
    await db.update(assignment).set({ status: "cho_chuan_bi" }).where(eq(assignment.id, x.id("CT-07-02")));
    expect((await openBatch(db, { ids: [x.id("CT-07-02")], ...user("tnv"), equipmentIds: [eqGood], roomId })).id).toBeTruthy();
  });

  it("E07/S15 – người thứ hai mở cùng việc: bị khóa mềm (thấy ai đang nhập); Tiếp quản thì chuyển sang mẻ của mình, mẻ cũ tự đóng", async () => {
    const id = await nen();
    const m1 = await openBatch(db, { ids: [id], ...user("tnv") });
    // Mở lại chính việc của mình → dùng lại mẻ cũ, không tạo mẻ mới
    expect((await openBatch(db, { ids: [id], ...user("tnv") })).id).toBe(m1.id);
    const err = await openBatch(db, { ids: [id], ...user("tnv2") }).catch((e) => e);
    expect(err).toBeInstanceOf(LockedByOther);
    expect(err.message).toMatch(/đang được TNV nhập trong mẻ PT/);
    const m2 = await openBatch(db, { ids: [id], ...user("tnv2"), takeover: true });
    expect(m2.takenOver).toEqual([{ id, fromSession: m1.id, fromUserId: "tnv" }]);
    expect((await asgOf(db, id))?.sessionId).toBe(m2.id);
    expect((await asgOf(db, id))?.lockedBy).toBe("tnv2");
    expect((await db.query.testSession.findFirst({ where: eq(testSession.id, m1.id) }))?.status).toBe("xong");
    // Người cũ không lưu được vào mẻ cũ nữa (việc không còn thuộc mẻ đó)
    await expect(saveInBatch(db, { assignmentId: id, sessionId: m1.id, userId: "tnv", inputs: GOOD, final: true })).rejects.toThrow();
  });

  it("E09 – thiết bị hết hạn giữa mẻ: chặn Xong; đổi thiết bị còn hạn thì Xong được, mẻ tự đóng khi hết việc", async () => {
    const [a, b] = [await nen(), await nen()];
    const m = await openBatch(db, { ids: [a, b], ...user("tnv"), equipmentIds: [eqSoon], roomId });
    await db.update(calibration).set({ dueOn: addDays(today, -1) }).where(eq(calibration.equipmentId, eqSoon));
    await expect(saveInBatch(db, { assignmentId: a, sessionId: m.id, userId: "tnv", inputs: GOOD, final: true })).rejects.toThrow(/MN-02.*không còn hiệu lực.*Đổi thiết bị/);
    // Lưu nháp vẫn được (không mất số đã gõ)
    await saveInBatch(db, { assignmentId: a, sessionId: m.id, userId: "tnv", inputs: GOOD, final: false });
    await expect(changeBatchEquipment(db, m.id, [eqSoon])).rejects.toThrow(/không còn hiệu lực/);
    expect((await changeBatchEquipment(db, m.id, [eqGood])).after).toEqual(["MN-01"]);
    const r1 = await saveInBatch(db, { assignmentId: a, sessionId: m.id, userId: "tnv", inputs: GOOD, final: true });
    expect(r1.status).toBe("da_nhap");
    expect(r1.closed).toBe(false);
    // Bỏ việc còn lại ra khỏi mẻ → việc về ③, mẻ tự đóng
    expect(await removeFromBatch(db, m.id, b)).toBe(true);
    expect((await asgOf(db, b))?.sessionId).toBeNull();
    expect((await db.query.testSession.findFirst({ where: eq(testSession.id, m.id) }))?.status).toBe("xong");
    // Mẻ sau trong ngày: thiết bị tự điền là thiết bị còn hạn (mẻ gần nhất đã đổi sang MN-01)
    const def = await batchDefaults(db, "BM-GACH-NEN", today);
    expect(def?.problem).toBeNull();
  });
});
