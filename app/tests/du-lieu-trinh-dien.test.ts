import { describe, expect, it } from "vitest";
import { report, role, sample, user, userRole, verificationItem } from "../src/db/schema";
import { todayVN } from "../src/lib/catalog-core";
import { buildSnapshot } from "../src/lib/report-core";
import { bootstrapData } from "../src/lib/bootstrap";
import { seedDemoCases, type DemoPeople } from "../scripts/demo-cases";
import { freshDb } from "./test-db";

/** npm run seed:mau – mọi tình huống chạy trót lọt qua hàm nghiệp vụ thật, không lách sổ xác minh, chạy lại không nhân đôi */
const PEOPLE: [keyof DemoPeople, string][] = [["tn", "tiep_nhan"], ["tnv", "thu_nghiem_vien"], ["tp", "truong_phong"], ["gd", "giam_doc"], ["qlkt", "ql_ky_thuat"], ["kt", "ke_toan"]];

describe("Bộ dữ liệu trình diễn", () => {
  it("đủ các tình huống; không đổi sổ xác minh; chạy lại không thêm gì", async () => {
    const db = await freshDb();
    await bootstrapData(db);
    const now = new Date();
    await db.insert(user).values(PEOPLE.map(([id]) => ({ id, name: id.toUpperCase(), email: `${id}@x.vn`, emailVerified: true, createdAt: now, updatedAt: now })));
    const roles = await db.select().from(role);
    for (const [id, code] of PEOPLE) await db.insert(userRole).values({ userId: id, roleId: roles.find((r) => r.code === code)!.id });
    const people = Object.fromEntries(PEOPLE.map(([id]) => [id, { id, name: id.toUpperCase() }])) as DemoPeople;
    const before = await db.select().from(verificationItem).orderBy(verificationItem.code);
    const deps = { render: async () => Buffer.from("%PDF-1.4"), store: async () => ({ path: "/tmp/x.pdf", sha256: "h" }), baseUrl: "https://x" };
    const out = await seedDemoCases(db, people, deps);
    expect(out.skipped).toBe(false);
    if (!out.skipped) expect(Object.keys(out.cases).length).toBeGreaterThanOrEqual(22);
    expect(await db.select().from(verificationItem).orderBy(verificationItem.code)).toEqual(before);
    const reps = await db.select().from(report);
    expect(reps.map((r) => r.kind)).toEqual(expect.arrayContaining(["du", "tung_phan", "bo_sung"]));
    expect(reps.some((r) => r.revision === 1) && reps.some((r) => r.status !== "hieu_luc")).toBe(true);
    // Ngày thử trên phiếu = ngày thử thật (hôm nay), không lấy ngày nhận mẫu thay vào
    for (const r of reps) expect((r.snapshot as { testedTo: string }).testedTo, r.no).toBe(todayVN());
    expect(reps.every((r) => (r.snapshot as { equipment: string[] }).equipment.length > 0)).toBe(true);
    // Phiếu chỉ có việc không qua mẻ thử (thuê ngoài): ngày ghi kết quả, không phải ngày nhận mẫu
    const tp = (await db.query.sample.findMany({ with: { assignments: true, request: true } })).find((s) => s.assignments.some((a) => a.outsourced && a.status === "da_nhap"))!;
    const snap = await buildSnapshot(db, tp.id, { no: "X", revision: 0, replaces: null, issuedOn: todayVN(), verifyUrl: "x", approverId: "gd", approverName: "GD", approverTitle: "GIÁM ĐỐC", kind: "du", assignmentIds: tp.assignments.filter((a) => a.outsourced && a.status === "da_nhap").map((a) => a.id) } as never);
    expect(snap.request.no && snap.testedFrom).toBe(todayVN());
    expect(tp.request.receivedOn).not.toBe(todayVN());
    // Bốn mắt: không phiếu nào do người thử duyệt
    expect(reps.every((r) => r.approvedBy === "gd")).toBe(true);
    const st = new Set((await db.select({ s: sample.status }).from(sample)).map((x) => x.s));
    for (const s of ["nhap", "huy", "cho_duyet", "phat_hanh_mot_phan", "da_phat_hanh", "da_tra"]) expect([...st], s).toContain(s);
    const n = (await db.select().from(sample)).length;
    expect((await seedDemoCases(db, people, deps)).skipped).toBe(true);
    expect((await db.select().from(sample)).length).toBe(n);
  }, 240_000);
});
