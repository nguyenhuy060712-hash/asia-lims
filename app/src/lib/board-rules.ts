/**
 * QUY TẮC BẢNG CÔNG VIỆC (M6) – hàm thuần, không đọc CSDL: dùng cả ở trình duyệt (bật thẻ về ngay) và máy chủ (kiểm lại).
 */
import type { Permission } from "./permissions";
import type { PauseInfo } from "./lab-core";

export const BOARD_COLS = [
  { key: "cho_chuan_bi", label: "Chờ chuẩn bị", sym: "○", tone: "gray" },
  { key: "dang_chuan_bi", label: "Đang chuẩn bị", sym: "◐", tone: "purple" },
  { key: "den_han", label: "Tới hạn thử", sym: "▲", tone: "blue" },
  { key: "da_nhap", label: "Có kết quả (chờ kiểm)", sym: "◆", tone: "yellow" },
  { key: "da_soat_xet", label: "Đã kiểm (chờ phát hành)", sym: "●", tone: "green" },
  { key: "thue_ngoai", label: "Thuê ngoài", sym: "🚚", tone: "blue" },
  { key: "tam_dung", label: "Tạm dừng", sym: "⏸", tone: "orange" },
] as const;
export type ColKey = (typeof BOARD_COLS)[number]["key"];
export const COL_LIMIT = 50;
export const STEP_COLS: ColKey[] = ["cho_chuan_bi", "dang_chuan_bi", "den_han", "da_nhap", "da_soat_xet"];

type St = { name: string; hours?: number; days?: number; startedAt?: string | null; doneAt?: string | null };
export type CardLike = { status: string; pause?: unknown; outsourced?: boolean; stages?: unknown; enteredBy?: string | null };

/** Cột của một việc: tạm dừng ưu tiên, rồi thuê ngoài, rồi bước chính */
export function columnOf(a: CardLike): ColKey | null {
  if (a.pause) return "tam_dung";
  if (a.outsourced || a.status === "cho_gui" || a.status === "da_gui") return a.status === "da_nhap" || a.status === "da_soat_xet" ? (a.status as ColKey) : "thue_ngoai";
  return (STEP_COLS as string[]).includes(a.status) ? (a.status as ColKey) : null;
}
const colLabel = (k: ColKey) => BOARD_COLS.find((c) => c.key === k)!.label;

/** Thao tác máy chủ sẽ làm khi thả thẻ */
export type MoveOp = "start_stage" | "finish_stage" | "open_entry" | "check" | "pause" | "resume";
export type MoveCheck = { ok: true; op: MoveOp } | { ok: false; reason: string };

/**
 * Kiểm điều kiện kéo thả (hàm thuần, dùng cả ở trình duyệt để bật thẻ về ngay và ở máy chủ để kiểm lại).
 * "pause" và "open_entry" cần nhập thêm → mở hộp thoại tạm dừng / màn hình nhập kết quả thay vì đổi ngay.
 */
