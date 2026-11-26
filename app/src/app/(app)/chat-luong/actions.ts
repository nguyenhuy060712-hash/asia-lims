"use server";

import { desc, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db/client";
import { nonconformity } from "@/db/schema";
import { audit, checkPermission } from "@/lib/dal";
import type { ActionResult } from "@/components/action-form";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function reportNcAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("chat_luong.bao_khong_phu_hop");
  if ("error" in c) return c;
  const title = s(fd, "title"), description = s(fd, "description");
  if (!title || !description) return { error: "Ghi tiêu đề và mô tả." };
  let related: Record<string, unknown> = {};
  try { related = s(fd, "related") ? JSON.parse(s(fd, "related")) : {}; } catch { related = {}; }
  const last = (await db.select({ no: nonconformity.no }).from(nonconformity).orderBy(desc(nonconformity.no)).limit(1))[0]?.no ?? 0;
  const data = { no: last + 1, title: title.slice(0, 200), description: description.slice(0, 4000), source: ["bao_cao", "truy_vet", "khieu_nai"].includes(s(fd, "source")) ? s(fd, "source") : "bao_cao", related, reportedBy: c.user.id };
  await db.insert(nonconformity).values(data);
  await audit(c.user, { action: "bao_khong_phu_hop", entity: "khong_phu_hop", entityId: String(data.no), after: data });
  refresh();
  return { ok: `Đã ghi sự không phù hợp số ${data.no}.` };
}

export async function decideNcAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const c = await checkPermission("ket_qua.duyet");
  if ("error" in c) return c;
  const nc = await db.query.nonconformity.findFirst({ where: eq(nonconformity.id, s(fd, "id")) });
  if (!nc) return { error: "Không tìm thấy." };
  const decision = s(fd, "decision");
  if (!["khong_anh_huong", "ban_thay_the", "bao_khach", "khac"].includes(decision)) return { error: "Chọn quyết định." };
  const action = s(fd, "action");
  if (!action) return { error: "Ghi hành động khắc phục." };
  const data = { decision, action: action.slice(0, 4000), status: "da_xu_ly", decidedBy: c.user.id, decidedAt: new Date() };
  await db.update(nonconformity).set(data).where(eq(nonconformity.id, nc.id));
  await audit(c.user, { action: "xu_ly_khong_phu_hop", entity: "khong_phu_hop", entityId: String(nc.no), before: nc, after: data });
  refresh();
  return { ok: "Đã ghi quyết định." };
}
