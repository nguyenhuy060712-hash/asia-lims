"use server";

import { inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db/client";
import { appMeta } from "@/db/schema";
import { audit, getCurrentUser } from "@/lib/dal";
import { COMPANY_KEYS } from "@/lib/report-core";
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
