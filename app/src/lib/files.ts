import "server-only";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * KHO TỆP (ảnh phiếu giấy, PDF phiếu kết quả…) – thư mục FILES_DIR, NGOÀI thư mục app, được sao lưu cùng CSDL.
 * Tên tệp do phần mềm đặt (không dùng tên người dùng gửi) để tránh ghi đè/thoát thư mục.
 */
export function filesRoot() {
  return path.resolve(/* turbopackIgnore: true */ process.env.FILES_DIR ?? "../.lims-files");
}

export async function storeFile(subdir: string[], ext: string, buf: Buffer) {
  const safe = subdir.map((s) => s.replace(/[^A-Za-z0-9._-]/g, "_"));
  const sha = createHash("sha256").update(buf).digest("hex");
  const dir = path.join(/* turbopackIgnore: true */ filesRoot(), ...safe);
  await mkdir(dir, { recursive: true });
  const file = path.join(/* turbopackIgnore: true */ dir, `${Date.now()}-${sha.slice(0, 12)}${ext}`);
  await writeFile(file, buf);
  return { path: file, sha256: sha };
}

/** Đọc tệp – chỉ trong kho, chặn đường dẫn thoát ra ngoài */
export async function readStored(p: string) {
  const root = filesRoot();
  const abs = path.resolve(/* turbopackIgnore: true */ p);
  if (!abs.startsWith(root + path.sep)) throw new Error("Đường dẫn tệp không hợp lệ");
  return readFile(abs);
}
