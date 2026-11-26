import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createDb, type Db } from "../src/db/create";
import { migrateDb } from "../src/db/migrate";
import { assignment, customer, request, requestLine, sample, sampleTransfer, staffCertificate, subcontractor, testParameter, user } from "../src/db/schema";
import { bootstrapData } from "../src/lib/bootstrap";
import { confirmRequest } from "../src/lib/lab-core";
import { capabilityReview, receiveFromSubcontractor, recordTransfer, sendToSubcontractor } from "../src/lib/b13-core";

describe("Năng lực khi nhận, thầu phụ, giao nhận mẫu", () => {
  let db: Db;
  let rid = "";
  beforeAll(async () => {
    db = createDb("pglite:memory");
    await migrateDb(db, "pglite:memory");
    await bootstrapData(db);
    const now = new Date();
    await db.insert(user).values({ id: "u", name: "U", email: "u@x.vn", emailVerified: true, createdAt: now, updatedAt: now });
    const [c] = await db.insert(customer).values({ code: "IC", name: "ICB" }).returning();
    const [r] = await db.insert(request).values({ customerId: c.id, groupNo: 19, receivedOn: "2026-11-26" }).returning();
    rid = r.id;
    const ps = (await db.select().from(testParameter)).filter((p) => ["CT-19-03", "CT-19-11"].includes(p.code));
    await db.insert(requestLine).values(ps.map((p) => ({ requestId: r.id, parameterId: p.id, outsourced: p.code === "CT-19-11" })));
    await db.insert(sample).values({ requestId: r.id, seq: 1, nameRaw: "Ống HDPEx/195", attrs: {} });
  }, 120_000);

  it("xem xét năng lực: chưa tự công bố, chưa có TNV có chứng chỉ", async () => {
    await db.update(testParameter).set({ selfDeclared: false }).where(eq(testParameter.code, "CT-19-03"));
    const issues = await capabilityReview(db, rid, "2026-11-26");
    expect(issues.some((i) => /tự công bố/.test(i.text))).toBe(true);
    expect(issues.some((i) => /chứng chỉ/.test(i.text))).toBe(true);
    await db.insert(staffCertificate).values({ userId: "u", field: "Ống nhựa", expiresOn: "2027-12-31" });
    await db.update(testParameter).set({ selfDeclared: true }).where(eq(testParameter.code, "CT-19-03"));
    const after = await capabilityReview(db, rid, "2026-11-26");
    expect(after.filter((i) => i.level === "canh_bao")).toEqual([]);
  });

  it("thầu phụ: gửi → nhận kết quả + số phiếu gốc → chờ soát xét", async () => {
    await confirmRequest(db, rid, "u");
    const s = await db.query.sample.findFirst({ where: eq(sample.requestId, rid) });
    const out = (await db.select().from(assignment).where(eq(assignment.sampleId, s!.id))).find((a) => a.outsourced)!;
    expect(out.status).toBe("cho_gui");
    const [sub] = await db.insert(subcontractor).values({ name: "Viện VLXD" }).returning();
    await sendToSubcontractor(db, [out.id], sub.id, "2026-11-27", "u");
    expect((await db.query.assignment.findFirst({ where: eq(assignment.id, out.id) }))?.status).toBe("da_gui");
    await expect(receiveFromSubcontractor(db, out.id, { result: "Đạt", unit: "-", reportNo: "", receivedOn: "2026-12-05" }, "u")).rejects.toThrow(/số phiếu/);
    await receiveFromSubcontractor(db, out.id, { result: "Đạt – không rò rỉ", unit: "-", reportNo: "VLXD-1234", receivedOn: "2026-12-05" }, "u");
    const a = await db.query.assignment.findFirst({ where: eq(assignment.id, out.id) });
    expect(a?.status).toBe("da_nhap");
    expect(JSON.stringify(a?.result)).toContain("VLXD-1234");
  });

  it("giao nhận mẫu lưu đủ người giao/nhận", async () => {
    const s = await db.query.sample.findFirst({ where: eq(sample.requestId, rid) });
    await expect(recordTransfer(db, s!.id, { from: "Tiếp nhận", to: "", location: null, note: null }, "u")).rejects.toThrow();
    await recordTransfer(db, s!.id, { from: "Tiếp nhận", to: "TNV A", location: "Kệ ống 2", note: null }, "u");
    expect((await db.select().from(sampleTransfer).where(eq(sampleTransfer.sampleId, s!.id))).length).toBe(1);
  });
});
