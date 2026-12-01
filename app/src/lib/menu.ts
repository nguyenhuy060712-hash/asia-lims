import type { Permission } from "@/lib/permissions";

/** Quyền xem bàn làm việc phiếu / mẫu (phần thí nghiệm) – dal.ts dùng lại */
export const LAB_VIEW: Permission[] = ["tiep_nhan.tao", "thu_nghiem.nhap", "thu_nghiem.phan_cong", "ket_qua.soat_xet", "ket_qua.duyet", "tai_chinh.cong_no"];

/**
 * Menu theo quy trình (Tài liệu 09 mục 10.1, sửa 28/11/2026):
 * Việc của tôi → 1 Nhận mẫu → 2 Thử nghiệm → 3 Kiểm và duyệt → 4 Trả kết quả và thu tiền → Tra cứu,
 * phần cài đặt dồn vào khối "Quản lý" thu gọn ở dưới.
 * Quy tắc: mục menu là NƠI CHỐN (danh từ); việc tạo mới là nút trong trang; trang con của cùng một bước là THẺ trong trang.
 * Ai không có quyền thì không thấy mục/thẻ đó – quyền vẫn kiểm tra ở máy chủ trong từng trang.
 */
export type NavItem = { href: string; label: string; count?: number; also?: string[] };
export type NavGroup = { title?: string; items: NavItem[]; fold?: boolean };
export type Tab = { href: string; label: string };
type Has = (p: Permission) => boolean;

/** Thẻ trong trang của từng bước (cùng nguồn với menu để không lệch nhau) */
export function stepTabs(step: "thu" | "tra", has: Has): Tab[] {
  if (step === "thu") {
    return [
      { href: "/bang-cong-viec", label: "Bảng công việc" },
      ...(has("thu_nghiem.nhap") || has("thu_nghiem.phan_cong") ? [{ href: "/mau", label: "Giao việc" }] : []),
      ...(has("thu_nghiem.nhap") ? [{ href: "/phien-thu", label: "Mẻ thử" }] : []),
      { href: "/ket-qua", label: "Kết quả" },
      ...(has("thu_nghiem.thue_ngoai") ? [{ href: "/thau-phu", label: "Thuê ngoài" }] : []),
    ];
  }
  return [
    ...(has("tiep_nhan.tao") || has("tai_chinh.cong_no") ? [{ href: "/tra-ket-qua", label: "Chờ trả" }] : []),
    ...(has("tai_chinh.cong_no") ? [{ href: "/cong-no", label: "Công nợ" }] : []),
    ...(has("tiep_nhan.tao") ? [{ href: "/mau-luu", label: "Mẫu lưu" }] : []),
  ];
}

const pick = (tabs: Tab[]): NavItem | null => (tabs.length ? { href: tabs[0].href, label: "", also: tabs.slice(1).map((t) => t.href) } : null);

export function buildMenu(has: Has, nowCount = 0): NavGroup[] {
  const any = (...ps: Permission[]) => ps.some(has);
  const flow: NavItem[] = [];
  // Mỗi vai chỉ thấy bước mình làm (Tiếp nhận: 1, 4 · Thử nghiệm viên: 2 · Trưởng phòng: 1–3 · Kế toán: 4 · Giám đốc: tất cả).
  // Trang vẫn mở được cho người có quyền xem (ví dụ Tiếp nhận xem Bảng công việc qua đường dẫn) – menu chỉ bớt mục không phải việc của mình.
  if (any("tiep_nhan.tao", "thu_nghiem.phan_cong", "ket_qua.duyet")) flow.push({ href: "/tiep-nhan", label: "1 · Nhận mẫu" });
  const thu = any("thu_nghiem.nhap", "thu_nghiem.phan_cong") ? pick(stepTabs("thu", has)) : null;
  if (thu) flow.push({ ...thu, label: "2 · Thử nghiệm" });
  if (any("ket_qua.soat_xet", "ket_qua.duyet")) flow.push({ href: has("ket_qua.soat_xet") ? "/soat-xet" : "/duyet", label: "3 · Kiểm và duyệt", also: ["/soat-xet", "/duyet"] });
  const tra = pick(stepTabs("tra", has));
  if (tra) flow.push({ ...tra, label: "4 · Trả kết quả và thu tiền" });

  const quality: NavItem[] = [
    ...(has("chat_luong.bao_khong_phu_hop") ? [{ href: "/chat-luong/khong-phu-hop", label: "Sự không phù hợp" }] : []),
    ...(has("chat_luong.hau_kiem") ? [{ href: "/chat-luong/hau-kiem", label: "Hậu kiểm" }] : []),
    ...(any("cau_hinh.sua_bang", "ket_qua.duyet") ? [{ href: "/chat-luong/truy-vet", label: "Truy vết" }, { href: "/chat-luong/bao-cao-nam", label: "Báo cáo năm (Sở XD)" }] : []),
  ];
  const tech: NavItem[] = [
    ...(has("cau_hinh.xem") ? [{ href: "/cau-hinh", label: "Cấu hình phép thử" }, { href: "/cau-hinh/xac-minh", label: "Sổ xác minh" }] : []),
    ...(has("danh_muc.thiet_bi.xem") ? [{ href: "/danh-muc/thiet-bi", label: "Thiết bị" }, { href: "/danh-muc/phong", label: "Phòng thử nghiệm" }] : []),
  ];
  const catalog: NavItem[] = [
    ...(has("danh_muc.khach_hang.xem") ? [{ href: "/danh-muc/khach-hang", label: "Khách hàng" }] : []),
    ...(has("danh_muc.chi_tieu.xem") ? [{ href: "/danh-muc/chi-tieu", label: "Chỉ tiêu và giá" }, { href: "/danh-muc/thau-phu", label: "Thầu phụ" }, { href: "/danh-muc/tieu-chuan", label: "Văn bản" }] : []),
  ];
  const admin: NavItem[] = [
    ...(has("he_thong.nguoi_dung") ? [{ href: "/quan-tri/nguoi-dung", label: "Người dùng" }] : []),
    ...(has("he_thong.vai_tro") ? [{ href: "/quan-tri/vai-tro", label: "Vai trò" }] : []),
    ...(has("he_thong.uy_quyen") ? [{ href: "/quan-tri/uy-quyen", label: "Ủy quyền" }] : []),
    ...(has("ket_qua.cap_lam_tron") ? [{ href: "/quan-tri/lam-tron", label: "Làm trọn quy trình" }] : []),
    ...(any("he_thong.nguoi_dung", "ket_qua.duyet") ? [{ href: "/quan-tri/cau-hinh-chung", label: "Cấu hình chung" }] : []),
    ...(has("he_thong.nhat_ky") ? [{ href: "/quan-tri/nhat-ky", label: "Nhật ký" }] : []),
  ];

  const groups: NavGroup[] = [{ items: [{ href: "/viec", label: "Việc của tôi", count: nowCount }] }];
  if (flow.length) groups.push({ title: "Quy trình", items: flow });
  groups.push({ items: [{ href: "/tra-cuu", label: "Tra cứu" }] });
  for (const [title, items] of [["Chất lượng", quality], ["Kỹ thuật", tech], ["Danh mục", catalog], ["Quản trị", admin]] as const) {
    if (items.length) groups.push({ title, items, fold: true });
  }
  return groups;
}
