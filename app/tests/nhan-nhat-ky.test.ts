import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { ENTITY_LABELS, actionLabel } from "../src/lib/audit-labels";

/** Mọi mã thao tác / đối tượng ghi vào nhật ký phải có chữ tiếng Việt (không hiện mã máy cho người dùng) */
const files = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : /\.tsx?$/.test(f) ? [join(d, f)] : []));

describe("Nhãn tiếng Việt của nhật ký", () => {
  const actions = new Set<string>(), entities = new Set<string>();
  for (const f of files(join(__dirname, "..", "src"))) {
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(/\baction: ?([^{};\n]*?), ?entity: ?("[a-z0-9_]+")?/g)) {
      // biểu thức có điều kiện: chỉ lấy hai nhánh kết quả, bỏ phần so sánh
      const expr = m[1].includes("?") ? m[1].slice(m[1].indexOf("?")) : m[1];
      for (const x of expr.matchAll(/"([a-z0-9_]+)"/g)) if (x[1].includes("_")) actions.add(x[1]);
      if (m[2]) entities.add(m[2].slice(1, -1));
    }
  }
  it("quét được các thao tác", () => expect(actions.size).toBeGreaterThan(60));
  it("mọi thao tác có nhãn", () => expect([...actions].filter((a) => actionLabel(a) === a)).toEqual([]));
  it("mọi đối tượng có nhãn", () => expect([...entities].filter((e) => !ENTITY_LABELS[e])).toEqual([]));
});
