/**
 * BÀN LÀM VIỆC (Tài liệu 09 mục 6.8, 10.3, 11.3, 12): bước của phiếu yêu cầu, nút chính theo thứ tự ưu tiên,
 * nhãn trạng thái việc (màu + ký hiệu + chữ), thanh nhiều đoạn, dòng tóm tắt tiến độ. Hàm thuần – không đọc CSDL.
 */
import { lateState, type PauseInfo } from "./lab-core";

export type Tone = "gray" | "purple" | "blue" | "yellow" | "green" | "orange" | "red";
export type TaskLike = { status: string; pause?: unknown; attempt: number; reviewNote?: string | null; outsourced?: boolean; dueOn: string | null; expectedOn: string | null; priority: string };

/** 4 bước của việc (Tài liệu 12 mục 2.1) – chờ/đang chuẩn bị cũ thuộc Chờ thử */
export const TASK_STEPS = ["Chờ thử", "Có kết quả", "Đã kiểm", "Đã phát hành"] as const;
const TASK_STEP_OF: Record<string, number> = { cho_chuan_bi: 0, dang_chuan_bi: 0, den_han: 0, cho_gui: 0, da_gui: 0, da_nhap: 1, da_soat_xet: 2, da_phat_hanh: 3 };
export const taskStepIndex = (status: string) => TASK_STEP_OF[status] ?? -1;

/** Chú giải ma trận (mục 11.3) – luôn kèm ký hiệu và chữ */
export const LEGEND: { tone: Tone; sym: string; text: string }[] = [
  { tone: "blue", sym: "▲", text: "Chờ thử" }, { tone: "purple", sym: "🚚", text: "Thuê ngoài" },
  { tone: "yellow", sym: "◆", text: "Có kết quả – chờ kiểm" }, { tone: "green", sym: "●", text: "Đã kiểm" }, { tone: "green", sym: "✓", text: "Đã phát hành" },
  { tone: "orange", sym: "⏸", text: "Tạm dừng" }, { tone: "red", sym: "⚠", text: "Thử lại / bị trả lại" }, { tone: "gray", sym: "✕", text: "Đã hủy" },
];

/** Nhãn trạng thái của một việc: tạm dừng và thử lại/bị trả lại được ưu tiên hiển thị */
export function taskView(a: TaskLike, today?: string): { tone: Tone; sym: string; text: string; late: boolean } {
  const late = today ? lateState(a, today) === "do" : false;
  const p = a.pause as PauseInfo | null | undefined;
  if (a.status === "huy") return { tone: "gray", sym: "✕", text: "Đã hủy", late: false };
  if (a.status === "thu_lai") return { tone: "gray", sym: "✕", text: "Lần thử không dùng", late: false };
  if (p) return { tone: "orange", sym: "⏸", text: `Tạm dừng – ${p.label.charAt(0).toLowerCase()}${p.label.slice(1)}`, late };
  if (a.status === "den_han" && a.reviewNote) return { tone: "red", sym: "⚠", text: "Bị trả lại – nhập lại", late };
  if (a.status === "den_han" && a.attempt > 1) return { tone: "red", sym: "⚠", text: `Thử lại lần ${a.attempt}`, late };
  switch (a.status) {
    case "cho_chuan_bi": case "dang_chuan_bi": case "den_han": return { tone: "blue", sym: "▲", text: "Chờ thử", late };
    case "cho_gui": return { tone: "blue", sym: "🚚", text: "Chờ gửi thầu phụ", late };
    case "da_gui": return { tone: "purple", sym: "🚚", text: "Đã gửi thầu phụ", late };
    case "da_nhap": return { tone: "yellow", sym: "◆", text: "Có kết quả – chờ kiểm", late };
    case "da_soat_xet": return { tone: "green", sym: "●", text: "Đã kiểm", late: false };
    case "da_phat_hanh": return { tone: "green", sym: "✓", text: "Đã phát hành", late: false };
    default: return { tone: "gray", sym: "?", text: a.status, late };
  }
}

/** Các đoạn của thanh nhiều đoạn: đếm việc theo nhóm màu (bỏ lần thử không dùng) */
export function segments(list: TaskLike[]) {
  const order: [Tone, string][] = [["green", "Xong"], ["yellow", "Chờ kiểm"], ["blue", "Chờ thử"], ["purple", "Thuê ngoài"], ["gray", "Chờ"], ["orange", "Tạm dừng"], ["red", "Thử lại"]];
  const live = list.filter((a) => a.status !== "huy" && a.status !== "thu_lai");
  return order.map(([tone, label]) => ({ tone, label, count: live.filter((a) => taskView(a).tone === tone).length })).filter((x) => x.count > 0);
}

/* ===================== PHIẾU YÊU CẦU: 6 BƯỚC (mục 6.8) ===================== */
export const REQUEST_STEPS = ["Nháp", "Đã nhận mẫu", "Đang thử", "Chờ phát hành", "Đã phát hành", "Hoàn tất"] as const;
/** Thanh trạng thái của MẪU (Tài liệu 12 mục 2.2): Đang thử → Chờ duyệt → Đã phát hành – suy từ trạng thái mẫu hiện có, không đổi dữ liệu */
export const SAMPLE_STEPS = ["Đang thử", "Chờ duyệt", "Đã phát hành"] as const;
export function sampleStep(status: string): number {
  if (status === "nhap" || status === "huy") return -1;
  if (status === "cho_duyet") return 1;
  if (status === "da_phat_hanh" || status === "da_tra") return 2;
  return 0;
}
export type ReqTask = TaskLike & { started: boolean };
const OPEN = ["cho_chuan_bi", "dang_chuan_bi", "den_han", "da_nhap", "cho_gui", "da_gui"];

