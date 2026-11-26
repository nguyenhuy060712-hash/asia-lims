import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createDb, type Db } from "../src/db/create";
import { migrateDb } from "../src/db/migrate";
import { customer, payment, request, requestLine, sample, testParameter, user } from "../src/db/schema";
import { bootstrapData } from "../src/lib/bootstrap";
import { confirmRequest } from "../src/lib/lab-core";
import { debtByCustomer, requestMoney } from "../src/lib/money-core";
import { searchSamples } from "../src/lib/search-core";
import { kpis } from "../src/lib/kpi-core";
import { toXlsx } from "../src/lib/excel";

describe("Công nợ, tra cứu, chỉ số, xuất Excel", () => {
  let db: Db;
  let rid = "";
  beforeAll(async () => {
    db = createDb("pglite:memory");
    await migrateDb(db, "pglite:memory");
    await bootstrapData(db);
    const now = new Date();
    await db.insert(user).values({ id: "u", name: "U", email: "u@x.vn", emailVerified: true, createdAt: now, updatedAt: now });
    const [c] = await db.insert(customer).values({ code: "GC", name: "GreenCert" }).returning();
    const [r] = await db.insert(request).values({ customerId: c.id, groupNo: 7, receivedOn: "2026-09-01" }).returning();
    rid = r.id;
    const p = (await db.select().from(testParameter)).filter((x) => ["CT-07-02", "CT-07-04"].includes(x.code));
    await db.insert(requestLine).values(p.map((x) => ({ requestId: r.id, parameterId: x.id, appliedPrice: x.code === "CT-07-02" ? 450000 : 250000 })));
    await db.insert(sample).values([1, 2].map((seq) => ({ requestId: r.id, seq, nameRaw: `Gạch đặc mẫu ${seq}`, attrs: { mac: 7.5 }, receivedQty: 20 })));
    await confirmRequest(db, r.id, "u");
  }, 60_000);

  it("thành tiền = giá áp dụng × số mẫu; thu một phần", async () => {
    await db.insert(payment).values({ requestId: rid, amount: 600000, paidOn: "2026-09-10" });
    const m = (await requestMoney(db, [rid])).get(rid)!;
    expect(m.billed).toBe((450000 + 250000) * 2);
    expect(m.due).toBe(800000);
    expect(m.status).toBe("mot_phan");
  });

  it("tuổi nợ theo ngày nhận mẫu", async () => {
    const d = await debtByCustomer(db, "2026-11-26");
    expect(d[0].due).toBe(800000);
    expect(d[0].aging.d90).toBe(800000); // 86 ngày
  });

  it("tra cứu theo tên khách và mã mẫu", async () => {
    expect((await searchSamples(db, { q: "greencert" })).length).toBe(2);
    const s = await db.query.sample.findFirst({ where: eq(sample.seq, 1) });
    expect((await searchSamples(db, { q: s!.code! })).length).toBe(1);
    expect((await searchSamples(db, { from: "2026-10-01" })).length).toBe(0);
  });

  it("chỉ số: quá hạn, nhận đủ", async () => {
    const k = await kpis(db, "2026-01-01", "2026-12-31", "2026-11-26");
    expect(k.received).toBe(2);
    expect(k.lateCount).toBe(2);
    expect(k.shortPct).toBe(0);
  });

  it("xuất Excel ra tệp .xlsx hợp lệ", async () => {
    const buf = await toXlsx("Công nợ", ["Khách", "Còn nợ"], [["GreenCert", 800000]], [1]);
    expect(buf.subarray(0, 2).toString()).toBe("PK");
    expect(buf.length).toBeGreaterThan(2000);
  });
});
