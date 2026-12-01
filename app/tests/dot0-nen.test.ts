/** Tài liệu 12 – Đợt 0 (nền): quy ước 3 màu hạn, thanh trạng thái của mẫu, bộ lọc đã lưu của từng người */
import { beforeAll, describe, expect, it } from "vitest";
import type { Db } from "../src/db/create";
import { DUE_VIEW, dueKind, fromLate } from "../src/lib/due";
import { SAMPLE_STEPS, sampleStep } from "../src/lib/workbench-core";
import { FilterError, SAVED_MAX, cleanQuery, deleteFilter, listSaved, saveFilter } from "../src/lib/list-core";
import { setupLab } from "./dot1-fixture";

describe("Quy ước 3 màu hạn (học Odoo)", () => {
  it("đỏ quá hạn · vàng hôm nay · xanh còn hạn; việc đã xong/không có hạn thì không tô", () => {
    expect(dueKind("2026-11-30", "2026-12-01")).toBe("qua_han");
    expect(dueKind("2026-12-01", "2026-12-01")).toBe("hom_nay");
    expect(dueKind("2026-12-05", "2026-12-01")).toBe("con_han");
    expect(dueKind("2026-11-30", "2026-12-01", false)).toBeNull();
    expect(dueKind(null, "2026-12-01")).toBeNull();
    expect([DUE_VIEW.qua_han.tone, DUE_VIEW.hom_nay.tone, DUE_VIEW.con_han.tone]).toEqual(["red", "yellow", "green"]);
    expect([fromLate("do"), fromLate("cam"), fromLate("xanh"), fromLate(null)]).toEqual(["qua_han", "hom_nay", "con_han", null]);
  });
});

describe("Thanh trạng thái của mẫu: Đang thử → Chờ duyệt → Đã phát hành (suy từ trạng thái hiện có)", () => {
  it("mỗi trạng thái mẫu cũ rơi đúng một bước", () => {
    expect(SAMPLE_STEPS).toEqual(["Đang thử", "Chờ duyệt", "Đã phát hành"]);
    // Phát hành một phần: phần còn lại vẫn đang thử (Đợt 2)
    for (const s of ["da_tiep_nhan", "dang_thuc_hien", "cho_soat_xet", "tam_dung", "phat_hanh_mot_phan"]) expect(sampleStep(s), s).toBe(0);
    for (const s of ["cho_duyet"]) expect(sampleStep(s), s).toBe(1);
    for (const s of ["da_phat_hanh", "da_tra"]) expect(sampleStep(s), s).toBe(2);
    for (const s of ["nhap", "huy"]) expect(sampleStep(s), s).toBe(-1);
  });
});

describe("Bộ lọc đã lưu (học Odoo “Yêu thích”)", () => {
  let db: Db;
  beforeAll(async () => { ({ db } = await setupLab()); }, 120_000);

  it("chuỗi lọc gọn: chỉ khóa cho phép, bỏ trống và số trang, thứ tự cố định", () => {
    expect(cleanQuery({ q: " gạch ", loc: "no", trang: "3", x: "1" }, ["q", "loc"])).toBe("loc=no&q=g%E1%BA%A1ch");
    expect(cleanQuery({ q: "", loc: undefined }, ["q", "loc"])).toBe("");
  });

  it("lưu, trùng chuỗi lọc thì đổi tên (không tạo bản thứ hai), mỗi người chỉ thấy và xóa bộ lọc của mình", async () => {
    const a = await saveFilter(db, { userId: "tn", list: "phieu", name: "Còn nợ", query: "loc=no" });
    expect(a.renamed).toBe(false);
    const b = await saveFilter(db, { userId: "tn", list: "phieu", name: "Khách còn nợ", query: "loc=no" });
    expect(b.renamed).toBe(true);
    expect((await listSaved(db, "tn", "phieu")).map((x) => x.name)).toEqual(["Khách còn nợ"]);
    expect(await listSaved(db, "tp", "phieu")).toEqual([]);
    expect(await deleteFilter(db, "tp", a.row.id)).toBeNull(); // người khác không xóa được
    expect((await deleteFilter(db, "tn", a.row.id))?.id).toBe(a.row.id);
    expect(await listSaved(db, "tn", "phieu")).toEqual([]);
  });

  it("từ chối: không tên, không có gì để lưu, danh sách lạ, quá số lượng", async () => {
    await expect(saveFilter(db, { userId: "tn", list: "phieu", name: " ", query: "loc=no" })).rejects.toBeInstanceOf(FilterError);
    await expect(saveFilter(db, { userId: "tn", list: "phieu", name: "X", query: "" })).rejects.toBeInstanceOf(FilterError);
    await expect(saveFilter(db, { userId: "tn", list: "khac", name: "X", query: "q=1" })).rejects.toBeInstanceOf(FilterError);
    for (let i = 0; i < SAVED_MAX; i++) await saveFilter(db, { userId: "tnv", list: "phieu", name: `B${i}`, query: `q=${i}` });
    await expect(saveFilter(db, { userId: "tnv", list: "phieu", name: "Thừa", query: "q=thua" })).rejects.toThrow(/tối đa/);
  });
});