export function moveCheck(a: CardLike, to: ColKey, ctx: { userId: string; perms: Set<Permission> | Set<string>; now?: Date }): MoveCheck {
  const has = (p: Permission) => (ctx.perms as Set<string>).has(p);
  const from = columnOf(a);
  if (!from) return { ok: false, reason: "Việc này không còn trên bảng (đã phát hành hoặc đã hủy)." };
  if (from === to) return { ok: false, reason: "Thẻ đã ở cột này." };
  const p = a.pause as PauseInfo | null | undefined;
  if (from === "tam_dung") {
    const back = columnOf({ ...a, pause: null });
    if (to !== back) return { ok: false, reason: `Việc đang tạm dừng (${p?.label ?? "chờ"}) – kéo về cột “${back ? colLabel(back) : "cũ"}” để tiếp tục đúng bước trước khi dừng.` };
    if (!has("thu_nghiem.tam_dung")) return { ok: false, reason: "Bạn không có quyền tạm dừng/tiếp tục việc." };
    if (p?.code === "cho_dong_y_thu_lai" && !has("thu_nghiem.phan_cong")) return { ok: false, reason: "Thử thêm lần vượt giới hạn cần Trưởng phòng đồng ý." };
    return { ok: true, op: "resume" };
  }
  if (to === "tam_dung") {
    if (from === "da_nhap" || from === "da_soat_xet") return { ok: false, reason: "Việc đã có kết quả – không tạm dừng được. Muốn làm lại thì dùng “Trả lại” hoặc “Yêu cầu thử lại” ở Kiểm." };
    if (!has("thu_nghiem.tam_dung")) return { ok: false, reason: "Bạn không có quyền tạm dừng việc." };
    return { ok: true, op: "pause" };
  }
  if (to === "thue_ngoai") return { ok: false, reason: "Chuyển sang thuê ngoài làm ở phiếu yêu cầu (bật “Thuê ngoài” cho chỉ tiêu), không kéo trên bảng." };
  if (from === "thue_ngoai") return { ok: false, reason: "Việc thuê ngoài: gửi và nhận kết quả ở trang Thuê ngoài (ghi biên bản giao nhận) – không kéo trên bảng." };
  const fi = STEP_COLS.indexOf(from), ti = STEP_COLS.indexOf(to);
  if (ti < fi) {
    if (from === "da_soat_xet") return { ok: false, reason: "Kéo lùi = Bỏ kiểm, cần lý do – mở Kiểm và duyệt để bỏ kiểm." };
    if (from === "da_nhap") return { ok: false, reason: "Kéo lùi = Trả lại người thử, cần lý do – mở Kiểm và duyệt để trả lại." };
    return { ok: false, reason: "Không kéo lùi công đoạn chuẩn bị – mở việc để xem lại." };
  }
  const prep = ((a.stages ?? []) as St[]).slice(0, -1);
  const cur = prep.find((s) => s.startedAt && !s.doneAt);
  const next = prep.find((s) => !s.doneAt);
  if (to === "dang_chuan_bi") {
    if (from !== "cho_chuan_bi") return { ok: false, reason: "Chỉ kéo sang bước kế tiếp." };
    if (!has("thu_nghiem.nhap")) return { ok: false, reason: "Bạn không có quyền thử nghiệm." };
    if (!next) return { ok: false, reason: "Phép thử này không có công đoạn chuẩn bị." };
    return { ok: true, op: "start_stage" };
  }
  if (to === "den_han") {
    if (from === "cho_chuan_bi") return { ok: false, reason: next ? `Chưa bắt đầu “${next.name}” – kéo sang “Đang chuẩn bị” trước.` : "Chỉ kéo sang bước kế tiếp." };
    if (!has("thu_nghiem.nhap")) return { ok: false, reason: "Bạn không có quyền thử nghiệm." };
    if (!cur) return { ok: false, reason: "Không có công đoạn nào đang chạy." };
    const need = ((cur.hours ?? 0) + (cur.days ?? 0) * 24) * 3600_000;
    const elapsed = (ctx.now ?? new Date()).getTime() - new Date(cur.startedAt!).getTime();
    if (need && elapsed < need) {
      const left = Math.ceil((need - elapsed) / 3600_000);
      return { ok: false, reason: `“${cur.name}” còn khoảng ${left} giờ mới đủ thời gian quy định. Kết thúc sớm cần ghi lý do (sai lệch phương pháp) – mở việc để ghi.` };
    }
    if (prep.filter((s) => !s.doneAt).length > 1) return { ok: false, reason: `Còn công đoạn sau “${cur.name}” – mở việc để kết thúc “${cur.name}” rồi bắt đầu công đoạn tiếp.` };
    return { ok: true, op: "finish_stage" };
  }
  if (to === "da_nhap") {
    if (from !== "den_han") return { ok: false, reason: from === "cho_chuan_bi" || from === "dang_chuan_bi" ? "Chưa tới hạn thử – xong công đoạn chuẩn bị trước." : "Chỉ kéo sang bước kế tiếp." };
    if (!has("thu_nghiem.nhap")) return { ok: false, reason: "Bạn không có quyền nhập kết quả." };
    return { ok: true, op: "open_entry" };
  }
  if (to === "da_soat_xet") {
    if (from !== "da_nhap") return { ok: false, reason: "Chưa có kết quả – nhập kết quả trước (kéo sang “Có kết quả”)." };
    if (!has("ket_qua.soat_xet")) return { ok: false, reason: "Bạn không có quyền kiểm." };
    if (a.enteredBy === ctx.userId) return { ok: false, reason: "Bạn tự thử việc này – cần người khác kiểm (bốn mắt), hoặc dùng “Tự kiểm và phát hành” nếu có quyền Làm trọn quy trình." };
    return { ok: true, op: "check" };
  }
  return { ok: false, reason: "Chỉ kéo sang bước kế tiếp." };
}

