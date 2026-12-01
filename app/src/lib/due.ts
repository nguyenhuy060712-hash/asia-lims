/**
 * QUY ƯỚC 3 MÀU HẠN (Tài liệu 12 mục 3 ⑦ – học Odoo): đỏ = quá hạn · vàng = hạn hôm nay · xanh = còn hạn.
 * Dùng ở MỌI chỗ hiện hạn (phiếu, mẫu, chỉ tiêu, Việc của tôi) để mọi người đọc cùng một cách.
 * Việc đã xong / đã hủy / đang tạm dừng thì không tô màu (trả null).
 */
export type DueKind = "qua_han" | "hom_nay" | "con_han";
export const DUE_VIEW: Record<DueKind, { tone: "red" | "yellow" | "green"; sym: string; text: string }> = {
  qua_han: { tone: "red", sym: "!", text: "quá hạn" },
  hom_nay: { tone: "yellow", sym: "◷", text: "hôm nay" },
  con_han: { tone: "green", sym: "◷", text: "còn hạn" },
};

export function dueKind(due: string | null | undefined, today: string, open = true): DueKind | null {
  if (!due || !open) return null;
  return due < today ? "qua_han" : due === today ? "hom_nay" : "con_han";
}

/** Đổi cách gọi cũ của lab-core (xanh/cam/do) sang quy ước mới */
export const fromLate = (l: "xanh" | "cam" | "do" | null): DueKind | null => (l === "do" ? "qua_han" : l === "cam" ? "hom_nay" : l === "xanh" ? "con_han" : null);
