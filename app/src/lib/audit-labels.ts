/** Nhãn tiếng Việt cho mã hành động trong nhật ký */
const LABELS: Record<string, string> = {
  dang_nhap: "Đăng nhập",
  dang_nhap_that_bai: "Đăng nhập thất bại",
  dang_xuat: "Đăng xuất",
  xac_thuc_2_lop: "Xác thực 2 lớp",
  xac_thuc_2_lop_that_bai: "Xác thực 2 lớp thất bại",
  dung_ma_du_phong: "Dùng mã dự phòng",
  dung_ma_du_phong_that_bai: "Mã dự phòng sai",
  bat_2_lop_bat_dau: "Bắt đầu bật 2 lớp",
  tat_2_lop: "Tắt xác thực 2 lớp",
  tao_lai_ma_du_phong: "Tạo lại mã dự phòng",
  doi_mat_khau: "Đổi mật khẩu",
  doi_mat_khau_that_bai: "Đổi mật khẩu thất bại",
  tao_nguoi_dung: "Tạo người dùng",
  sua_nguoi_dung: "Sửa người dùng / vai trò",
  khoa_nguoi_dung: "Khóa tài khoản",
  mo_khoa_nguoi_dung: "Mở khóa tài khoản",
  dat_lai_mat_khau: "Đặt lại mật khẩu",
  tao_vai_tro: "Tạo vai trò",
  sua_vai_tro: "Sửa vai trò / quyền",
  xoa_vai_tro: "Xóa vai trò",
  tao_uy_quyen: "Tạo ủy quyền",
  thu_hoi_uy_quyen: "Thu hồi ủy quyền",
};

export function actionLabel(code: string) {
  return LABELS[code] ?? code;
}

export function isFailure(code: string) {
  return code.endsWith("_that_bai");
}
