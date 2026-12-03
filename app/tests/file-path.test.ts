import { describe, expect, it } from "vitest";
import path from "node:path";
import { resolveStored } from "../src/lib/file-path";

describe("Đường dẫn tệp khi chuyển máy", () => {
  const root = path.resolve("kho-tep"), want = path.join(root, "phieu-ket-qua", "KQ1", "a.pdf");
  it("tương đối, tuyệt đối trong kho, và đường dẫn của máy cũ (Windows, VPS) đều về đúng kho hiện tại", () => {
    for (const p of ["phieu-ket-qua/KQ1/a.pdf", want, "D:\\May cu\\.lims-files\\phieu-ket-qua\\KQ1\\a.pdf", "/files/phieu-ket-qua/KQ1/a.pdf"]) expect(resolveStored(root, p), p).toBe(want);
  });
  it("không cho thoát khỏi kho", () => {
    for (const p of ["../.env.local", "C:\\Windows\\win.ini", "/etc/passwd", "/files/../../.env.local", "D:\\a\\.lims-files\\..\\..\\b"]) expect(() => resolveStored(root, p), p).toThrow();
  });
});
