import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { auth } from "./auth";
import { getAccess, writeAudit, type Access, type AuditInput } from "./rbac-core";
import type { Permission } from "./permissions";

/**
 * TẦNG TRUY CẬP DỮ LIỆU (DAL): mọi trang/hành động phía máy chủ lấy người dùng & quyền qua đây.
 * Quyền LUÔN được kiểm tra ở máy chủ – ẩn nút trên giao diện chỉ là phụ.
 */
export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  title: string;
  twoFactorEnabled: boolean;
  access: Access;
};

/** Đọc một lần cho mỗi yêu cầu (menu, tên người dùng, trang dùng chung kết quả) */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return null;
  const u = s.user as typeof s.user & { title?: string | null; active?: boolean | null; twoFactorEnabled?: boolean | null };
  if (u.active === false) return null;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    title: u.title ?? "",
    twoFactorEnabled: !!u.twoFactorEnabled,
    access: await getAccess(db, u.id),
  };
});

/** Bắt buộc đăng nhập; vai trò bắt buộc 2 lớp mà chưa bật thì chuyển tới trang Bảo mật */
export async function requireUser(opts: { allowWithout2fa?: boolean } = {}): Promise<CurrentUser> {
  const u = await getCurrentUser();
  if (!u) redirect("/dang-nhap");
  if (!opts.allowWithout2fa && u.access.requires2fa && !u.twoFactorEnabled) redirect("/bao-mat?batbuoc=1");
  return u;
}

export async function requirePermission(p: Permission): Promise<CurrentUser> {
  const u = await requireUser();
  if (!u.access.permissions.has(p)) redirect("/khong-co-quyen");
  return u;
}

/** Trang dùng chung cho nhiều vai: cần ít nhất một trong các quyền */
export async function requireAnyPermission(ps: Permission[]): Promise<CurrentUser> {
  const u = await requireUser();
  if (!ps.some((p) => u.access.permissions.has(p))) redirect("/khong-co-quyen");
  return u;
}

/** Dùng trong Server Action: trả lỗi thay vì chuyển trang */
export async function checkPermission(p: Permission): Promise<{ user: CurrentUser } | { error: string }> {
  const u = await getCurrentUser();
  if (!u) return { error: "Phiên đăng nhập đã hết. Hãy đăng nhập lại." };
  if (u.access.requires2fa && !u.twoFactorEnabled) return { error: "Bạn cần bật xác thực 2 lớp trước." };
  if (!u.access.permissions.has(p)) return { error: "Bạn chưa có quyền thực hiện thao tác này." };
  return { user: u };
}

/** Server Action dùng chung cho nhiều vai (ví dụ ghi chú trên phiếu): cần ít nhất một trong các quyền */
export async function checkAnyPermission(ps: Permission[]): Promise<{ user: CurrentUser } | { error: string }> {
  const u = await getCurrentUser();
  if (!u) return { error: "Phiên đăng nhập đã hết. Hãy đăng nhập lại." };
  if (u.access.requires2fa && !u.twoFactorEnabled) return { error: "Bạn cần bật xác thực 2 lớp trước." };
  if (!ps.some((p) => u.access.permissions.has(p))) return { error: "Bạn chưa có quyền thực hiện thao tác này." };
  return { user: u };
}

/** Quyền xem bàn làm việc phiếu / mẫu (phần thí nghiệm) */
export const LAB_VIEW: Permission[] = ["tiep_nhan.tao", "thu_nghiem.nhap", "thu_nghiem.phan_cong", "ket_qua.soat_xet", "ket_qua.duyet", "tai_chinh.cong_no"];

export async function audit(user: CurrentUser | null, a: Omit<AuditInput, "actorId" | "actorName" | "ip">) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? null;
  await writeAudit(db, { ...a, actorId: user?.id ?? null, actorName: user?.name ?? null, ip });
}
