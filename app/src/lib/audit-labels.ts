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
  tao_khach_hang: "Tạo khách hàng",
  sua_khach_hang: "Sửa khách hàng / cài đặt khách",
  them_nguoi_lien_he: "Thêm người liên hệ",
  xoa_nguoi_lien_he: "Xóa người liên hệ",
  sua_chi_tieu: "Sửa chỉ tiêu",
  doi_don_gia: "Đổi đơn giá",
  tao_phong: "Thêm phòng",
  sua_phong: "Sửa phòng",
  tao_thiet_bi: "Thêm thiết bị",
  sua_thiet_bi: "Sửa thiết bị",
  ghi_hieu_chuan: "Ghi hồ sơ hiệu chuẩn",
  them_van_ban: "Thêm văn bản theo dõi",
  sua_van_ban: "Sửa văn bản theo dõi",
  them_thau_phu: "Thêm nhà thầu phụ",
  sua_thau_phu: "Sửa nhà thầu phụ",
  them_chung_chi: "Thêm chứng chỉ nhân viên",
  xoa_chung_chi: "Xóa chứng chỉ nhân viên",
  sua_cau_hinh: "Sửa cấu hình (bản nháp)",
  trinh_cau_hinh: "Trình duyệt cấu hình",
  duyet_cau_hinh: "Duyệt phát hành cấu hình",
  tra_lai_cau_hinh: "Trả lại cấu hình",
  xac_minh: "Cập nhật sổ xác minh",
};

export function actionLabel(code: string) {
  return LABELS[code] ?? code;
}

export function isFailure(code: string) {
  return code.endsWith("_that_bai");
}