/**
 * Bước của phiếu = bước của mẫu chậm nhất: ① Nháp · ② Đã nhận (chưa việc nào bắt đầu) · ③ Đang thử (có việc ①–④)
 * · ④ Chờ phát hành (mọi việc ≥ ⑤) · ⑤ Đã phát hành (còn phiếu chưa trả hoặc còn nợ) · ⑥ Hoàn tất. Phiếu hủy: -1.
 */
export function requestStep(r: { status: string; tasks: ReqTask[]; unsentReports: number; moneyDue: number | null }): number {
  if (r.status === "huy") return -1;
  if (r.status === "nhap") return 0;
  const live = r.tasks.filter((a) => a.status !== "huy" && a.status !== "thu_lai");
  if (!live.length) return 1;
  const open = live.filter((a) => OPEN.includes(a.status));
  if (open.length) return open.some((a) => a.started || !["cho_chuan_bi", "den_han", "cho_gui"].includes(a.status)) || live.length > open.length ? 2 : 1;
  if (live.some((a) => a.status === "da_soat_xet")) return 3;
  return r.unsentReports > 0 || (r.moneyDue ?? 0) > 0 ? 4 : 5;
}

/** Nhãn phụ của phiếu: Gấp · Phát hành một phần · Tạm dừng */
export function requestFlags(r: { priority: string; tasks: TaskLike[] }) {
  const live = r.tasks.filter((a) => a.status !== "huy" && a.status !== "thu_lai");
  const issued = live.filter((a) => a.status === "da_phat_hanh").length;
  return { urgent: r.priority === "gap", partial: issued > 0 && issued < live.length, paused: live.filter((a) => a.pause).length };
}

export type Primary = { key: "nhan" | "duyet" | "tung_phan" | "tra" | "thu"; label: string; href?: string; title?: string };
/**
 * Nút chính theo thứ tự ưu tiên (mục 11.3): Nhận mẫu → Duyệt phát hành (có quyền, có mẫu sẵn sàng) → Phát hành phần đã kiểm
 * → Trả kết quả → Thu tiền → không có nút. Một người kiêm nhiều vai thấy nút theo tổng quyền (O09).
 */
export function primaryFor(d: {
  requestId: string; step: number;
  can: { nhan: boolean; duyet: boolean; tungPhan: boolean; tra: boolean; thu: boolean };
  readySamples: number; partialSamples: number; unsentReports: number; moneyDue: number | null;
}): Primary | null {
  if (d.step === 0) return d.can.nhan ? { key: "nhan", label: "Nhận mẫu" } : null;
  if (d.step < 0) return null;
  if (d.can.duyet && d.readySamples > 0) return { key: "duyet", label: `Duyệt phát hành ${d.readySamples} mẫu`, href: `/duyet?phieu=${d.requestId}` };
  if (d.can.duyet && d.can.tungPhan && d.partialSamples > 0) return { key: "tung_phan", label: "Phát hành phần đã kiểm", href: `/duyet?phieu=${d.requestId}`, title: `${d.partialSamples} mẫu có việc đã kiểm, còn việc chưa xong` };
  if (d.can.tra && d.unsentReports > 0) return { key: "tra", label: "Trả kết quả", href: `/tiep-nhan/${d.requestId}/tra` };
  if (d.can.thu && (d.moneyDue ?? 0) > 0) return { key: "thu", label: "Thu tiền", href: `/tiep-nhan/${d.requestId}?the=tien` };
  return null;
}

/** Dòng tóm tắt: "7/9 việc xong · 1 tạm dừng: chờ khách gửi mẫu · 1 thử lại" */
export function progressSummary(list: (TaskLike & { stages?: unknown })[]) {
  const live = list.filter((a) => a.status !== "huy" && a.status !== "thu_lai");
  if (!live.length) return "";
  const done = live.filter((a) => ["da_nhap", "da_soat_xet", "da_phat_hanh"].includes(a.status)).length;
  const parts = [`${done}/${live.length} việc xong`];
  // Phát hành từng phần (Tài liệu 12 – học "phần giao sau" của Odoo): tự ghi phần còn lại
  const issued = live.filter((a) => a.status === "da_phat_hanh").length;
  if (issued && issued < live.length) parts.push(`đã phát hành ${issued}, còn ${live.length - issued} chỉ tiêu – sẽ ra phiếu bổ sung khi xong`);
  const paused = live.filter((a) => a.pause);
  if (paused.length) parts.push(`${paused.length} tạm dừng: ${[...new Set(paused.map((a) => (a.pause as PauseInfo).label.toLowerCase()))].join(", ")}`);
  const retest = live.filter((a) => a.status === "den_han" && a.attempt > 1 && !a.pause).length;
  if (retest) parts.push(`${retest} thử lại`);
  return parts.join(" · ");
}

/** Số kiểu Việt Nam cho tiền (1.200.000) */
export const vnd = (n: number) => n.toLocaleString("vi-VN");
