import { beforeAll, describe, expect, it } from "vitest";
import { and, eq } from "drizzle-orm";
import { createDb, type Db } from "../src/db/create";
import { migrateDb } from "../src/db/migrate";
import { configVersion, user, verificationItem } from "../src/db/schema";
import { bootstrapData } from "../src/lib/bootstrap";
import { ConfigFlowError, activateDueConfigs, approveConfig, checkConfig, draftFrom, pickVersionAt, resolveConfig, returnConfig, submitConfig, usageOf } from "../src/lib/config-core";
import { addDays, todayVN } from "../src/lib/catalog-core";
import { importConfigFiles } from "../src/lib/config-import";
import type { RequirementSet } from "../src/engine/types";

describe("Cấu hình có phiên bản – trình, duyệt, sửa", () => {
  let db: Db;
  const find = (code: string) => db.query.configVersion.findFirst({ where: eq(configVersion.code, code), orderBy: (t, { desc }) => [desc(t.version)] });
  beforeAll(async () => {
    db = createDb("pglite:memory");
    await migrateDb(db, "pglite:memory");
    await bootstrapData(db);
    const now = new Date();
    await db.insert(user).values([
      { id: "qlkt", name: "QLKT", email: "qlkt@x.vn", emailVerified: true, createdAt: now, updatedAt: now },
      { id: "gd", name: "GĐ", email: "gd@x.vn", emailVerified: true, createdAt: now, updatedAt: now },
    ]);
  }, 60_000);

  it("nạp tệp thành bản nháp, sổ xác minh có 23 mục; chạy lại không nhân đôi", async () => {
    const rows = await db.select().from(configVersion);
    const { readdirSync } = await import("node:fs");
    const files = ["bieu-mau", "muc-yeu-cau", "bang-tra", "so-mau"].reduce((t, d) => t + readdirSync(`cau-hinh/${d}`).filter((f) => f.endsWith(".json")).length, 0);
    expect(rows.length).toBe(files); // mỗi tệp cấu hình → đúng một bản nháp
    expect(rows.every((r) => r.status === "nhap")).toBe(true);
    expect((await db.select().from(verificationItem)).length).toBe(23);
    expect(await importConfigFiles(db)).toBe(0);
  });

  it("biểu mẫu nén gạch qua hết ca kiểm tra", async () => {
    const f = await find("BM-GACH-NEN");
    const chk = await checkConfig(db, f!);
    expect(chk.problems).toEqual([]);
    expect(chk.cases.length).toBe(4);
    expect(chk.ok).toBe(true);
  });

  it("người trình không tự duyệt được; người khác duyệt → đang dùng", async () => {
    const f = (await find("YC-GACH-DAT-SET"))!;
    await submitConfig(db, f.id, "qlkt");
    await expect(approveConfig(db, f.id, "qlkt", null)).rejects.toThrow(ConfigFlowError);
    await approveConfig(db, f.id, "gd", "Đồng ý");
    expect((await find("YC-GACH-DAT-SET"))!.status).toBe("phat_hanh");
  });

  it("sửa bản đang dùng → tạo bản 2 nháp; bản 1 vẫn dùng đến khi bản 2 được duyệt", async () => {
    const v1 = (await find("YC-GACH-DAT-SET"))!;
    const c = structuredClone(v1.content) as RequirementSet;
    const hut = (x: RequirementSet) => x.rules.find((r) => r.key === "hut_nuoc")!;
    hut(c).value = 14;
    const d = await draftFrom(db, v1.id, "qlkt", c, "Thử đổi ngưỡng hút nước");
    expect(d).toMatchObject({ version: 2, created: true });
    // Ca "hút nước 10,4 % đạt" vẫn đúng với ngưỡng 14; ca 17 % vẫn không đạt
    expect((await checkConfig(db, (await find("YC-GACH-DAT-SET"))!)).ok).toBe(true);
    // Không được mở thêm bản nháp thứ hai
    await expect(draftFrom(db, v1.id, "qlkt")).rejects.toThrow(/bản nháp/);
    // Ngưỡng 10 làm ca 10,4 % không còn đạt → không trình được
    hut(c).value = 10;
    await draftFrom(db, d.id, "qlkt", c);
    await expect(submitConfig(db, d.id, "qlkt")).rejects.toThrow(/Chưa trình được/);
    hut(c).value = 14;
    await draftFrom(db, d.id, "qlkt", c);
    await submitConfig(db, d.id, "qlkt");
    await returnConfig(db, d.id, "Cần căn cứ văn bản");
    expect((await db.query.configVersion.findFirst({ where: eq(configVersion.id, d.id) }))!.status).toBe("nhap");
    await submitConfig(db, d.id, "qlkt");
    const r = await approveConfig(db, d.id, "gd", null);
    expect(r.replaced).toEqual([1]);
    const all = await db.select().from(configVersion).where(and(eq(configVersion.code, "YC-GACH-DAT-SET")));
    expect(all.map((x) => [x.version, x.status]).sort()).toEqual([[1, "ngung"], [2, "phat_hanh"]]);
  });

  it("A3: duyệt với ngày hiệu lực tương lai → bản cũ vẫn dùng; mẫu nhận trước ngày đó theo bản cũ", async () => {
    const v2 = (await find("YC-GACH-DAT-SET"))!;
    const c = structuredClone(v2.content) as RequirementSet;
    c.rules.find((r) => r.key === "hut_nuoc")!.value = 15;
    const d = await draftFrom(db, v2.id, "qlkt", c, "Tiêu chuẩn mới");
    await submitConfig(db, d.id, "qlkt");
    const today = todayVN(), eff = addDays(today, 10);
    await expect(approveConfig(db, d.id, "gd", null, addDays(today, -1))).rejects.toThrow(/trước hôm nay/);
    const r = await approveConfig(db, d.id, "gd", null, eff);
    expect(r.pending).toBe(true);
    expect((await resolveConfig(db, "muc_yeu_cau", "YC-GACH-DAT-SET"))!.version).toBe(2); // vẫn bản 2
    expect((await resolveConfig(db, "muc_yeu_cau", "YC-GACH-DAT-SET", addDays(eff, -1)))!.version).toBe(2);
    expect((await resolveConfig(db, "muc_yeu_cau", "YC-GACH-DAT-SET", eff))!.version).toBe(3);
    expect(await activateDueConfigs(db, addDays(eff, -1))).toBe(0);
    expect(await activateDueConfigs(db, eff)).toBe(1);
    const all = await db.select().from(configVersion).where(eq(configVersion.code, "YC-GACH-DAT-SET"));
    expect(all.map((x) => [x.version, x.status]).sort()).toEqual([[1, "ngung"], [2, "ngung"], [3, "phat_hanh"]]);
    // Mẫu nhận hôm nay (trước ngày hiệu lực) vẫn chọn bản 2 dù bản 2 đã bị thay thế
    expect((await resolveConfig(db, "muc_yeu_cau", "YC-GACH-DAT-SET", today))!.version).toBe(2);
  });

  it("pickVersionAt: chưa duyệt bản nào → bản nháp mới nhất để chạy thử", () => {
    const rows = [{ status: "nhap", version: 2, effectiveFrom: null, approvedAt: null }, { status: "nhap", version: 1, effectiveFrom: null, approvedAt: null }];
    expect(pickVersionAt(rows, "2026-01-01")?.version).toBe(2);
  });

  it("mức dùng theo sổ xác minh", () => {
    const reg = [
      { code: "V01", level: "g", verifiedOn: "2026-11-26" },
      { code: "V02", level: "y", verifiedOn: null },
      { code: "V03", level: "r", verifiedOn: null },
      { code: "V19", level: "k", verifiedOn: null },
      { code: "V20", level: "k", verifiedOn: "2026-11-26" },
    ];
    expect(usageOf(["V01", "V20"], reg).usage).toBe("chinh_thuc");
    expect(usageOf(["V01", "V02"], reg)).toEqual({ usage: "co_dieu_kien", blocking: ["V02"] });
    expect(usageOf(["V19"], reg).usage).toBe("co_dieu_kien");
    expect(usageOf(["V02", "V03"], reg)).toEqual({ usage: "chay_thu", blocking: ["V03"] });
    expect(usageOf(["V99"], reg).usage).toBe("chay_thu");
  });
});
