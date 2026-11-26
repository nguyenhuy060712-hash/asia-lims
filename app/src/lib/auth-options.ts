import type { BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { twoFactor } from "better-auth/plugins/two-factor";
import type { Db } from "@/db/create";
import * as schema from "@/db/schema";
import { createAuthMiddleware, getSessionFromCtx, isAPIError } from "better-auth/api";
import { writeAudit } from "./rbac-core";

const AUDITED_PATHS: Record<string, string> = {
  "/sign-in/email": "dang_nhap",
  "/two-factor/verify-totp": "xac_thuc_2_lop",
  "/two-factor/verify-backup-code": "dung_ma_du_phong",
  "/two-factor/enable": "bat_2_lop_bat_dau",
  "/two-factor/disable": "tat_2_lop",
  "/two-factor/generate-backup-codes": "tao_lai_ma_du_phong",
  "/change-password": "doi_mat_khau",
};

/**
 * Cấu hình đăng nhập (Better Auth) – tách riêng để dùng chung cho ứng dụng, script và công cụ sinh bảng.
 * - Chỉ đăng nhập bằng email + mật khẩu; KHÔNG cho tự đăng ký (quản trị viên tạo tài khoản).
 * - Xác thực 2 lớp bằng ứng dụng tạo mã (TOTP) + mã dự phòng.
 * - Phiên hết hạn sau 12 giờ, gia hạn khi đang dùng; giới hạn số lần thử đăng nhập.
 * - Tài khoản bị khóa (active = false) không tạo được phiên.
 */
export function authOptions(db: Db) {
  return {
    appName: "ASIA LIMS",
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
    },
    user: {
      additionalFields: {
        title: { type: "string", required: false, defaultValue: "" },
        active: { type: "boolean", required: false, defaultValue: true, input: false },
      },
    },
    session: { expiresIn: 60 * 60 * 12, updateAge: 60 * 30 },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 300, max: 10 },
        "/two-factor/verify-totp": { window: 300, max: 10 },
        "/two-factor/verify-backup-code": { window: 300, max: 10 },
      },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session: { userId: string }) => {
            const u = await db.query.user.findFirst({ where: (t, { eq }) => eq(t.id, session.userId) });
            if (u && u.active === false) return false;
            return { data: session };
          },
        },
      },
    },
    hooks: {
      // Đăng xuất: ghi nhật ký TRƯỚC khi phiên bị xóa để biết ai đăng xuất
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/sign-out") return;
        const s = await getSessionFromCtx(ctx).catch(() => null);
        if (s) await writeAudit(db, { actorId: s.user.id, actorName: s.user.name, action: "dang_xuat", entity: "tai_khoan", entityId: s.user.id });
      }),
      // Ghi nhật ký các sự kiện bảo mật quan trọng
      after: createAuthMiddleware(async (ctx) => {
        const action = AUDITED_PATHS[ctx.path];
        if (!action) return;
        const failed = isAPIError(ctx.context.returned);
        const u = ctx.context.newSession?.user ?? ctx.context.session?.user;
        const email = (ctx.body as { email?: string } | undefined)?.email;
        await writeAudit(db, {
          actorId: u?.id ?? null,
          actorName: u?.name ?? email ?? null,
          action: failed ? `${action}_that_bai` : action,
          entity: "tai_khoan",
          entityId: u?.id ?? null,
          ip: ctx.request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
        });
      }),
    },
    plugins: [twoFactor({ issuer: "ASIA LIMS" })],
  } satisfies BetterAuthOptions;
}
