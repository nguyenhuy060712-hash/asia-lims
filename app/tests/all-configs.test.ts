import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { lintForm, runCases } from "../src/engine/run";
import type { FormSpec, LookupTable, RequirementSet } from "../src/engine/types";
import { runSamplingCases, type SamplingSpec } from "../src/engine/sampling";

/** Mọi biểu mẫu trong cau-hinh/ phải sạch lỗi và khớp toàn bộ ca kiểm tra (số liệu Excel ASIA) */
const root = join(__dirname, "..", "cau-hinh");
const load = <T,>(dir: string) => readdirSync(join(root, dir)).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(root, dir, f), "utf8")) as T);
const forms = load<FormSpec>("bieu-mau");
const reqs = new Map(load<RequirementSet>("muc-yeu-cau").map((r) => [r.code, r]));
const tables = Object.fromEntries(load<LookupTable>("bang-tra").map((t) => [t.code, t]));

describe("Toàn bộ cấu hình trong thư mục cau-hinh", () => {
  it("mã không trùng", () => {
    expect(new Set(forms.map((f) => f.code)).size).toBe(forms.length);
  });
  for (const f of forms) {
    describe(`${f.code} – ${f.name}`, () => {
      it("không có lỗi cấu hình", () => {
        expect(lintForm(f, tables)).toEqual([]);
        if (f.requirementSet) expect(reqs.has(f.requirementSet), `thiếu bộ mức yêu cầu ${f.requirementSet}`).toBe(true);
      });
      for (const c of runCases(f, { requirements: f.requirementSet ? reqs.get(f.requirementSet) : null, tables }))
        it(`ca: ${c.name}`, () => expect(c.diffs).toEqual([]));
    });
  }
});

describe("Số mẫu cần nhận", () => {
  for (const sp of load<SamplingSpec>("so-mau"))
    for (const c of runSamplingCases(sp)) it(`${sp.code}: ${c.name}`, () => expect(c.diffs).toEqual([]));
});
