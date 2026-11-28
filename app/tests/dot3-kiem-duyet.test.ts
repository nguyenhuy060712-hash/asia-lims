/** Đợt 3 – 3.2 Kiểm và duyệt (M7), hộp thoại phát hành (M8), tự kiểm (M14): S20 duyệt 40 mẫu; xem trước không đổi dữ liệu; lý do từng phần */
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { counter, report } from "../src/db/schema";
import { checkAssignments, issueMany, issueReport, partialReasonText, previewSnapshot } from "../src/lib/report-core";
import { deps, enter, gd, newSample, sampleOf, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
beforeAll(async () => {
  ({ db, customerId: cust } = await setupLab());
}, 120_000);

describe("3.2 Kiểm và duyệt", () => {
  it("S20 – duyệt 40 mẫu một lúc: tiến độ từng phiếu, phiếu lỗi không kéo theo phiếu khác", async () => {
    const xs: Awaited<ReturnType<typeof newSample>>[] = [];
    for (let i = 0; i < 40; i++) {
      const x = await newSample(db, cust, ["CT-07-01"]);
      await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
      xs.push(x);
    }
    await checkAssignments(db, xs.map((x) => x.id("CT-07-01")), "tp");
    let n = 0;
    const flaky = { ...deps, render: async (s: Parameters<typeof deps.render>[0]) => { if (++n === 7) throw new Error("máy in PDF lỗi"); return deps.render(s); } };
    const seen: number[] = [];
    const out = await issueMany(db, xs.map((x) => ({ sampleId: x.sid })), gd, flaky, (p) => { seen.push(p.done); });
    expect(seen).toHaveLength(40);
    expect(seen.at(-1)).toBe(40);
    expect(out.ok).toHaveLength(39);
    expect(out.errors).toHaveLength(1);
    expect((await sampleOf(db, xs[6].sid))?.status).toBe("cho_duyet");
    expect((await sampleOf(db, xs[7].sid))?.status).toBe("da_phat_hanh");
  }, 240_000);

  it("M8 – xem trước PDF đúng nội dung từng phần nhưng không đánh số, không lưu, không đổi trạng thái", async () => {
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-05"]);
    await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    const before = await db.select().from(counter);
    const nRep = (await db.select().from(report)).length;
    const snap = await previewSnapshot(db, x.sid, gd, { partialReason: partialReasonText("khach_yeu_cau", "") });
    expect(snap.no).toMatch(/XEM TRƯỚC/);
    expect(JSON.stringify(snap)).toMatch(/Phiếu kết quả từng phần/);
    expect(JSON.stringify(snap)).toMatch(/Khách yêu cầu/);
    expect(await db.select().from(counter)).toEqual(before);
    expect((await db.select().from(report)).length).toBe(nRep);
    expect((await sampleOf(db, x.sid))?.status).not.toBe("da_phat_hanh");
    // Phát hành thật bằng lý do chọn sẵn (M8)
    const r = await issueReport(db, x.sid, gd, deps, { partialReason: partialReasonText("phep_thu_dai", "nén 28 ngày") });
    expect(r.kind).toBe("tung_phan");
    const rp = await db.query.report.findFirst({ where: eq(report.id, r.id) });
    expect(rp?.partialReason).toBe("Phép thử dài (ví dụ nén 28 ngày) – nén 28 ngày");
  });

  it("Lý do “Khác” bắt buộc ghi rõ – không ghi thì máy chủ chặn phát hành từng phần", async () => {
    expect(partialReasonText("khac", "")).toBe("");
    const x = await newSample(db, cust, ["CT-07-01", "CT-07-05"]);
    await enter(db, x.id("CT-07-01"), "tnv", "Đạt");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    await expect(issueReport(db, x.sid, gd, deps, { partialReason: partialReasonText("khac", "") })).rejects.toThrow(/ghi lý do/);
  });
});
