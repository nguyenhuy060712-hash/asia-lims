/** Tài liệu 12 – Đợt 3 (tầng phiếu): một màn hình nhận mẫu (tự tách theo nhóm), gói chỉ tiêu, giá chờ duyệt, thu gộp nhiều phiếu */
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { payment, request, requestLine, sample, testParameter } from "../src/db/schema";
import { createIntake } from "../src/lib/intake-core";
import { packageParameterIds, packagesOf, savePackage } from "../src/lib/package-core";
import { LabError, confirmRequest } from "../src/lib/lab-core";
import { MoneyError, customerPayment, requestMoney } from "../src/lib/money-core";
import { buildMenu } from "../src/lib/menu";
import nextConfig from "../next.config";
import { newSample, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
beforeAll(async () => { ({ db, customerId: cust } = await setupLab()); }, 120_000);

describe("Một màn hình nhận mẫu", () => {
  it("một nhóm → một phiếu lẻ (không tạo đợt); có số phiếu giấy của khách, Gấp, theo hồ sơ khách", async () => {
    const r = await createIntake(db, { customerId: cust, groupNos: [7], customerRef: "16868.26/VLXD", urgent: true }, "tn");
    expect(r.kind).toBe("phieu");
    const q = await db.query.request.findFirst({ where: eq(request.id, r.id) });
    expect(q).toMatchObject({ groupNo: 7, customerRef: "16868.26/VLXD", priority: "gap", status: "nhap", batchId: null });
  });

  it("nhiều nhóm → tự tách mỗi nhóm một phiếu, chung mã lần nhận và cùng số phiếu giấy của khách", async () => {
    const r = await createIntake(db, { customerId: cust, groupNos: [7, 2, 7, 3], customerRef: "GIAY-01" }, "tn");
    expect(r.kind).toBe("dot");
    expect(r.code).toMatch(/^DN/);
    expect(r.requestIds).toHaveLength(3); // nhóm trùng chỉ tính một lần
    const rs = await Promise.all(r.requestIds.map((id) => db.query.request.findFirst({ where: eq(request.id, id) })));
    expect(new Set(rs.map((x) => x?.batchId)).size).toBe(1);
    expect(rs.map((x) => x?.groupNo).sort()).toEqual([2, 3, 7]);
    expect(rs.every((x) => x?.customerRef === "GIAY-01")).toBe(true);
  });

  it("chưa chọn nhóm → báo lỗi dễ hiểu; menu không còn “Nhận cùng đợt”, đường dẫn cũ về màn hình nhận mẫu", async () => {
    await expect(createIntake(db, { customerId: cust, groupNos: [] }, "tn")).rejects.toThrow(/Chọn nhóm vật liệu/);
    const hrefs = buildMenu(() => true).flatMap((g) => g.items.map((i) => i.href));
    expect(hrefs).not.toContain("/tiep-nhan/dot/moi");
    expect(hrefs).toContain("/danh-muc/goi-chi-tieu");
    expect((await nextConfig.redirects!()).find((x) => x.source === "/tiep-nhan/dot/moi")?.destination).toBe("/tiep-nhan/moi");
  });
});

describe("Gói chỉ tiêu", () => {
  it("lưu gói đúng nhóm; từ chối chỉ tiêu nhóm khác hoặc gói rỗng; chọn gói ra đúng chỉ tiêu", async () => {
    const p = await savePackage(db, { groupNo: 7, name: "Gạch xây – nén + hút nước", codes: ["CT-07-02", "CT-07-04"] }, "tp");
    expect((await packagesOf(db, 7)).map((x) => x.id)).toContain(p.id);
    await expect(savePackage(db, { groupNo: 7, name: "Sai", codes: [] }, "tp")).rejects.toBeInstanceOf(LabError);
    const other = (await db.select().from(testParameter)).find((x) => !x.code.startsWith("CT-07"));
    if (other) await expect(savePackage(db, { groupNo: 7, name: "Lẫn nhóm", codes: ["CT-07-02", other.code] }, "tp")).rejects.toThrow(/không thuộc nhóm/);
    const { ids } = await packageParameterIds(db, p.id, 7);
    const codes = (await db.select().from(testParameter)).filter((x) => ids.includes(x.id)).map((x) => x.code).sort();
    expect(codes).toEqual(["CT-07-02", "CT-07-04"]);
    await expect(packageParameterIds(db, p.id, 2)).rejects.toThrow(/nhóm vật liệu khác/);
  });
});

describe("Giá lệch quá giới hạn chờ Giám đốc duyệt", () => {
  it("còn giá chờ duyệt thì không nhận mẫu được; duyệt xong thì nhận được", async () => {
    const r = await createIntake(db, { customerId: cust, groupNos: [7] }, "tn");
    const prm = (await db.select().from(testParameter)).find((x) => x.code === "CT-07-01")!;
    await db.insert(requestLine).values({ requestId: r.id, parameterId: prm.id, catalogPrice: 100_000, appliedPrice: 50_000, priceReason: "Khách quen", pricePending: true });
    await db.insert(sample).values({ requestId: r.id, seq: 1, nameRaw: "Gạch M75", attrs: { mac: 7.5 }, receivedQty: 20 });
    await expect(confirmRequest(db, r.id, "tn", { allowShort: true })).rejects.toThrow(/chờ Giám đốc duyệt giá/);
    await db.update(requestLine).set({ pricePending: false, priceApprovedBy: "gd" }).where(eq(requestLine.requestId, r.id));
    expect((await confirmRequest(db, r.id, "tn", { allowShort: true })).no).toBeTruthy();
  });
});

describe("Thu gộp nhiều phiếu (học Odoo)", () => {
  it("một khoản chia vào phiếu nợ cũ nhất trước; không thu quá số nợ; chỉ các phiếu đã chọn", async () => {
    const a = await newSample(db, cust, ["CT-07-01"], { receivedOn: "2026-11-01" }); // 100.000 đ
    const b = await newSample(db, cust, ["CT-07-01"], { receivedOn: "2026-11-20" }); // 100.000 đ
    await expect(customerPayment(db, { customerId: cust, amount: 300_000, requestIds: [a.rid, b.rid], paidOn: "2026-12-01" }, "gd")).rejects.toBeInstanceOf(MoneyError);
    const r = await customerPayment(db, { customerId: cust, amount: 150_000, requestIds: [a.rid, b.rid], paidOn: "2026-12-01", method: "tien_mat" }, "gd");
    expect(r.parts.map((p) => [p.requestId, p.amount])).toEqual([[a.rid, 100_000], [b.rid, 50_000]]);
    const m = await requestMoney(db, [a.rid, b.rid]);
    expect([m.get(a.rid)?.due, m.get(b.rid)?.due]).toEqual([0, 50_000]);
    expect((await db.select().from(payment).where(eq(payment.requestId, b.rid)))[0].note).toMatch(/Thu gộp 2 phiếu/);
    await expect(customerPayment(db, { customerId: cust, amount: 10_000, requestIds: [a.rid], paidOn: "2026-12-01" }, "gd")).rejects.toThrow(/không còn nợ/);    // Đợt 4 (chạy thử trên trình duyệt): bỏ tick hết phiếu thì không được chia vào mọi phiếu của khách
    await expect(customerPayment(db, { customerId: cust, amount: 10_000, requestIds: [], paidOn: "2026-12-01" }, "gd")).rejects.toThrow(/Tick ít nhất một phiếu/);
  });
});
