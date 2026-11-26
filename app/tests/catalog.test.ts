import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createDb, type Db } from "../src/db/create";
import { migrateDb } from "../src/db/migrate";
import { appMeta, marketPrice, materialGroup, role, rolePermission, testParameter, testPrice } from "../src/db/schema";
import { bootstrapData } from "../src/lib/bootstrap";
import { addMonths, calibrationState, nextPrice, priceOn, syncNewPermissions, todayVN, usable } from "../src/lib/catalog-core";
import { getAccess } from "../src/lib/rbac-core";

describe("Đơn giá theo ngày hiệu lực", () => {
  const prices = [
    { price: 100000, effectiveFrom: "2026-01-01" },
    { price: 120000, effectiveFrom: "2026-07-01" },
    { price: 150000, effectiveFrom: "2027-01-01" },
  ];
  it("lấy bản gần nhất không sau ngày xét", () => {
    expect(priceOn(prices, "2025-12-31")).toBeNull();
    expect(priceOn(prices, "2026-01-01")?.price).toBe(100000);
    expect(priceOn(prices, "2026-06-30")?.price).toBe(100000);
    expect(priceOn(prices, "2026-07-01")?.price).toBe(120000);
    expect(priceOn(prices, "2026-11-26")?.price).toBe(120000);
  });
  it("biết giá sắp áp dụng", () => {
    expect(nextPrice(prices, "2026-11-26")?.price).toBe(150000);
    expect(nextPrice(prices, "2027-02-01")).toBeNull();
  });
});

describe("Trạng thái hiệu chuẩn thiết bị", () => {
  const today = "2026-11-26";
  it("chưa có hồ sơ → không dùng được", () => {
    const s = calibrationState([], today);
    expect(s.state).toBe("chua_co");
    expect(usable(s.state)).toBe(false);
  });
  it("còn hạn / sắp hết hạn / quá hạn", () => {
    expect(calibrationState([{ kind: "hieu_chuan", performedOn: "2026-06-01", dueOn: "2027-06-01", result: "dat" }], today).state).toBe("con_han");
    const soon = calibrationState([{ kind: "hieu_chuan", performedOn: "2025-12-10", dueOn: "2026-12-10", result: "dat" }], today);
    expect(soon.state).toBe("sap_het_han");
    expect(soon.daysLeft).toBe(14);
    expect(usable(soon.state)).toBe(true);
    const over = calibrationState([{ kind: "kiem_dinh", performedOn: "2025-11-01", dueOn: "2026-11-01", result: "dat" }], today);
    expect(over.state).toBe("het_han");
    expect(usable(over.state)).toBe(false);
  });
  it("lần gần nhất không đạt → chặn dùng; kiểm tra giữa kỳ không gia hạn", () => {
    expect(calibrationState([
      { kind: "hieu_chuan", performedOn: "2026-01-01", dueOn: "2027-01-01", result: "dat" },
      { kind: "hieu_chuan", performedOn: "2026-10-01", dueOn: "2027-10-01", result: "khong_dat" },
    ], today).state).toBe("khong_dat");
    expect(calibrationState([
      { kind: "hieu_chuan", performedOn: "2025-10-01", dueOn: "2026-10-01", result: "dat" },
      { kind: "kiem_tra_giua_ky", performedOn: "2026-11-01", dueOn: null, result: "dat" },
    ], today).state).toBe("het_han");
  });
  it("cộng tháng tính hạn lần tới", () => {
    expect(addMonths("2026-11-26", 12)).toBe("2027-11-26");
  });
  it("ngày theo giờ Việt Nam", () => {
    expect(todayVN(new Date("2026-11-25T18:30:00Z"))).toBe("2026-11-26");
  });
});

