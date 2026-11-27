import "server-only";
/** Tải tệp lên (ghi chú, tạm dừng, thẻ Tệp) – không phải Server Action (không gọi thẳng từ trình duyệt) */
import { db } from "@/db/client";
import { attachment } from "@/db/schema";
import { audit, type CurrentUser } from "./dal";
import { storeFile } from "./files";
import { LabError } from "./lab-core";
import type { NoteEntity } from "./activity-core";

const MAX_FILE = 10 * 1024 * 1024;
const OK_MIME: Record<string, string> = {
  "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/heic": ".heic", "application/pdf": ".pdf",
  "message/rfc822": ".eml", "application/vnd.ms-outlook": ".msg", "text/plain": ".txt",
  "application/msword": ".doc", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "application/vnd.ms-excel": ".xls", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
};
const EXT_MIME: Record<string, string> = { ".eml": "message/rfc822", ".msg": "application/vnd.ms-outlook" };

/** Lưu tệp người dùng tải lên vào thư mục tệp (ngoài app) + bảng attachment. Không có tệp → null. */
export async function saveUpload(fd: FormData, entity: NoteEntity, entityId: string, u: CurrentUser): Promise<string | null> {
  const f = fd.get("file");
  if (!(f instanceof File) || !f.size) return null;
  if (f.size > MAX_FILE) throw new LabError("Tệp quá 10 MB.");
  const ext0 = (f.name.match(/\.[a-z0-9]{1,5}$/i)?.[0] ?? "").toLowerCase();
  const mime = OK_MIME[f.type] ? f.type : EXT_MIME[ext0] ?? f.type;
  if (!OK_MIME[mime]) throw new LabError("Chỉ nhận ảnh, PDF, email (.eml/.msg), Word, Excel, văn bản.");
  const buf = Buffer.from(await f.arrayBuffer());
  const { path, sha256 } = await storeFile(["trao-doi", entity, entityId], OK_MIME[mime], buf);
  const [row] = await db.insert(attachment).values({ entity, entityId, name: f.name.slice(0, 200), mime, size: f.size, path, sha256, uploadedBy: u.id }).returning({ id: attachment.id });
  await audit(u, { action: "tai_tep", entity: entity === "request" ? "phieu_yc" : "mau", entityId, after: { ten: f.name, kichThuoc: f.size, sha256 } });
  return row.id;
}

