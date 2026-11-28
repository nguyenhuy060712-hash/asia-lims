/** Đợt 3 – 3.5/3.6: D06 tìm theo số điện thoại, Ctrl+K nhảy thẳng (mã mẫu, tem, phiếu, đợt), D07 quét QR tem, M2 lọc + phân trang, chuông một truy vấn */
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { customer, sample } from "../src/db/schema";
import { quickJump, searchSamples } from "../src/lib/search-core";
import { listRequests } from "../src/lib/request-list";
import { createIntakeBatch } from "../src/lib/intake-core";
import { noticeCounts, noticesFor } from "../src/lib/notify-core";
import { checkAssignments, issueReport } from "../src/lib/report-core";
import { pauseAssignments } from "../src/lib/workflow-core";
import { getAccess } from "../src/lib/rbac-core";
import { todayVN } from "../src/lib/lab-core";
import { scanTarget } from "../src/components/qr-scan";
import { deps, enter, gd, newSample, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
const today = todayVN();
beforeAll(async () => {
  ({ db, customerId: cust } = await setupLab());
}, 120_000);

describe("3.5 Tìm nhanh, quét tem", () => {
  it("Ctrl+K nhảy thẳng: mã mẫu, số tem, số phiếu yêu cầu, số phiếu kết quả, mã đợt; từ khóa chung thì không nhảy", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    const s = (await db.query.sample.findFirst({ where: eq(sample.id, x.sid) }))!;
    await db.update(sample).set({ sealNo: "NP-778899" }).where(eq(sample.id, x.sid));
    expect(await quickJump(db, s.code!)).toBe(`/mau/${x.sid}`);
    expect(await quickJump(db, s.code!.toLowerCase())).toBe(`/mau/${x.sid}`);
    expect(await quickJump(db, "NP-778899")).toBe(`/mau/${x.sid}`);
    expect(await quickJump(db, x.confirm.no)).toBe(`/tiep-nhan/${x.rid}`);
    await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    const r = await issueReport(db, x.sid, gd, deps);
    expect(await quickJump(db, r.no)).toBe(`/mau/${x.sid}`);
    const b = await createIntakeBatch(db, { customerId: cust, groupNos: [7] }, "tn");
    expect(await quickJump(db, b.batch.code.toLowerCase())).toBe(`/tiep-nhan/dot/${b.batch.id}`);
    expect(await quickJump(db, "gạch")).toBeNull();
    expect(await quickJump(db, "M26 0001")).toBeNull();
  });

  it("D06 – tìm theo số điện thoại khách (gõ có dấu chấm/cách vẫn ra)", async () => {
    await db.update(customer).set({ phone: "0912 345 678" }).where(eq(customer.id, cust));
    const rows = await searchSamples(db, { q: "0912.345.678" });
    expect(rows.length).toBeGreaterThan(0);
  });

  it("D07 – nội dung QR tem → mở trang mẫu kèm khung việc tới hạn; mã gõ tay → tìm nhanh", () => {
    expect(scanTarget("https://lims.asia.vn/mau/0a2cb752-5a30-4a01-93e1-bae222424b87?quet=1")).toBe("/mau/0a2cb752-5a30-4a01-93e1-bae222424b87?quet=1");
    expect(scanTarget(" M26-000123 ")).toBe("/tra-cuu?q=M26-000123&nhay=1");
    expect(scanTarget("  ")).toBeNull();
  });
});

describe("3.6 Danh sách phân trang, chuông một truy vấn", () => {
  it("M2 – lọc Tạm dừng / Chờ trả / Còn nợ, phân trang 50 phiếu", async () => {
    const p = await newSample(db, cust, ["CT-07-02"]);
    await pauseAssignments(db, [p.id("CT-07-02")], { code: "vat_tu", watcherId: "tp" }, "tp");
    const paused = await listRequests(db, { loc: "tam_dung" });
    expect(paused.rows.map((r) => r.id)).toContain(p.rid);
    const owe = await listRequests(db, { loc: "no" });
    expect(owe.rows.map((r) => r.id)).toContain(p.rid);
    const wait = await listRequests(db, { loc: "cho_tra" });
    expect(wait.rows.every((r) => r.status === "da_tiep_nhan")).toBe(true);
    const all = await listRequests(db, { page: 999 });
    expect(all.page).toBe(all.pages);
    expect(all.rows.length).toBeLessThanOrEqual(50);
  });

  it("Chuông: số đếm gộp khớp với đếm từng mục", async () => {
    const c = await noticeCounts(db, "tp", today);
    const n = await noticesFor(db, "tp", (await getAccess(db, "tp")).permissions, today);
    const chk = n.find((x) => x.text === "việc chờ kiểm")?.count ?? 0;
    expect(chk).toBe(c.toCheck);
    expect(typeof c.unsent).toBe("number");
  });
});
