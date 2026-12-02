/**
 * DANH MỤC QUYỀN – cố định trong phần mềm (Tài liệu 03 mục 9).
 * Vai trò (do quản trị viên cấu hình) là tập hợp các quyền dưới đây.
 * Thêm quyền mới: thêm vào PERMISSIONS + gán cho vai trò mặc định phù hợp + viết kiểm thử.
 */
export const PERMISSIONS = {
  "he_thong.nguoi_dung": { group: "Hệ thống", label: "Quản lý người dùng" },
  "he_thong.vai_tro": { group: "Hệ thống", label: "Quản lý vai trò & phân quyền" },
  "he_thong.uy_quyen": { group: "Hệ thống", label: "Quản lý ủy quyền" },
  "he_thong.nhat_ky": { group: "Hệ thống", label: "Xem nhật ký hệ thống" },

  "danh_muc.khach_hang.xem": { group: "Danh mục", label: "Xem khách hàng" },
  "danh_muc.khach_hang": { group: "Danh mục", label: "Quản lý khách hàng & cài đặt khách" },
  "danh_muc.thiet_bi.xem": { group: "Danh mục", label: "Xem thiết bị, phòng" },
  "danh_muc.thiet_bi": { group: "Danh mục", label: "Quản lý thiết bị, phòng" },
  "danh_muc.chi_tieu.xem": { group: "Danh mục", label: "Xem chỉ tiêu & đơn giá" },
  "danh_muc.chi_tieu": { group: "Danh mục", label: "Quản lý chỉ tiêu & đơn giá danh mục" },

  "tiep_nhan.tao": { group: "Tiếp nhận", label: "Tạo phiếu yêu cầu, khai mẫu" },
  "tiep_nhan.sua_gia": { group: "Tiếp nhận", label: "Sửa đơn giá trên phiếu (trong giới hạn)" },

  "thu_nghiem.phan_cong": { group: "Thử nghiệm", label: "Phân công (điều chỉnh)" },
  "thu_nghiem.nhap": { group: "Thử nghiệm", label: "Nhập kết quả, mẻ thử" },
  "thu_nghiem.moi_truong": { group: "Thử nghiệm", label: "Ghi điều kiện môi trường" },
  "thu_nghiem.thue_ngoai": { group: "Thử nghiệm", label: "Bật/tắt thuê ngoài" },
  "thu_nghiem.tam_dung": { group: "Thử nghiệm", label: "Tạm dừng / tiếp tục việc" },

  "ket_qua.soat_xet": { group: "Kết quả", label: "Kiểm (soát xét)" },
  "ket_qua.duyet": { group: "Kết quả", label: "Duyệt & phát hành phiếu" },
  "ket_qua.ban_thay_the": { group: "Kết quả", label: "Phát hành bản thay thế" },
  "ket_qua.phat_hanh_tung_phan": { group: "Kết quả", label: "Phát hành phiếu từng phần" },
  "ket_qua.cap_lam_tron": { group: "Kết quả", label: "Cấp quyền “Làm trọn quy trình” cho từng người" },
  "ket_qua.cach_kiem": { group: "Kết quả", label: "Đổi cách kiểm A/B (cấu hình chung)" },

  "cau_hinh.xem": { group: "Cấu hình kỹ thuật", label: "Xem cấu hình" },
  "cau_hinh.sua_bang": { group: "Cấu hình kỹ thuật", label: "Sửa bảng (mức yêu cầu, bảng tra, số mẫu)" },
  "cau_hinh.duyet": { group: "Cấu hình kỹ thuật", label: "Duyệt phát hành cấu hình" },

  "tai_chinh.cong_no": { group: "Tài chính", label: "Thu tiền, công nợ" },
  "tai_chinh.gia_thi_truong": { group: "Tài chính", label: "Xem giá tham khảo của đơn vị khác" },
  "chat_luong.bao_khong_phu_hop": { group: "Chất lượng", label: "Báo sự không phù hợp" },
  "chat_luong.hau_kiem": { group: "Chất lượng", label: "Hậu kiểm phiếu tự phát hành" },
} as const;

export type Permission = keyof typeof PERMISSIONS;
export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as Permission[];

export function isPermission(p: string): p is Permission {
  return p in PERMISSIONS;
}

/** Nhóm quyền để hiển thị trên màn hình vai trò */
export function permissionGroups() {
  const groups = new Map<string, { code: Permission; label: string }[]>();
  for (const code of ALL_PERMISSIONS) {
    const { group, label } = PERMISSIONS[code];
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push({ code, label });
  }
  return [...groups.entries()].map(([group, items]) => ({ group, items }));
}

type DefaultRole = { code: string; name: string; description: string; requires2fa: boolean; permissions: Permission[] };

