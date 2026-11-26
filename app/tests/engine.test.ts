import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Dec, FormulaError, evalExpr, roundStep } from "../src/engine/expr";
import { lintForm, runCases, runForm } from "../src/engine/run";
import type { FormSpec, LookupTable, RequirementSet } from "../src/engine/types";

const load = <T,>(p: string) => JSON.parse(readFileSync(join(__dirname, "..", "cau-hinh", p), "utf8")) as T;
const nen = load<FormSpec>("bieu-mau/gach-dat-set-nen.json");
const hut = load<FormSpec>("bieu-mau/gach-dat-set-hut-nuoc.json");
const yc = load<RequirementSet>("muc-yeu-cau/gach-dat-set.json");
const num = (e: string, scope: Record<string, unknown> = {}, tables: Record<string, LookupTable> = {}) =>
  (evalExpr(e, { scope: Object.assign(Object.create(null), scope), tables }) as InstanceType<typeof Dec>).toString();

describe("Bộ đánh giá công thức an toàn", () => {
  it("tính đúng số thập phân (không sai số dấu phẩy động)", () => {
    expect(num("0.1 + 0.2")).toBe("0.3");
    expect(num("(a * b + c * d) / 2", { a: new Dec(105), b: new Dec(95), c: new Dec(105), d: new Dec(95) })).toBe("9975");
    expect(num("2 ^ 10")).toBe("1024");
  });
  it("hàm tiếng Việt", () => {
    const x = [1, 2, 3, 4, 10].map((v) => new Dec(v));
    expect(num("TRUNG_BINH(x)", { x })).toBe("4");
    expect(num("NHO_NHAT(x)", { x })).toBe("1");
    expect(num("TRUNG_VI(x)", { x })).toBe("3");
    expect(num("LAM_TRON(7.65, 0.1)")).toBe("7.7");
    expect(num("NEU(3 > 2, 1, 0)")).toBe("1");
  });
  it("làm tròn kiểu nửa lên, theo bước bất kỳ", () => {
    expect(roundStep(new Dec("8.15"), 0.1).toString()).toBe("8.2");
    expect(roundStep(new Dec("8.149999"), 0.1).toString()).toBe("8.1");
    expect(roundStep(new Dec("12.3"), 0.5).toString()).toBe("12.5");
    expect(roundStep(new Dec("1234"), 5).toString()).toBe("1235");
  });
  it("tra bảng hai chiều có nội suy", () => {
    const t: LookupTable = { code: "T", version: 1, name: "t", kind: "2d", xLabel: "x", yLabel: "y", xs: [0, 10], ys: [0, 10], values: [[0, 10], [10, 20]], verification: [] };
    expect(num("NOI_SUY_2D(T, 5, 5)", {}, { T: t })).toBe("10");
  });
  it("từ chối mọi thứ ngoài danh sách cho phép", () => {
    for (const bad of ["import({})", "f(x) = 1", "a = 2", "createUnit('x')", "evaluate('1')", "x.constructor", "[1,2]", "{a:1}", "eval('1')", "1:3"])
      expect(() => evalExpr(bad, { scope: Object.create(null), tables: {} }), bad).toThrow(FormulaError);
    expect(() => evalExpr("constructor", { scope: {}, tables: {} })).toThrow(FormulaError);
    expect(() => evalExpr("x".repeat(700), { scope: {}, tables: {} })).toThrow(FormulaError);
  });
});

describe("Nén gạch – số liệu Excel mẫu 67", () => {
  it("cấu hình không có lỗi", () => {
    expect(lintForm(nen)).toEqual([]);
    expect(lintForm(hut)).toEqual([]);
  });
  it("tính từng viên, kết quả, so mác 7,5", () => {
    const c = nen.cases[0];
    const out = runForm(nen, { sample: c.sample, inputs: c.inputs }, { requirements: yc });
    expect(out.complete).toBe(true);
    expect(out.rows.S.map(Number)).toEqual([9975, 9964, 9682, 9785, 9765]);
    expect(out.rows.R.map((x) => Number(x).toFixed(2))).toEqual(["7.92", "8.35", "7.65", "9.19", "7.66"]);
    expect(out.results.map((r) => r.published)).toEqual(["8,2", "7,6"]);
    expect(out.checks.map((c) => [c.print, c.pass])).toEqual([["≥ 7,5 MPa", true], ["≥ 5 MPa", true]]);
    expect(out.pass).toBe(true);
  });
  it("mọi ca kiểm tra của cấu hình đều khớp", () => {
    for (const r of [...runCases(nen, { requirements: yc }), ...runCases(hut, { requirements: yc })]) expect(r.diffs, r.name).toEqual([]);
  });
  it("thiếu số đo → chưa tính, không báo lỗi", () => {
    const out = runForm(nen, { sample: { mac: 7.5 }, inputs: { a1: [105], b1: [95] } }, { requirements: yc });
    expect(out.complete).toBe(false);
    expect(out.results).toEqual([]);
    expect(out.errors).toEqual([]);
  });
  it("gõ nhầm đơn vị → cờ chặn K01", () => {
    const c = nen.cases[0];
    const out = runForm(nen, { sample: c.sample, inputs: { ...c.inputs, P: [78960, 83.21, 74.02, 89.88, 74.81] } });
    expect(out.flags.some((f) => f.code === "K01" && f.level === "chan" && f.row === 0)).toBe(true);
  });
  it("mác không có trong bảng → không tự kết luận", () => {
    const c = nen.cases[0];
    const out = runForm(nen, { sample: { mac: 9 }, inputs: c.inputs }, { requirements: yc });
    expect(out.pass).toBeNull();
    expect(out.checks[0].reason).toMatch(/Không có mức yêu cầu/);
  });
});
