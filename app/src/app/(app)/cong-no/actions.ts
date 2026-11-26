"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db/client";
import { payment, request } from "@/db/schema";
import { audit, checkPermission } from "@/lib/dal";
import { todayVN } from "@/lib/catalog-core";
import type { ActionResult } from "@/components/action-form";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Ghi thu tiền. Không sửa/xóa phiếu thu – ghi sai thì ghi khoản điều chỉnh âm có lý do. */
export async function addPaymentAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("tai_chinh.cong_no");
  if ("error" in c) return c;
  const r = await db.query.request.findFirst({ where: eq(request.id, s(fd, "requestId")) });
  if (!r || r.status !== "da_tiep_nhan") return { error: "Chỉ ghi thu cho phiếu đã tiếp nhận." };
  const raw = s(fd, "amount").replace(/[.\s,đ]/g, "");
  if (!/^-?\d+$/.test(raw) || Number(raw) === 0) return { error: "Số tiền không hợp lệ (ví dụ 1.400.000; điều chỉnh giảm ghi số âm)." };
  const amount = Number(raw);
  const note = s(fd, "note") || null;
  if (amount < 0 && !note) return { error: "Khoản điều chỉnh âm phải ghi lý do." };
  const paidOn = s(fd, "paidOn") || todayVN();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paidOn)) return { error: "Ngày thu không hợp lệ." };
  const method = ["chuyen_khoan", "tien_mat", "khac"].includes(s(fd, "method")) ? s(fd, "method") : "chuyen_khoan";
  const data = { requestId: r.id, amount, paidOn, method, note, createdBy: c.user.id };
  await db.insert(payment).values(data);
  await audit(c.user, { action: "thu_tien", entity: "phieu_yc", entityId: r.id, after: data, reason: note });
  refresh();
  return { ok: "Đã ghi thu tiền." };
}