/** Vai trò định nghĩa sẵn (Tài liệu 03 mục 9.2) – quản trị viên sửa được sau khi tạo */
export const DEFAULT_ROLES: DefaultRole[] = [
  {
    code: "quan_tri", name: "Quản trị hệ thống", description: "Quản lý người dùng, vai trò, nhật ký", requires2fa: true,
    permissions: ["he_thong.nguoi_dung", "he_thong.vai_tro", "he_thong.uy_quyen", "he_thong.nhat_ky", "danh_muc.khach_hang", "danh_muc.khach_hang.xem", "danh_muc.thiet_bi", "danh_muc.thiet_bi.xem", "danh_muc.chi_tieu", "danh_muc.chi_tieu.xem", "chat_luong.bao_khong_phu_hop"],
  },
  {
    code: "giam_doc", name: "Giám đốc", description: "Duyệt phát hành phiếu, duyệt cấu hình", requires2fa: true,
    permissions: ["he_thong.uy_quyen", "he_thong.nhat_ky", "danh_muc.khach_hang", "danh_muc.khach_hang.xem", "danh_muc.thiet_bi", "danh_muc.thiet_bi.xem", "danh_muc.chi_tieu", "danh_muc.chi_tieu.xem", "tiep_nhan.tao", "tiep_nhan.sua_gia", "thu_nghiem.phan_cong", "thu_nghiem.thue_ngoai", "ket_qua.soat_xet", "ket_qua.duyet", "ket_qua.ban_thay_the", "cau_hinh.xem", "cau_hinh.duyet", "tai_chinh.cong_no", "tai_chinh.gia_thi_truong", "chat_luong.bao_khong_phu_hop", "thu_nghiem.tam_dung", "ket_qua.phat_hanh_tung_phan", "ket_qua.cap_lam_tron", "ket_qua.cach_kiem", "chat_luong.hau_kiem"],
  },
  {
    code: "truong_phong", name: "Trưởng phòng", description: "Phân công, kiểm", requires2fa: true,
    permissions: ["danh_muc.khach_hang", "danh_muc.khach_hang.xem", "danh_muc.thiet_bi", "danh_muc.thiet_bi.xem", "danh_muc.chi_tieu.xem", "tiep_nhan.tao", "thu_nghiem.phan_cong", "thu_nghiem.nhap", "thu_nghiem.moi_truong", "thu_nghiem.thue_ngoai", "ket_qua.soat_xet", "cau_hinh.xem", "chat_luong.bao_khong_phu_hop", "thu_nghiem.tam_dung"],
  },
  {
    code: "thu_nghiem_vien", name: "Thử nghiệm viên", description: "Nhập số liệu thử nghiệm của mình", requires2fa: false,
    permissions: ["danh_muc.thiet_bi.xem", "thu_nghiem.nhap", "thu_nghiem.moi_truong", "chat_luong.bao_khong_phu_hop"],
  },
  {
    code: "tiep_nhan", name: "Tiếp nhận mẫu", description: "Tạo phiếu yêu cầu, nhận mẫu, trả kết quả", requires2fa: false,
    permissions: ["danh_muc.khach_hang", "danh_muc.khach_hang.xem", "danh_muc.chi_tieu.xem", "tiep_nhan.tao", "tiep_nhan.sua_gia", "tai_chinh.cong_no", "chat_luong.bao_khong_phu_hop", "thu_nghiem.tam_dung"],
  },
  {
    code: "ke_toan", name: "Kế toán", description: "Đơn giá, thu tiền, công nợ", requires2fa: false,
    permissions: ["danh_muc.khach_hang", "danh_muc.khach_hang.xem", "danh_muc.chi_tieu", "danh_muc.chi_tieu.xem", "tiep_nhan.sua_gia", "tai_chinh.cong_no", "tai_chinh.gia_thi_truong"],
  },
  {
    code: "ql_ky_thuat", name: "Quản lý kỹ thuật", description: "Cấu hình phép thử, xác minh tiêu chuẩn", requires2fa: false,
    permissions: ["danh_muc.thiet_bi", "danh_muc.thiet_bi.xem", "danh_muc.chi_tieu.xem", "thu_nghiem.thue_ngoai", "cau_hinh.xem", "cau_hinh.sua_bang", "chat_luong.bao_khong_phu_hop", "thu_nghiem.tam_dung", "chat_luong.hau_kiem"],
  },
  {
    code: "chi_xem", name: "Chỉ xem", description: "Xem danh mục", requires2fa: false,
    permissions: ["danh_muc.khach_hang.xem", "danh_muc.thiet_bi.xem", "danh_muc.chi_tieu.xem"],
  },
];

/** Ai được mở PDF phiếu kết quả: tiếp nhận, người kiểm, người duyệt, kế toán và người hậu kiểm (phải xem phiếu mới hậu kiểm được) */
export const canOpenReport = (p: ReadonlySet<Permission>) => (["tiep_nhan.tao", "ket_qua.soat_xet", "ket_qua.duyet", "tai_chinh.cong_no", "chat_luong.hau_kiem"] as const).some((x) => p.has(x));
/** Ai được mở biên bản thử nghiệm (số đo gốc) */
export const canOpenMinutes = (p: ReadonlySet<Permission>) => (["thu_nghiem.nhap", "ket_qua.soat_xet", "ket_qua.duyet", "cau_hinh.xem"] as const).some((x) => p.has(x));
