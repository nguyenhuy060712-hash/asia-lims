/** Đợt 4 – nghiệm thu: trang Hướng dẫn mới + nút "?" theo màn hình; lỗi tìm thấy khi chạy thử kịch bản trên trình duyệt */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { calibration, envLog, equipment, room, testSession } from "../src/db/schema";
import { openBatch, saveInBatch } from "../src/lib/batch-core";
import { addDays, todayVN } from "../src/lib/catalog-core";
import { HELP, helpSectionFor } from "../src/lib/help";
import nextConfig from "../next.config";
import { GOOD, asgOf, newSample, setupLab } from "./dot1-fixture";

const APP = join(__dirname, "../src/app/(app)");
/** Đường dẫn tĩnh có trang thật (bỏ phần #, ?) */
const hasPage = (href: string) => existsSync(join(APP, href.split(/[?#]/)[0], "page.tsx"));

describe("Hướng dẫn và nút “?”", () => {
  it("mỗi phần có mã riêng, có bước; mọi liên kết “Mở ›” trỏ tới trang có thật", () => {
    const ids = HELP.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of HELP) {
      expect(s.steps.length, s.id).toBeGreaterThan(0);
      for (const [, href] of s.steps) if (href) expect(hasPage(href), `${s.id}: ${href}`).toBe(true);
    }
  });

  it("nút “?” mở đúng phần theo màn hình đang xem", () => {
    const cases: [string, string][] = [
      ["/viec", "viec-cua-toi"], ["/tiep-nhan", "phieu-yeu-cau"], ["/tiep-nhan/moi", "phieu-yeu-cau"],
      ["/tiep-nhan/0295f32b", "ban-lam-viec"], ["/tiep-nhan/0295f32b/tra", "tra-ket-qua"],
      ["/tiep-nhan/dot/moi", "dot-nhan"], ["/tiep-nhan/dot/abc", "dot-nhan"], ["/phien-thu/abc", "nhap-ket-qua"],
      ["/bang-cong-viec", "bang-cong-viec"], ["/mau", "bang-cong-viec"], ["/mau/abc", "mau"], ["/soat-xet", "kiem"],
      ["/duyet", "duyet"], ["/quan-tri/lam-tron", "lam-tron"], ["/chat-luong/hau-kiem", "lam-tron"],
      ["/chat-luong/truy-vet", "chat-luong"], ["/danh-muc/thiet-bi/x", "thiet-bi"], ["/thau-phu", "thue-ngoai"],
      ["/tra-cuu", "tra-cuu"], ["/cong-no", "tra-ket-qua"], ["/quan-tri/nguoi-dung", "quan-tri"], ["/huong-dan", "bat-dau"],
    ];
    for (const [p, id] of cases) expect(helpSectionFor(p), p).toBe(id);
  });

  it("mọi mục của menu 7 mục đều có trang và có phần hướng dẫn riêng", () => {
    const layout = readFileSync(join(APP, "layout.tsx"), "utf8");
    const hrefs = [...layout.matchAll(/href: "([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs.length).toBeGreaterThan(20);
    for (const h of hrefs) {
      expect(hasPage(h), h).toBe(true);
      expect(helpSectionFor(h), h).not.toBe("bat-dau");
    }
  });

  it("vào địa chỉ gốc “/” thì mở Việc của tôi (không còn Tổng quan)", async () => {
    const r = await nextConfig.redirects!();
    expect(r.find((x) => x.source === "/")?.destination).toBe("/viec");
  });
});

describe("S04 – Xong tất cả ngay sau khi gõ ô cuối", () => {
  let db: Db;
  let cust = "";
  let eqId = "", roomId = "";
  beforeAll(async () => {
    ({ db, customerId: cust } = await setupLab());
    const [r] = await db.insert(room).values({ code: "P1", name: "Phòng cơ lý" }).returning();
    roomId = r.id;
    await db.insert(envLog).values({ roomId, temperature: 27, humidity: 70 });
    const [e] = await db.insert(equipment).values({ code: "MN-01", name: "Máy nén 2000 kN" }).returning();
    eqId = e.id;
    await db.insert(calibration).values({ equipmentId: e.id, kind: "hieu_chuan", performedOn: addDays(todayVN(), -100), dueOn: addDays(todayVN(), 200), result: "dat" });
  }, 120_000);

  it("rời ô cuối gửi lưu nháp, liền sau đó gửi Xong cùng số liệu → mọi việc Xong, mẻ tự đóng", async () => {
    // Trình duyệt gửi lần lượt: lưu nháp (rời ô) rồi Xong – trước đây nút “Xong tất cả” bỏ qua mẫu đang lưu nháp
    const ids = [(await newSample(db, cust, ["CT-07-02"])).id("CT-07-02"), (await newSample(db, cust, ["CT-07-02"])).id("CT-07-02")];
    const m = await openBatch(db, { ids, userId: "tnv", userName: "TNV", equipmentIds: [eqId], roomId });
    await saveInBatch(db, { assignmentId: ids[0], sessionId: m.id, userId: "tnv", inputs: GOOD, final: true });
    await saveInBatch(db, { assignmentId: ids[1], sessionId: m.id, userId: "tnv", inputs: GOOD, final: false });
    const last = await saveInBatch(db, { assignmentId: ids[1], sessionId: m.id, userId: "tnv", inputs: GOOD, final: true });
    expect(last.closed).toBe(true);
    for (const id of ids) expect((await asgOf(db, id))?.status).toBe("da_nhap");
    expect((await db.query.testSession.findFirst({ where: eq(testSession.id, m.id) }))?.status).not.toBe("mo");
  });
});
