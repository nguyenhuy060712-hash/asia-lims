/** Đợt 2 – 2.2 Nhật ký và trao đổi (ghi chú, nhắc tên, tệp) dùng cho phiếu và mẫu */
import { beforeAll, describe, expect, it } from "vitest";
import type { Db } from "../src/db/create";
import { attachment, auditLog } from "../src/db/schema";
import { addNote, filesOf, markMentionsRead, timeline, unreadMentions } from "../src/lib/activity-core";
import { newSample, setupLab } from "./dot1-fixture";

let db: Db;
let cust = "";
beforeAll(async () => {
  ({ db, customerId: cust } = await setupLab());
}, 120_000);

describe("2.2 Nhật ký và trao đổi", () => {
  it("lưu ghi chú, đọc lại trên phiếu theo thời gian, gồm cả nhật ký phần mềm và ghi chú trên mẫu", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    await db.insert(auditLog).values({ action: "xac_nhan_tiep_nhan", entity: "phieu_yc", entityId: x.rid, actorName: "TN", at: new Date(Date.now() - 60_000) });
    await addNote(db, { entity: "request", entityId: x.rid, body: "Khách gọi hỏi tiến độ", userId: "tn" });
    await addNote(db, { entity: "sample", entityId: x.sid, body: "Viên 3 sứt góc", userId: "tnv" });
    const t = await timeline(db, "request", x.rid);
    expect(t.map((i) => i.kind)).toEqual(["note", "note", "log"]);
    expect(t[0].kind === "note" && t[0].body).toBe("Viên 3 sứt góc");
    // Nhật ký của mẫu chỉ có ghi chú của mẫu
    const ts = await timeline(db, "sample", x.sid);
    expect(ts.filter((i) => i.kind === "note")).toHaveLength(1);
  });

  it("không cho ghi chú rỗng, quá dài hoặc hồ sơ không tồn tại", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    await expect(addNote(db, { entity: "request", entityId: x.rid, body: "  ", userId: "tn" })).rejects.toThrow(/nội dung/);
    await expect(addNote(db, { entity: "request", entityId: x.rid, body: "a".repeat(2001), userId: "tn" })).rejects.toThrow(/quá dài/);
    await expect(addNote(db, { entity: "sample", entityId: "khong-co", body: "x", userId: "tn" })).rejects.toThrow(/Không tìm thấy/);
  });

  it("nhắc tên: người được nhắc thấy trong chuông, mở hồ sơ thì hết; không tự báo cho mình", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    const n = await addNote(db, { entity: "sample", entityId: x.sid, body: "Lan kiểm tra giúp viên 3", mentions: ["tnv", "tn"], userId: "tn" });
    expect(n.kind).toBe("nhan");
    expect(n.mentions).toEqual(["tnv"]); // bỏ chính người viết
    expect(await unreadMentions(db, "tn")).toHaveLength(0);
    const un = await unreadMentions(db, "tnv");
    expect(un.some((m) => m.href === `/mau/${x.sid}` && m.requestId === x.rid)).toBe(true);
    // Mở bàn làm việc của phiếu = đã xem tin trên các mẫu của phiếu
    expect(await markMentionsRead(db, "tnv", "request", x.rid)).toBeGreaterThan(0);
    expect((await unreadMentions(db, "tnv")).filter((m) => m.requestId === x.rid)).toHaveLength(0);
    await expect(addNote(db, { entity: "sample", entityId: x.sid, body: "x", mentions: ["khong-ai"], userId: "tn" })).rejects.toThrow(/không tồn tại/);
  });

  it("tệp đính kèm: hiện trong thẻ Tệp của phiếu (gồm tệp của mẫu) và trong nhật ký", async () => {
    const x = await newSample(db, cust, ["CT-07-02"]);
    const [f1] = await db.insert(attachment).values({ entity: "request", entityId: x.rid, name: "email-khach.pdf", mime: "application/pdf", size: 1200, path: "/x/1", sha256: "a", uploadedBy: "tn" }).returning();
    await db.insert(attachment).values({ entity: "sample", entityId: x.sid, name: "anh-mau.jpg", mime: "image/jpeg", size: 900, path: "/x/2", sha256: "b", uploadedBy: "tnv" });
    await addNote(db, { entity: "request", entityId: x.rid, body: "", attachmentId: f1.id, userId: "tn" });
    expect((await filesOf(db, "request", x.rid)).map((r) => r.f.name).sort()).toEqual(["anh-mau.jpg", "email-khach.pdf"]);
    const t = await timeline(db, "request", x.rid);
    expect(t.some((i) => i.kind === "note" && i.attachment?.name === "email-khach.pdf")).toBe(true);
    expect(t.some((i) => i.kind === "file" && i.name === "anh-mau.jpg")).toBe(true);
    expect(t.filter((i) => i.kind === "file" && i.name === "email-khach.pdf")).toHaveLength(0); // không lặp
  });
});
