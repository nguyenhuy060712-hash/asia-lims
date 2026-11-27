"use server";

import { inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db/client";
import { appMeta } from "@/db/schema";
import { audit, getCurrentUser } from "@/lib/dal";
import { COMPANY_KEYS, LOGO_KEY, SIGN_PRINT_KEY, signatureKey } from "@/lib/report-core";
import { storeFile } from "@/lib/files";
import type { ActionResult } from "@/components/action-form";

export async function saveSettingsAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const u = await getCurrentUser();
  if (!u) return { error: "Phiên đăng nhập đã hết." };
  const p = u.access.permissions;
  if (!p.has("he_thong.nguoi_dung") && !p.has("ket_qua.duyet")) return { error: "Bạn chưa có quyền thực hiện thao tác này." };
  if (u.access.requires2fa && !u.twoFactorEnabled) return { error: "Bạn cần bật xác thực 2 lớp trước." };
  const vals: Record<string, string> = {};
  for (const k of Object.keys(COMPANY_KEYS)) vals[k] = String(fd.get(k) ?? "").trim().slice(0, 2000);
  if (!vals.cong_ty_ten) return { error: "Nhập tên công ty." };
  const days = String(fd.get("ngay_nghi") ?? "").split(/[\s,;]+/).filter(Boolean);
  const bad = days.filter((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(Date.parse(d)));
  if (bad.length) return { error: `Ngày không hợp lệ: ${bad.slice(0, 3).join(", ")} (dạng 2027-01-01).` };
  vals.ngay_nghi = [...new Set(days)].sort().join("\n");
  if (p.has("ket_qua.duyet")) vals[SIGN_PRINT_KEY] = fd.get(SIGN_PRINT_KEY) === "on" ? "1" : "0";
  if (p.has("ket_qua.duyet") && fd.get("gioi_han_sua_gia_pct") != null) {
    const n = Number(String(fd.get("gioi_han_sua_gia_pct")).replace(",", "."));
    if (!Number.isFinite(n) || n < 0 || n > 100) return { error: "Giới hạn sửa giá phải từ 0 đến 100 %." };
    vals.gioi_han_sua_gia_pct = String(n);
  }
  const before = await db.select().from(appMeta).where(inArray(appMeta.key, Object.keys(vals)));
  for (const [key, value] of Object.entries(vals)) await db.insert(appMeta).values({ key, value }).onConflictDoUpdate({ target: appMeta.key, set: { value } });
  await audit(u, { action: "cau_hinh_chung", entity: "he_thong", before: Object.fromEntries(before.map((b) => [b.key, b.value])), after: vals });
  refresh();
  return { ok: "Đã lưu cấu hình chung." };
}

/* ===== Ảnh logo công ty & chữ ký (A6) ===== */
const MAX_IMG = 1024 * 1024;
/** Chỉ nhận PNG/JPEG thật (kiểm tra chữ ký tệp, không tin phần mở rộng) */
function imageKind(buf: Buffer): ".png" | ".jpg" | null {
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return ".png";
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return ".jpg";
  return null;
}
async function readImage(fd: FormData): Promise<{ buf: Buffer; ext: ".png" | ".jpg" } | { error: string }> {
  const f = fd.get("file");
  if (!(f instanceof File) || !f.size) return { error: "Chọn tệp ảnh." };
  if (f.size > MAX_IMG) return { error: "Ảnh quá 1 MB – thu nhỏ rồi tải lại." };
  const buf = Buffer.from(await f.arrayBuffer());
  const ext = imageKind(buf);
  if (!ext) return { error: "Chỉ nhận ảnh PNG hoặc JPG." };
  return { buf, ext };
}

export async function uploadLogoAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const u = await getCurrentUser();
  if (!u) return { error: "Phiên đăng nhập đã hết." };
  const p = u.access.permissions;
  if (!p.has("he_thong.nguoi_dung") && !p.has("ket_qua.duyet")) return { error: "Bạn chưa có quyền thực hiện thao tác này." };
  const img = await readImage(fd);
  if ("error" in img) return img;
  const st = await storeFile(["cong-ty"], img.ext, img.buf);
  await db.insert(appMeta).values({ key: LOGO_KEY, value: st.path }).onConflictDoUpdate({ target: appMeta.key, set: { value: st.path } });
  await audit(u, { action: "doi_logo", entity: "he_thong", after: { sha256: st.sha256 } });
  refresh();
  return { ok: "Đã lưu logo – áp dụng cho phiếu phát hành từ bây giờ." };
}

/** Mỗi người tự tải ảnh chữ ký của mình (chỉ in khi Giám đốc bật “In ảnh chữ ký”) */
export async function uploadSignatureAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const u = await getCurrentUser();
  if (!u) return { error: "Phiên đăng nhập đã hết." };
  const img = await readImage(fd);
  if ("error" in img) return img;
  const st = await storeFile(["chu-ky", u.id], img.ext, img.buf);
  await db.insert(appMeta).values({ key: signatureKey(u.id), value: st.path }).onConflictDoUpdate({ target: appMeta.key, set: { value: st.path } });
  await audit(u, { action: "doi_chu_ky", entity: "nguoi_dung", entityId: u.id, after: { sha256: st.sha256 } });
  refresh();
  return { ok: "Đã lưu ảnh chữ ký." };
}
