// Dọn bản nháp cấu hình trùng nội dung do lỗi nạp lặp (chỉ xóa bản NHÁP chưa ai dùng, giữ bản sớm nhất)
import "./env";
import { createDb } from "../src/db/create";
import { assignment, configVersion } from "../src/db/schema";
import { contentHash } from "../src/lib/config-core";
import { eq, or } from "drizzle-orm";
const db = createDb(process.env.DATABASE_URL!);
const rows = (await db.select().from(configVersion)).sort((a, b) => a.version - b.version);
const seen = new Map<string, string>();
let n = 0;
for (const r of rows) {
  const k = `${r.kind}|${r.code}|${contentHash({ ...(r.content as object), version: 0 })}`;
  if (!seen.has(k)) { seen.set(k, r.id); continue; }
  if (r.status !== "nhap") continue;
  const used = await db.select({ id: assignment.id }).from(assignment).where(or(eq(assignment.formConfigId, r.id), eq(assignment.requirementConfigId, r.id))).limit(1);
  if (used.length) continue;
  await db.delete(configVersion).where(eq(configVersion.id, r.id));
  n++;
}
console.log(`Đã xóa ${n} bản nháp trùng.`);
process.exit(0);
