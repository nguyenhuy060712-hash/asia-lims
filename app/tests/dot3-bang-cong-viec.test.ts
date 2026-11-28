/** Đợt 3 – 3.1 Bảng công việc (M6): D02/S25 kéo không hợp lệ bật về có lý do; cột theo việc; đếm một truy vấn; 50 thẻ/cột; lọc */
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { assignment } from "../src/db/schema";
import { getAccess } from "../src/lib/rbac-core";
import { todayVN } from "../src/lib/catalog-core";
import { columnOf, loadBoard, moveCheck } from "../src/lib/board-core";
import { pauseAssignments } from "../src/lib/workflow-core";
import { enter, newSample, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
const today = todayVN();
beforeAll(async () => {
  ({ db, customerId: cust } = await setupLab());
}, 120_000);
const ctx = async (id: string) => ({ userId: id, perms: (await getAccess(db, id)).permissions });
const asg = (id: string) => db.query.assignment.findFirst({ where: eq(assignment.id, id) }).then((x) => x!);

describe("3.1 Bảng công việc – quy tắc kéo thả", () => {
  it("S25/D02 – kéo nhảy bước, kéo lùi, kéo vào thuê ngoài: bị chặn và nói rõ lý do", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    const a = await asg(x.id("CT-07-02"));
    expect(columnOf(a)).toBe("den_han");
    const c = await ctx("tnv");
    const skip = moveCheck(a, "da_soat_xet", c);
    expect(skip.ok).toBe(false);
    expect(!skip.ok && skip.reason).toMatch(/Chưa có kết quả/);
    const backw = moveCheck(a, "cho_chuan_bi", c);
    expect(!backw.ok && backw.reason).toMatch(/kéo lùi/);
    const out = moveCheck(a, "thue_ngoai", c);
    expect(!out.ok && out.reason).toMatch(/phiếu yêu cầu/);
    // Kéo sang Có kết quả = mở màn hình nhập (cần nhập thêm)
    expect(moveCheck(a, "da_nhap", c)).toEqual({ ok: true, op: "open_entry" });
    // Tạm dừng = mở hộp thoại M9
    expect(moveCheck(a, "tam_dung", await ctx("tp"))).toEqual({ ok: true, op: "pause" });
  });

  it("Kiểm bằng kéo thả: người tự thử bị chặn (bốn mắt), người khác được; không có quyền kiểm thì bị chặn", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    await enter(db, x.id("CT-07-02"), "tnv");
    const a = await asg(x.id("CT-07-02"));
    expect(columnOf(a)).toBe("da_nhap");
    const self = moveCheck(a, "da_soat_xet", await ctx("tnv"));
    expect(self.ok).toBe(false);
    const tp = await ctx("tp");
    expect(moveCheck(a, "da_soat_xet", tp)).toEqual({ ok: true, op: "check" });
    const notPaused = moveCheck(a, "tam_dung", tp);
    expect(!notPaused.ok && notPaused.reason).toMatch(/đã có kết quả/);
  });

  it("Chuẩn bị: chưa đủ giờ thì không kéo sang Tới hạn (cần lý do); đủ giờ thì được; việc tạm dừng chỉ kéo về đúng cột cũ", async () => {
    const st = [{ name: "Ngâm", hours: 24, startedAt: new Date(Date.now() - 2 * 3600_000).toISOString(), doneAt: null }, { name: "Thử" }];
    const a = { status: "dang_chuan_bi", stages: st, pause: null, outsourced: false };
    const c = await ctx("tnv");
    const early = moveCheck(a, "den_han", c);
    expect(!early.ok && early.reason).toMatch(/còn khoảng 22 giờ/);
    expect(moveCheck(a, "den_han", { ...c, now: new Date(Date.now() + 23 * 3600_000) })).toEqual({ ok: true, op: "finish_stage" });
    const p = { ...a, pause: { code: "vat_tu", label: "Thiếu hóa chất, vật tư", watcherId: "tp", since: new Date().toISOString(), byId: "tp" } };
    expect(columnOf(p)).toBe("tam_dung");
    const wrong = moveCheck(p, "den_han", await ctx("tp"));
    expect(!wrong.ok && wrong.reason).toMatch(/Đang chuẩn bị/);
    expect(moveCheck(p, "dang_chuan_bi", await ctx("tp"))).toEqual({ ok: true, op: "resume" });
  });
});

describe("3.1 Bảng công việc – tải bảng", () => {
  it("Cột theo việc, đếm đúng, giới hạn thẻ mỗi cột, lọc Gấp và Của tôi, cột Tạm dừng", async () => {
    const xs: Awaited<ReturnType<typeof newSample>>[] = [];
    for (let i = 0; i < 4; i++) xs.push(await newSample(db, cust, ["CT-07-02"]));
    await pauseAssignments(db, [xs[0].id("CT-07-02")], { code: "vat_tu", watcherId: "tp" }, "tp");
    await db.update(assignment).set({ technicianId: "tnv2" }).where(eq(assignment.id, xs[1].id("CT-07-02")));
    const b = await loadBoard(db, { id: "tnv" }, today, {}, { limit: 2 });
    const col = (k: string) => b.cols.find((c) => c.key === k)!;
    expect(col("den_han").cards).toHaveLength(2);
    expect(col("den_han").total).toBeGreaterThan(2);
    expect(col("tam_dung").cards.map((c) => c.id)).toContain(xs[0].id("CT-07-02"));
    // Thẻ hết giới hạn → "xem thêm" mở rộng đúng cột
    const more = await loadBoard(db, { id: "tnv" }, today, {}, { limit: 2, more: "den_han" });
    expect(more.cols.find((c) => c.key === "den_han")!.cards.length).toBe(col("den_han").total);
    // Của tôi: không thấy việc giao cho người khác
    const mine = await loadBoard(db, { id: "tnv" }, today, { mine: true });
    expect(mine.cols.flatMap((c) => c.cards).some((c) => c.id === xs[1].id("CT-07-02"))).toBe(false);
    // Gấp: chưa phiếu nào gấp → bảng rỗng
    const urgent = await loadBoard(db, { id: "tnv" }, today, { urgent: true });
    expect(urgent.cols.reduce((t, c) => t + c.total, 0)).toBe(0);
  });
});
