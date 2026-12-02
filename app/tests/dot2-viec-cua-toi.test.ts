/** Đợt 2 – 2.5 Việc của tôi (M1): gom theo phép thử, không giao việc + chỉ việc đã tới ngày thử (Tài liệu 12), O09 (không tự báo cho mình), Chờ tôi, Sắp tới, chỉ số */
import { beforeAll, describe, expect, it } from "vitest";
import { eq, inArray } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { assignment, request } from "../src/db/schema";
import { getAccess } from "../src/lib/rbac-core";
import { addDays, todayVN } from "../src/lib/catalog-core";
import { checkAssignments } from "../src/lib/report-core";
import { pauseAssignments } from "../src/lib/workflow-core";
import { myWork } from "../src/lib/mywork-core";
import { enter, newSample, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
const today = todayVN();
beforeAll(async () => {
  ({ db, customerId: cust } = await setupLab());
}, 120_000);

const me = async (id: string) => ({ id, perms: (await getAccess(db, id)).permissions });
const ids = (l: { a: { id: string } }[]) => l.map((x) => x.a.id);

describe("2.5 Việc của tôi", () => {
  it("Làm ngay gom theo phép thử: 3 mẫu của 3 phiếu cùng phép nén = một dòng; không giao việc – mọi người có quyền thử cùng thấy (Tài liệu 12)", async () => {
    const xs = [await newSample(db, cust, ["CT-07-02"]), await newSample(db, cust, ["CT-07-02"]), await newSample(db, cust, ["CT-07-02"])];
    // Dữ liệu cũ còn người được giao: vẫn hiện cho người khác (ai rảnh thì làm)
    await db.update(assignment).set({ technicianId: "tnv" }).where(eq(assignment.id, xs[2].id("CT-07-02")));
    const w = await myWork(db, await me("tnv2"), today);
    const g = w.testGroups.find((t) => t.key === "BM-GACH-NEN")!;
    expect(ids(g.items)).toEqual(expect.arrayContaining(xs.map((x) => x.id("CT-07-02"))));
    const wp = await myWork(db, await me("tnv2"), today, { key: "BM-GACH-NEN" });
    const gp = wp.testGroups[0];
    expect(wp.testGroups).toHaveLength(1);
    expect(gp.requests).toBeGreaterThanOrEqual(3);
    expect(gp.samples).toBe(gp.items.length);
  });

  it("Làm ngay chỉ gồm việc đã tới ngày thử: mẫu dưỡng hộ chưa đủ ngày nằm ở Sắp tới hoặc “ngày thử tiếp theo” – phần mềm không đếm giờ", async () => {
    const a = await newSample(db, cust, ["CT-07-01"]), b = await newSample(db, cust, ["CT-07-01"]);
    await db.update(request).set({ receivedOn: today }).where(inArray(request.id, [a.rid, b.rid]));
    await db.update(assignment).set({ stages: [{ name: "Dưỡng hộ", days: 1 }, { name: "Thử" }] }).where(eq(assignment.id, a.id("CT-07-01")));
    await db.update(assignment).set({ stages: [{ name: "Dưỡng hộ", days: 40 }, { name: "Thử" }] }).where(eq(assignment.id, b.id("CT-07-01")));
    const w = await myWork(db, await me("tnv2"), today);
    const now = w.testGroups.flatMap((g) => g.items).map((i) => i.a.id);
    expect(now).not.toContain(a.id("CT-07-01"));
    expect(now).not.toContain(b.id("CT-07-01"));
    expect(w.upcoming.some((i) => i.a.id === a.id("CT-07-01"))).toBe(true);
    expect(w.upcoming.some((i) => i.a.id === b.id("CT-07-01"))).toBe(false);
  });

  it("O09 – không tự báo cho mình: việc mình vừa thử không vào “Chờ tôi kiểm”; người khác thấy; mẫu đã kiểm vào “Chờ duyệt”", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    const id = x.id("CT-07-01");
    await enter(db, id, "tp");
    const own = await myWork(db, await me("tp"), today);
    expect(own.toCheck.some((i) => i.a.id === id)).toBe(false);
    expect(own.selfCheck.some((i) => i.a.id === id)).toBe(false); // TP chưa có quyền Làm trọn
    const other = await myWork(db, await me("solo"), today);
    expect(other.toCheck.some((i) => i.a.id === id)).toBe(true);
    await checkAssignments(db, [id], "solo");
    const g = await myWork(db, await me("gd"), today);
    expect(g.toApprove.some((s) => s.sampleId === x.sid)).toBe(true);
    // Một người kiêm tiếp nhận + thử + thu tiền: các khối hiện theo tổng quyền; không có khối duyệt nếu không có quyền duyệt
    const t = await myWork(db, await me("tnv"), today);
    expect(t.toApprove).toHaveLength(0);
    expect(t.kpi).toBeNull();
    expect(g.kpi).not.toBeNull();
  });

  it("Đợt 4 – theo vai: Tiếp nhận không thấy Làm ngay / Sắp tới (việc thử nghiệm); thử nghiệm viên thấy", async () => {
    const tn = await myWork(db, await me("tn"), today);
    expect(tn.testerView).toBe(false);
    expect(tn.testGroups).toEqual([]);
    expect(tn.upcoming).toEqual([]);
    expect((await myWork(db, await me("tnv"), today)).testerView).toBe(true);
  });

  it("Chờ tôi: việc tạm dừng tôi theo dõi (đỏ khi quá hẹn)", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-02"]);
    await pauseAssignments(db, [x.id("CT-07-01")], { code: "cho_khach", watcherId: "tn", reviewOn: addDays(today, -1) }, "tn");
    const w = await myWork(db, await me("tn"), today);
    const p = w.paused.find((i) => i.a.id === x.id("CT-07-01"));
    expect(p?.tone).toBe("do");
  });
});
