"use server";
/**
 * Bảng công việc (M6): thả thẻ sang cột khác. Máy chủ KIỂM LẠI điều kiện (moveCheck) rồi gọi đúng lõi đã có:
 * bắt đầu/kết thúc chuẩn bị (lab-core), tiếp tục (workflow-core), kiểm (report-core). Tạm dừng và nhập kết quả cần nhập thêm
 * → trả về đường dẫn mở hộp thoại tạm dừng / màn hình nhập (mẻ thử tự tạo). Mọi thay đổi ghi audit().
 */
import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db/client";
import { assignment } from "@/db/schema";
import { audit, getCurrentUser } from "@/lib/dal";
import { LabError, finishStage, startStage } from "@/lib/lab-core";
import { checkAssignments } from "@/lib/report-core";
import { resumeAssignments } from "@/lib/workflow-core";
import { NeedSetup, openBatch } from "@/lib/batch-core";
import { BOARD_COLS, moveCheck, type ColKey } from "@/lib/board-core";

export type MoveResult = { ok?: string; error?: string; href?: string };

export async function moveCardAction(id: string, to: string, back: string): Promise<MoveResult> {
  const u = await getCurrentUser();
  if (!u) return { error: "Phiên đăng nhập đã hết – đăng nhập lại." };
  if (!BOARD_COLS.some((c) => c.key === to)) return { error: "Cột không hợp lệ." };
  const a = await db.query.assignment.findFirst({ where: eq(assignment.id, String(id)) });
  if (!a) return { error: "Không tìm thấy việc." };
  const chk = moveCheck(a, to as ColKey, { userId: u.id, perms: u.access.permissions });
  if (!chk.ok) return { error: chk.reason };
  const safeBack = back.startsWith("/bang-cong-viec") ? back : "/bang-cong-viec";
  try {
    switch (chk.op) {
      case "start_stage": {
        const st = await startStage(db, a.id);
        await audit(u, { action: "bat_dau_cong_doan", entity: "chi_dinh_thu", entityId: a.id, after: { congDoan: st.name, tu: "bang_cong_viec" } });
        refresh();
        return { ok: `Đã bắt đầu “${st.name}”.` };
      }
      case "finish_stage":
        await finishStage(db, a.id, u.name, null);
        await audit(u, { action: "xong_cong_doan", entity: "chi_dinh_thu", entityId: a.id, after: { tu: "bang_cong_viec" } });
        refresh();
        return { ok: "Đã xong chuẩn bị – việc tới hạn thử." };
      case "check":
        await checkAssignments(db, [a.id], u.id);
        await audit(u, { action: "kiem_viec", entity: "chi_dinh_thu", entityId: a.id, after: { cach: "keo_tha" } });
        refresh();
        return { ok: "Đã kiểm." };
      case "resume": {
        const r = await resumeAssignments(db, [a.id], u.id, { canApproveRetest: u.access.permissions.has("thu_nghiem.phan_cong") });
        await audit(u, { action: "tiep_tuc", entity: "chi_dinh_thu", entityId: a.id, after: { soNgayDung: r.resumed[0]?.days ?? 0, tu: "bang_cong_viec" } });
        refresh();
        return { ok: `Đã tiếp tục${r.resumed[0]?.days ? ` – hạn lùi ${r.resumed[0].days} ngày làm việc` : ""}.${r.warnings.length ? " ⚠ " + r.warnings.join(" ") : ""}` };
      }
      case "pause": {
        const sep = safeBack.includes("?") ? "&" : "?";
        return { href: `${safeBack}${sep}mo=tam-dung&viec=${a.id}` };
      }
      case "open_entry":
        try {
          const r = await openBatch(db, { ids: [a.id], userId: u.id, userName: u.name });
          if (!r.reused) await audit(u, { action: "mo_phien_thu", entity: "phien_thu", entityId: r.id, after: { code: r.code, soViec: 1, tuDien: r.auto || undefined } });
          return { href: `/phien-thu/${r.id}` };
        } catch (e) {
          if (e instanceof NeedSetup) return { href: `/phien-thu/moi?viec=${a.id}&vi-sao=${encodeURIComponent(e.message)}` };
          throw e;
        }
    }
  } catch (e) {
    if (e instanceof LabError) return { error: e.message };
    throw e;
  }
}