describe("Nạp danh mục chỉ tiêu từ bảng đơn giá Excel", () => {
  let db: Db;
  beforeAll(async () => {
    db = createDb("pglite:memory");
    await migrateDb(db, "pglite:memory");
  }, 60_000);

  it("nạp đủ 17 nhóm, 204 chỉ tiêu (+21 bổ sung), giá và giá tham khảo", async () => {
    const r = await bootstrapData(db);
    expect(r.catalog.groups).toBe(17); // + 2 nhóm bổ sung đếm trong lần nạp phụ
    expect(r.catalog.params).toBe(225);
    expect((await db.select().from(materialGroup)).length).toBe(19);
    expect((await db.select().from(testParameter)).length).toBe(225);
    expect((await db.select().from(testPrice)).length).toBe(201); // 3 chỉ tiêu chưa có giá
    expect((await db.select().from(marketPrice)).length).toBeGreaterThan(100);
  });
  it("chỉ tiêu cụ thể đúng dữ liệu Excel", async () => {
    const p = await db.query.testParameter.findFirst({ where: eq(testParameter.code, "CT-01-02"), with: { prices: true, group: true } });
    expect(p?.name).toBe("Xác định khối lượng riêng của xi măng");
    expect(p?.normCode).toBe("DA.01006");
    expect(p?.group.name).toBe("Xi măng");
    expect(p?.prices[0].price).toBe(150000);
  });
  it("chạy lại không nhân đôi, không ghi đè giá đã sửa", async () => {
    const p = await db.query.testParameter.findFirst({ where: eq(testParameter.code, "CT-01-02") });
    await db.update(testParameter).set({ name: "Tên đã sửa trên phần mềm" }).where(eq(testParameter.id, p!.id));
    const r = await bootstrapData(db);
    expect(r.catalog.params).toBe(0);
    expect((await db.select().from(testParameter)).length).toBe(225);
    expect((await db.query.testParameter.findFirst({ where: eq(testParameter.id, p!.id) }))?.name).toBe("Tên đã sửa trên phần mềm");
  });
});

describe("Quyền mới được tự gán đúng một lần", () => {
  let db: Db;
  beforeAll(async () => {
    db = createDb("pglite:memory");
    await migrateDb(db, "pglite:memory");
    await bootstrapData(db);
  }, 60_000);

  it("giám đốc có quyền xem giá tham khảo, thử nghiệm viên thì không", async () => {
    const gd = await db.query.role.findFirst({ where: eq(role.code, "giam_doc") });
    const perms = await db.select().from(rolePermission).where(eq(rolePermission.roleId, gd!.id));
    expect(perms.some((p) => p.permission === "tai_chinh.gia_thi_truong")).toBe(true);
    const tnv = await db.query.role.findFirst({ where: eq(role.code, "thu_nghiem_vien") });
    const tp = await db.select().from(rolePermission).where(eq(rolePermission.roleId, tnv!.id));
    expect(tp.some((p) => p.permission === "tai_chinh.gia_thi_truong")).toBe(false);
  });
  it("quản trị gỡ quyền thì lần chạy sau không gán lại", async () => {
    const gd = await db.query.role.findFirst({ where: eq(role.code, "giam_doc") });
    await db.delete(rolePermission).where(eq(rolePermission.permission, "tai_chinh.gia_thi_truong"));
    expect(await syncNewPermissions(db)).toEqual([]);
    const perms = await db.select().from(rolePermission).where(eq(rolePermission.roleId, gd!.id));
    expect(perms.some((p) => p.permission === "tai_chinh.gia_thi_truong")).toBe(false);
    expect(await db.query.appMeta.findFirst({ where: eq(appMeta.key, "known_permissions") })).toBeTruthy();
  });
  it("CSDL cũ (từ B1) được bổ sung quyền mới", async () => {
    const db2 = createDb("pglite:memory");
    await migrateDb(db2, "pglite:memory");
    const { ensureDefaultRoles } = await import("../src/lib/seed-core");
    await ensureDefaultRoles(db2);
    // Giả lập CSDL tạo ở B1: vai trò giám đốc chưa có quyền mới
    await db2.delete(rolePermission).where(eq(rolePermission.permission, "tai_chinh.gia_thi_truong"));
    expect(await syncNewPermissions(db2)).toEqual(["tai_chinh.gia_thi_truong"]);
    const gd = await db2.query.role.findFirst({ where: eq(role.code, "giam_doc") });
    void getAccess;
    const perms = await db2.select().from(rolePermission).where(eq(rolePermission.roleId, gd!.id));
    expect(perms.some((p) => p.permission === "tai_chinh.gia_thi_truong")).toBe(true);
  });
});

describe("Tên nhóm hiển thị", () => {
  it("giữ chữ viết tắt", async () => {
    const { groupDisplayName } = await import("../src/lib/catalog-core");
    expect(groupDisplayName("ĐẤT XÂY DỰNG, CPĐD")).toBe("Đất xây dựng, CPĐD");
    expect(groupDisplayName("GẠCH XÂY")).toBe("Gạch xây");
    expect(groupDisplayName("Sơn")).toBe("Sơn");
  });
});
