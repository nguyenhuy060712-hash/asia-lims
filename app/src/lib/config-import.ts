import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { and, desc, eq } from "drizzle-orm";
import type { Db } from "@/db/create";
import { configVersion } from "@/db/schema";
import { KIND_DIR, contentHash, type ConfigKind } from "./config-core";

/**
 * Nạp tệp cấu hình trong thư mục cau-hinh/ thành BẢN NHÁP (không bao giờ tự phát hành).
 * Chạy lại an toàn: tệp không đổi thì bỏ qua; tệp đổi nội dung → tạo phiên bản nháp mới.
 */
export async function importConfigFiles(db: Db, root = join(process.cwd(), "cau-hinh")) {
  let added = 0;
  for (const kind of Object.keys(KIND_DIR) as ConfigKind[]) {
    const dir = join(root, KIND_DIR[kind]);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
      const content = JSON.parse(readFileSync(join(dir, f), "utf8")) as { code: string; name: string; version?: number };
      // So nội dung KHÔNG kể số phiên bản (phần mềm tự đánh số phiên bản khi nạp)
      const body = (x: unknown) => contentHash({ ...(x as object), version: 0 });
      const existing = await db.select().from(configVersion).where(and(eq(configVersion.kind, kind), eq(configVersion.code, content.code))).orderBy(desc(configVersion.version));
      if (existing.some((e) => body(e.content) === body(content))) continue;
      const note = `Nạp từ tệp cau-hinh/${KIND_DIR[kind]}/${f}`;
      // Đang có bản nháp nạp từ tệp chưa trình → cập nhật luôn bản nháp đó, không đẻ thêm phiên bản
      const draft = existing.find((e) => e.status === "nhap" && e.changeNote === note);
      if (draft) {
        const c2 = { ...content, version: draft.version };
        await db.update(configVersion).set({ content: c2, hash: contentHash(c2), name: content.name }).where(eq(configVersion.id, draft.id));
        added++;
        continue;
      }
      const version = Math.max(content.version ?? 1, (existing[0]?.version ?? 0) + 1);
      await db.insert(configVersion).values({ kind, code: content.code, version, name: content.name, status: "nhap", content: { ...content, version }, hash: contentHash({ ...content, version }), changeNote: note });
      added++;
    }
  }
  return added;
}
