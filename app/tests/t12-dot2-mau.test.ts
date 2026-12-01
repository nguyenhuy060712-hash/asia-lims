/** Tài liệu 12 – Đợt 2 (tầng mẫu): 3 bước hiển thị, phần còn lại sau phát hành từng phần, hậu kiểm ở Việc của tôi, bỏ Mẫu lưu */
import { beforeAll, describe, expect, it } from "vitest";
import type { Db } from "../src/db/create";
import { report } from "../src/db/schema";
import { getAccess } from "../src/lib/rbac-core";
import { SAMPLE_STATUS, todayVN } from "../src/lib/lab-core";
import { SAMPLE_STEPS, progressSummary, sampleStep } from "../src/lib/workbench-core";
import { myWork } from "../src/lib/mywork-core";
import { buildMenu, stepTabs } from "../src/lib/menu";
import nextConfig from "../next.config";
import { newSample, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
beforeAll(async () => { ({ db, customerId: cust } = await setupLab()); }, 120_000);
const me = async (id: string) => ({ id, perms: (await getAccess(db, id)).permissions });

describe("Tầng mẫu: Đang thử → Chờ duyệt → Đã phát hành", () => {
  it("chữ trạng thái mẫu khớp 3 bước của thanh trạng thái", () => {
    for (const [k, label] of Object.entries(SAMPLE_STATUS)) {
      const st = sampleStep(k);
      if (st >= 0) expect(label.startsWith(SAMPLE_STEPS[st]), `${k}: ${label}`).toBe(true);
    }
  });

  it("phát hành từng phần: dòng tóm tắt tự ghi phần còn lại sẽ ra phiếu bổ sung", () => {
    const t = (status: string) => ({ status, attempt: 1, dueOn: null, expectedOn: null, priority: "thuong" });
    expect(progressSummary([t("da_phat_hanh"), t("da_phat_hanh"), t("den_han")])).toMatch(/đã phát hành 2, còn 1 chỉ tiêu – sẽ ra phiếu bổ sung/);
    expect(progressSummary([t("da_phat_hanh"), t("da_phat_hanh")])).not.toMatch(/phiếu bổ sung/);
  });

  it("hậu kiểm nằm ở Chờ tôi của người có quyền hậu kiểm (không phải người tự phát hành); quá hạn được đếm riêng", async () => {
    const x = await newSample(db, cust, ["CT-07-01"]);
    const base = { sampleId: x.sid, approvedBy: "solo", approverTitle: "GIÁM ĐỐC", snapshot: {}, pdfPath: "x.pdf", sha256: "0", selfIssued: true, postReview: "cho" };
    await db.insert(report).values([{ ...base, no: "KQ26-T12-1", verifyToken: "t12a", postReviewDue: "2000-01-01" }, { ...base, no: "KQ26-T12-2", verifyToken: "t12b", postReviewDue: "2999-01-01" }]);
    const gd = await myWork(db, await me("gd"), todayVN());
    expect(gd.postReview?.wait).toBeGreaterThanOrEqual(2);
    expect(gd.postReview?.late).toBeGreaterThanOrEqual(1);
    expect((await myWork(db, await me("tnv"), todayVN())).postReview).toBeNull(); // không có quyền hậu kiểm
  });

  it("bỏ Mẫu lưu: không còn trong menu/thẻ, đường dẫn cũ chuyển về Chờ trả", async () => {
    const hrefs = [...buildMenu(() => true).flatMap((g) => g.items.map((i) => i.href)), ...stepTabs("tra", () => true).map((t) => t.href)];
    expect(hrefs).not.toContain("/mau-luu");
    const r = await nextConfig.redirects!();
    expect(r.find((x) => x.source === "/mau-luu")?.destination).toBe("/tra-ket-qua");
  });
});
