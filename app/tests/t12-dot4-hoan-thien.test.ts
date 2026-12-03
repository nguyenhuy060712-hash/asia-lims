/**
 * Tài liệu 12 – Đợt 4 (Hoàn thiện): menu mới, đường dẫn cũ chuyển hướng, không còn link chết / màn hình mồ côi,
 * Việc của tôi theo vai + 3 màu hạn.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";
import { buildMenu } from "../src/lib/menu";
import { dueCount } from "../src/lib/mywork-core";
import { HELP } from "../src/lib/help";
import { payment, request } from "../src/db/schema";
import { listRequests } from "../src/lib/request-list";
import { checkAssignments, issueReport, markReportsSent } from "../src/lib/report-core";
import { deps, enter, gd, newSample, setupLab } from "./dot1-fixture";

const SRC = join(__dirname, "../src");
const APP = join(SRC, "app/(app)");
const ROOT = join(SRC, "app");

function walk(dir: string, out: string[] = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(f)) out.push(p);
  }
  return out;
}

/** Đường dẫn có trang thật? Thử thư mục chữ trước, rồi thư mục động [x]; tìm trong cả nhóm (app), (auth) và gốc app */
function routeExists(path: string) {
  const segs = path.split("/").filter(Boolean);
  const roots = [APP, join(ROOT, "(auth)"), ROOT];
  const go = (dir: string, i: number): boolean => {
    if (i === segs.length) return existsSync(join(dir, "page.tsx")) || existsSync(join(dir, "route.ts"));
    const s = segs[i];
    if (s !== "*" && existsSync(join(dir, s))) if (go(join(dir, s), i + 1)) return true;
    if (!existsSync(dir)) return false;
    return readdirSync(dir).filter((d) => /^\[.+\]$/.test(d)).some((d) => d.startsWith("[...") || go(join(dir, d), i + 1));
  };
  return roots.some((r) => go(r, 0));
}

describe("Đợt 4 – menu mới (Tài liệu 12 mục 4)", () => {
  it("đúng thứ tự: Việc của tôi · 1 Nhận mẫu · 2 Chờ thử · 3 Chờ kiểm · 4 Chờ duyệt · 5 Trả và thu tiền · Tra cứu · ▸ Quản lý", () => {
    const g = buildMenu(() => true);
    const daily = g.filter((x) => !x.fold).flatMap((x) => x.items.map((i) => i.label));
    expect(daily).toEqual(["Việc của tôi", "1 · Nhận mẫu", "2 · Chờ thử", "3 · Chờ kiểm", "4 · Chờ duyệt", "5 · Trả và thu tiền", "Tra cứu"]);
    expect(g.filter((x) => x.fold).map((x) => x.title)).toEqual(["Chất lượng", "Kỹ thuật", "Danh mục", "Quản trị"]);
  });
});

describe("Đợt 4 – đường dẫn cũ không hỏng", () => {
  it("mọi trang đã bỏ đều chuyển hướng tới trang có thật", async () => {
    const r = await nextConfig.redirects!();
    const old = ["/hom-nay", "/bang-cong-viec", "/mau", "/phien-thu", "/ket-qua", "/tiep-nhan/dot/moi", "/mau-luu"];
    for (const o of old) {
      const x = r.find((y) => y.source === o);
      expect(x, o).toBeTruthy();
      expect(routeExists(x!.destination.split("?")[0]), `${o} → ${x!.destination}`).toBe(true);
      expect(existsSync(join(APP, o, "page.tsx")), `${o} vẫn còn trang`).toBe(false);
    }
  });

  it("không còn link chết: mọi đường dẫn viết trong mã nguồn trỏ tới trang có thật hoặc được chuyển hướng", async () => {
    const redirects = new Set((await nextConfig.redirects!()).map((x) => x.source));
    const bad: string[] = [];
    let seen = 0;
    // Chuỗi đường dẫn trong mã: "/abc/def", `/abc/${id}/tem` – phần ${…} coi là đoạn động
    const re = /(?:href=|redirect\(|push\(|replace\(|href:\s*|\[\s*"[^"]*",\s*)["'`](\/[a-z][a-z0-9-]*(?:\/(?:[a-z0-9-]+|\$\{[^}]+\}))*(?:\.[a-z0-9]{2,5})?)/g;
    for (const f of walk(SRC)) {
      const text = readFileSync(f, "utf8");
      for (const m of text.matchAll(re)) {
        const p = m[1].replace(/\$\{[^}]+\}/g, "*");
        seen++;
        if (p.startsWith("/api/") || redirects.has(p)) continue;
        // Tệp tĩnh (ví dụ sổ tay PDF): phải có thật trong public/
        if (/\.[a-z0-9]{2,5}$/.test(p)) { if (!existsSync(join(SRC, "..", "public", p))) bad.push(`${relative(SRC, f)}: ${m[1]}`); continue; }
        if (!routeExists(p)) bad.push(`${relative(SRC, f)}: ${m[1]}`);
      }
    }
    expect(seen).toBeGreaterThan(150);
    expect(bad).toEqual([]);
  });

  it("Hướng dẫn: mọi liên kết Mở › trỏ tới trang có thật", () => {
    for (const s of HELP) for (const [, href] of s.steps) if (href) expect(routeExists(href.split(/[?#]/)[0]), `${s.id}: ${href}`).toBe(true);
  });
});

describe("Đợt 4 – Việc của tôi tô 3 màu theo hạn (lib/due.ts)", () => {
  it("đếm đỏ quá hạn · vàng hôm nay · xanh còn hạn; việc không có hạn không tính", () => {
    const t = "2026-12-02";
    expect(dueCount([{ due: "2026-12-01" }, { due: "2026-12-02" }, { due: "2026-12-02" }, { due: "2026-12-09" }, { due: null }], t)).toEqual({ red: 1, yellow: 2, green: 1 });
  });
});

describe("Đợt 4 – danh sách phiếu ghi trạng thái theo 5 bước (Tài liệu 12 mục 2.3)", () => {
  it("Đang thử → Chờ trả → Đã trả → Hoàn tất; nháp = Nháp / báo giá", async () => {
    const { db, customerId } = await setupLab();
    const x = await newSample(db, customerId, ["CT-07-01"]);
    const stepOf = async () => (await listRequests(db, { page: 1 })).steps.get(x.rid);
    expect(await stepOf()).toBe(1);
    await enter(db, x.id("CT-07-01"), "tnv");
    await checkAssignments(db, [x.id("CT-07-01")], "tp");
    expect(await stepOf()).toBe(1); // đã kiểm, chưa phát hành – vẫn Đang thử
    const rp = await issueReport(db, x.sid, gd, deps);
    expect(await stepOf()).toBe(2);
    await markReportsSent(db, [rp.id], { via: "email", userId: "tn" });
    expect(await stepOf()).toBe(3);
    await db.insert(payment).values({ requestId: x.rid, amount: 100_000, paidOn: "2026-12-01", method: "tien_mat", createdBy: "tn" });
    expect(await stepOf()).toBe(4);
    const [d] = await db.insert(request).values({ customerId, groupNo: 7, receivedOn: "2026-12-02", createdBy: "tn" }).returning();
    expect((await listRequests(db, { page: 1 })).steps.get(d.id)).toBe(0);
  }, 120_000);
});
