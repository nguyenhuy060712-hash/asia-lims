/** Đợt 4 – nghiệm thu: trang Hướng dẫn mới + nút "?" theo màn hình; lỗi tìm thấy khi chạy thử kịch bản trên trình duyệt */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "../src/db/create";
import { calibration, envLog, equipment, room, testSession } from "../src/db/schema";
import { openBatch, saveInBatch } from "../src/lib/batch-core";
import { listResults } from "../src/lib/results-core";
import { addDays, todayVN } from "../src/lib/catalog-core";
import { HELP, helpSectionFor } from "../src/lib/help";
import { buildMenu, stepTabs } from "../src/lib/menu";
import { ALL_PERMISSIONS, DEFAULT_ROLES, type Permission } from "../src/lib/permissions";
import nextConfig from "../next.config";
import { FAIL, GOOD, asgOf, newSample, setupLab } from "./dot1-fixture";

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
    cases.push(["/tra-ket-qua", "tra-ket-qua"], ["/mau-luu", "mau"], ["/ket-qua", "ket-qua"]);
    for (const [p, id] of cases) expect(helpSectionFor(p), p).toBe(id);
  });

  it("mọi mục menu (và thẻ trong trang) đều có trang và có phần hướng dẫn riêng", () => {
    const items = buildMenu(() => true).flatMap((g) => g.items);
    const hrefs = [...items.flatMap((i) => [i.href, ...(i.also ?? [])]), ...stepTabs("thu", () => true).map((t) => t.href), ...stepTabs("tra", () => true).map((t) => t.href)];
    expect(items.length).toBeGreaterThan(20);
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

describe("Menu theo quy trình (28/11/2026)", () => {
  const menuOf = (perms: Permission[]) => {
    const set = new Set(perms);
    const g = buildMenu((p) => set.has(p));
    return { daily: g.filter((x) => !x.fold).flatMap((x) => x.items.map((i) => i.label)), fold: g.filter((x) => x.fold).map((x) => x.title) };
  };
  const role = (code: string) => DEFAULT_ROLES.find((r) => r.code === code)!.permissions;

  it("các bước đúng thứ tự 1 → 4, nằm giữa Việc của tôi và Tra cứu", () => {
    expect(menuOf(ALL_PERMISSIONS).daily).toEqual(["Việc của tôi", "1 · Nhận mẫu", "2 · Thử nghiệm", "3 · Kiểm và duyệt", "4 · Trả kết quả và thu tiền", "Tra cứu"]);
    expect(menuOf(ALL_PERMISSIONS).fold).toEqual(["Chất lượng", "Kỹ thuật", "Danh mục", "Quản trị"]);
  });

  it("mỗi vai chỉ thấy bước mình làm (3–6 mục hằng ngày)", () => {
    expect(menuOf(role("tiep_nhan")).daily).toEqual(["Việc của tôi", "1 · Nhận mẫu", "4 · Trả kết quả và thu tiền", "Tra cứu"]);
    expect(menuOf(role("thu_nghiem_vien")).daily).toEqual(["Việc của tôi", "2 · Thử nghiệm", "Tra cứu"]);
    // Trưởng phòng có cả quyền tiếp nhận (nhận mẫu, trả kết quả) nên thấy đủ 4 bước
    expect(menuOf(role("truong_phong")).daily).toEqual(["Việc của tôi", "1 · Nhận mẫu", "2 · Thử nghiệm", "3 · Kiểm và duyệt", "4 · Trả kết quả và thu tiền", "Tra cứu"]);
    expect(menuOf(role("ke_toan")).daily).toEqual(["Việc của tôi", "4 · Trả kết quả và thu tiền", "Tra cứu"]);
    for (const r of DEFAULT_ROLES) expect(menuOf(r.permissions).daily.length, r.code).toBeLessThanOrEqual(6);
  });

  it("không còn mục trùng tên nhóm, mục hành động (Tạo phiếu, Nhận cùng đợt) không nằm trong menu", () => {
    const g = buildMenu(() => true);
    for (const x of g) for (const i of x.items) expect(i.label).not.toBe(x.title);
    const hrefs = g.flatMap((x) => x.items.map((i) => i.href));
    expect(hrefs).not.toContain("/tiep-nhan/moi");
    expect(hrefs).not.toContain("/tiep-nhan/dot/moi");
    expect(new Set(hrefs).size).toBe(hrefs.length);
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

  it("thẻ Kết quả: mọi kết quả đã nhập ở một chỗ, có giá trị, Đạt/Không đạt, người nhập; lọc theo bước, đạt/không, mã mẫu", async () => {
    const good = await newSample(db, cust, ["CT-07-02"]), bad = await newSample(db, cust, ["CT-07-02"]);
    const ids = [good.id("CT-07-02"), bad.id("CT-07-02")];
    const m = await openBatch(db, { ids, userId: "tnv", userName: "TNV", equipmentIds: [eqId], roomId });
    await saveInBatch(db, { assignmentId: ids[0], sessionId: m.id, userId: "tnv", inputs: GOOD, final: true });
    await saveInBatch(db, { assignmentId: ids[1], sessionId: m.id, userId: "tnv", inputs: FAIL, final: true });
    const all = await listResults(db, {});
    const g = all.rows.find((r) => r.id === ids[0])!, f = all.rows.find((r) => r.id === ids[1])!;
    expect(g.values.length).toBeGreaterThan(0);
    expect(g.pass).toBe(true);
    expect(f.pass).toBe(false);
    expect(g.status).toBe("da_nhap");
    expect(g.at).toBeTruthy();
    // việc chưa nhập không hiện
    expect(all.rows.every((r) => ["da_nhap", "da_soat_xet", "da_phat_hanh"].includes(r.status))).toBe(true);
    const fails = await listResults(db, { kq: "khong_dat" });
    expect(fails.rows.map((r) => r.id)).toContain(ids[1]);
    expect(fails.rows.map((r) => r.id)).not.toContain(ids[0]);
    expect((await listResults(db, { tt: "da_phat_hanh" })).rows.find((r) => r.id === ids[0])).toBeUndefined();
    const byCode = await listResults(db, { q: g.code ?? "" });
    expect(byCode.rows.map((r) => r.id)).toEqual([ids[0]]);
  });
});
