/** Đợt 2 – 2.5 Việc của tôi (M1): gom theo phép thử, S24 (người được giao vắng), O09 (không tự báo cho mình), Chờ tôi, Sắp tới, chỉ số */
import { beforeAll, describe, expect, it } from "vitest";
import { eq, inArray } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { assignment, session } from "../src/db/schema";
import { getAccess } from "../src/lib/rbac-core";
import { addWorkingDays, holidaysOf } from "../src/lib/lab-core";
import { addDays, todayVN } from "../src/lib/catalog-core";
import { checkAssignments } from "../src/lib/report-core";
import { pauseAssignments } from "../src/lib/workflow-core";
import { absentUsers, myWork } from "../src/lib/mywork-core";
import { enter, newSample, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
const today = todayVN();
beforeAll(async () => {
  ({ db, customerId: cust } = await setupLab());
}, 120_000);

const me = async (id: string) => ({ id, perms: (await getAccess(db, id)).permissions });
const login = (userId: string, at: Date) => db.insert(session).values({ id: crypto.randomUUID(), token: crypto.randomUUID(), userId, expiresAt: addDaysDate(at, 7), createdAt: at, updatedAt: at });
const addDaysDate = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);
const ids = (l: { a: { id: string } }[]) => l.map((x) => x.a.id);

describe("2.5 Việc của tôi", () => {
  it("Làm ngay gom theo phép thử: 3 mẫu của 3 phiếu cùng phép nén = một dòng “3 mẫu · 3 phiếu”; việc giao cho người khác không hiện ở Của tôi", async () => {
    const xs = [await newSample(db, cust, ["CT-07-02"]), await newSample(db, cust, ["CT-07-02"]), await newSample(db, cust, ["CT-07-02"])];
    await db.update(assignment).set({ technicianId: "tnv" }).where(eq(assignment.id, xs[2].id("CT-07-02")));
    await login("tnv", new Date());
    const w = await myWork(db, await me("tnv2"), today);
    const g = w.testGroups.find((t) => t.key === "BM-GACH-NEN")!;
    expect(ids(g.items)).toEqual(expect.arrayContaining([xs[0].id("CT-07-02"), xs[1].id("CT-07-02")]));
    expect(ids(g.items)).not.toContain(xs[2].id("CT-07-02"));
    const wt = await myWork(db, await me("tnv"), today);
    expect(ids(wt.testGroups.find((t) => t.key === "BM-GACH-NEN")!.items)).toContain(xs[2].id("CT-07-02"));
    // Cả phòng: thấy hết; lọc theo phép thử
    const wp = await myWork(db, await me("tnv2"), today, { scope: "phong", key: "BM-GACH-NEN" });
    const gp = wp.testGroups[0];
    expect(wp.testGroups).toHaveLength(1);
    expect(gp.requests).toBeGreaterThanOrEqual(3);
    expect(gp.samples).toBe(gp.items.length);
  });

  it("S24 – người được giao nghỉ (không đăng nhập ≥ 1 ngày làm việc): việc tới hạn hiện lại cho người khác, có nhãn vắng", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    const id = x.id("CT-07-01");
    await db.update(assignment).set({ technicianId: "tp", expectedOn: addDays(today, -1) }).where(eq(assignment.id, id));
    await login("tp", new Date(Date.now() - 6 * 86_400_000));
    expect((await absentUsers(db, today)).has("tp")).toBe(true);
    const w = await myWork(db, await me("tnv2"), today);
    const it0 = w.testGroups.flatMap((g) => g.items).find((i) => i.a.id === id);
    expect(it0?.absent).toBe(true);
    expect(w.absentNames.get("tp")).toBe("TP");
    // Người được giao vào làm lại → việc chỉ còn của người đó
    await login("tp", new Date());
    expect((await absentUsers(db, today)).has("tp")).toBe(false);
    const w2 = await myWork(db, await me("tnv2"), today);
    expect(w2.testGroups.flatMap((g) => g.items).some((i) => i.a.id === id)).toBe(false);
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

  it("Chờ tôi: việc tạm dừng tôi theo dõi (đỏ khi quá hẹn); Sắp tới: việc tới hạn ngày làm việc kế tiếp", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-02"]);
    await pauseAssignments(db, [x.id("CT-07-01")], { code: "cho_khach", watcherId: "tn", reviewOn: addDays(today, -1) }, "tn");
    const w = await myWork(db, await me("tn"), today);
    const p = w.paused.find((i) => i.a.id === x.id("CT-07-01"));
    expect(p?.tone).toBe("do");
    const tomorrow = addWorkingDays(today, 1, await holidaysOf(db));
    await db.update(assignment).set({ expectedOn: tomorrow, status: "cho_chuan_bi" }).where(inArray(assignment.id, [x.id("CT-07-02")]));
    const t = await myWork(db, await me("tnv2"), today);
    expect(t.upcoming.some((i) => i.a.id === x.id("CT-07-02"))).toBe(true);
  });
});
