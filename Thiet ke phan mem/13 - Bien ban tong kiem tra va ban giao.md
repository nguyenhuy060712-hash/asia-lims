# Tài liệu 13 – BIÊN BẢN TỔNG KIỂM TRA VÀ BÀN GIAO

Ngày kiểm tra: 02–03/12/2026 · Người kiểm tra: Claude Code (kiểm tra kỹ thuật) · Phần nghiệm thu với người dùng ASIA: **chưa làm** (mục 6).

## 1. Kết luận
| Mục đích sử dụng | Kết luận |
|---|---|
| Cho khách hàng vào xem, chạy thử, đào tạo | ✅ **Sẵn sàng** trên máy này |
| Chạy song song với cách làm cũ 2 tuần | 🟡 Được, sau khi có máy chủ (VPS) và tài khoản thật cho nhân viên |
| Phát hành phiếu kết quả chính thức cho khách | 🔴 **Chưa được** – xem mục 5 |

## 2. Cách mở phần mềm để xem
1. Mở cửa sổ lệnh tại thư mục `app`, chạy `npm run start` (bản chạy chính thức đã dựng sẵn; sau khi sửa code phải `npm run build` lại).
2. Trình duyệt: `http://localhost:3000`.
3. Đăng nhập bằng tài khoản demo `demo.<vai trò>@asia.local` – mật khẩu chung ở dòng `DEMO_PASSWORD` trong `app/scripts/seed-demo.ts`.

| Vai | Email |
|---|---|
| Xem mọi màn hình | demo.toan_quyen@asia.local |
| Tiếp nhận | demo.tiep_nhan@asia.local |
| Thử nghiệm viên | demo.thu_nghiem_vien@asia.local |
| Trưởng phòng (kiểm) | demo.truong_phong@asia.local |
| Giám đốc (duyệt) | demo.giam_doc@asia.local |
| Kế toán | demo.ke_toan@asia.local |
| Quản lý kỹ thuật | demo.ql_ky_thuat@asia.local |
| Quản trị · Chỉ xem | demo.quan_tri@… · demo.chi_xem@… |

⚠ Khi phần mềm đang chạy, máy khác cùng mạng nội bộ cũng mở được. Tài khoản demo dùng chung một mật khẩu và đang **tắt xác thực 2 lớp** → chỉ bật khi trình diễn, trong mạng tin cậy; không mở ra internet.

## 3. Dữ liệu mẫu: các trường hợp có sẵn để xem
Dữ liệu cũ (1 khách, 13 phiếu, 10 mẫu, 4 phiếu kết quả) **giữ nguyên**: đã so từng bản ghi ở 12 bảng trước và sau khi nạp – 0 mất, 0 đổi. Thêm 4 khách, 23 phiếu, 28 mẫu, 8 phiếu kết quả; tên khách đều ghi “(ví dụ)”.

| Muốn xem | Phiếu |
|---|---|
| Phiếu nháp – in báo giá | nháp · Ban quản lý dự án Cầu Mới |
| Giá chờ Giám đốc duyệt | nháp · Nhà máy Gạch Đồng Tâm Việt |
| Phiếu hủy có lý do | 00007.26 |
| Một lần nhận 3 nhóm: cát · đá · gạch bê tông | 00008 · 00009 · 00010 |
| Keo dán gạch, ống nhựa – đã kiểm, **bị chặn phát hành** vì căn cứ chưa xác minh | 00011 · 00012 |
| Máy tự yêu cầu thử lại (số đo lệch) | 00013 |
| Quá hạn · Hạn hôm nay · Gấp | 00014 · 00015 · 00016 |
| Tạm dừng thiếu vật tư · Bị trả lại · Không thử được | 00017 · 00018 · 00019 |
| Thuê ngoài: chờ gửi, đã gửi, đã nhận | 00020 |
| Hủy một mẫu trong phiếu | 00021 |
| Chờ Giám đốc duyệt, duyệt được ngay | 00022 |
| Phiếu có số đo chi tiết: 1 mẫu đạt, 1 không đạt, thu đủ (Hoàn tất) | 00023 |
| Đã phát hành, chờ trả | 00024 |
| Từng phần → bổ sung -B1, còn nợ một nửa | 00025 |
| Từng phần, còn chỉ tiêu đang thử | 00026 |
| Bản thay thế -R1, chưa thu tiền | 00027 |
| Chất lượng: cân quá hạn hiệu chuẩn, tủ sấy sắp tới hạn, sự không phù hợp | Quản lý › Kỹ thuật, Chất lượng |

- Nạp bằng `npm run seed:mau` (chạy lại không nhân đôi; tự từ chối trên máy chủ thật).
- Số đo lấy từ ca kiểm tra của từng biểu mẫu (số liệu Excel cũ của ASIA). Bê tông, thép dùng số ví dụ nhập trực tiếp.
- Biểu mẫu hút nước gạch được tài khoản **demo** duyệt để có phiếu minh họa. Đó không phải xác minh thật của QLKT. Sổ xác minh V01–V23 không bị sửa.
- **Không dùng cơ sở dữ liệu này làm dữ liệu chính thức**: số phiếu, nhật ký và duyệt demo không xóa được. Khi dùng thật, cài mới trên máy chủ (cơ sở dữ liệu trống); bản này giữ để trình diễn và đào tạo.

## 4. Đã kiểm tra những gì
| Hạng mục | Kết quả |
|---|---|
| Kiểm thử tự động | **303/303 đạt** trên bản cuối `7350fa1` (chạy lại toàn bộ 03/12/2026) |
| Kiểm kiểu · quy ước · bản dựng | Đạt |
| Quét trang trên bản chạy chính thức, 9 vai | khoảng 4.500 địa chỉ (mỗi loại trang mở vài bản ghi đại diện): không trang nào sập; 2 loại liên kết bấm vào bị từ chối – đã sửa |
| Quyền | Chưa đăng nhập: không trang/tệp nào trả dữ liệu. Chỉ xem, Thử nghiệm viên bị chặn ở công nợ, duyệt, người dùng, nhật ký |
| Chống dò mật khẩu | Đăng nhập dồn dập bị chặn đúng |
| Phiếu PDF, báo giá, mã QR | PDF đạt/không đạt/thay thế đọc bằng mắt; QR đúng cho phiếu hiệu lực, bổ sung, đã bị thay thế |
| Sao lưu – khôi phục | Sao lưu, diễn tập và **khôi phục thật** đạt: 12 bảng khớp từng bản ghi, PDF khớp mã băm |
| Giao diện từng vai | Theo yêu cầu người dùng, chỉ xem bằng mắt vai Toàn quyền và Giám đốc (Edge, khổ máy tính): không lỗi trình duyệt, không tràn ngang. Vai khác, chế độ tối, điện thoại thật và in tem **chưa xem lại** ở đợt này |
| Tốc độ với 24.000 mẫu | **Đạt**: 20/20 phép đo dưới 1 giây, chậm nhất 784 ms (Việc của tôi – Giám đốc). Đo 03/12/2026, máy cắm sạc, cơ sở dữ liệu thử; lên máy chủ thật cần đo lại |

### Lỗi tìm thấy và đã sửa trong đợt này
1. **Ngày thử nghiệm trên phiếu**: việc không qua mẻ thử (thuê ngoài) bị in ngày nhận mẫu làm ngày thử → nay lấy ngày ghi kết quả.
2. **Hậu kiểm**: QLKT được giao hậu kiểm nhưng không mở được PDF → quyền “hậu kiểm” nay mở được phiếu. *(Đây là nới quyền, xin Giám đốc biết.)*
3. Số phiếu và nút “In biên bản” hiện cho người không có quyền mở → nay chỉ hiện khi mở được.
4. Nút “Xem trước PDF” ở Tự kiểm hiện khi chưa có việc nào kiểm xong → đã ẩn.
5. Nhật ký hiện mã máy ở 8 thao tác → đã có chữ tiếng Việt, kèm kiểm thử tự bắt nếu sau này quên.
6. **Biểu mẫu toàn phần mềm**: máy chủ báo lỗi là mọi ô vừa gõ bị xóa → nay giữ nguyên, lưu thành công mới làm mới (đã bấm thử trên trình duyệt).
7. Phiếu và báo giá in câu nhắc nội bộ khi chưa khai địa chỉ công ty → nay để trống.
8. Phiếu tự khẳng định “Lưu mẫu: Có” dù đã bỏ ô chọn → nay không in, trừ khi ghi rõ là không lưu. 12 phiếu mẫu phát hành trước đó giữ nguyên bản cũ.
9. Việc của tôi: Giám đốc không còn thấy khối Làm ngay của người thử (đúng Tài liệu 12); trang của vai không thử nghiệm trải đủ chiều rộng (sửa bố cục sau `7350fa1`, chạy lại 11 kiểm thử liên quan).
10. Trang Chờ duyệt: bỏ mã máy ở cảnh báo; nói rõ mẫu có cảnh báo phải tự tick.

## 5. Vì sao chưa phát hành phiếu chính thức được
1. **35 trong 36 biểu mẫu tính còn vướng ít nhất một căn cứ 🔴 (chưa xác minh)**: chỉ hút nước gạch (BM-GACH-HUT-NUOC) không vướng 🔴, vẫn là “dùng có điều kiện”, phải xác nhận khi kiểm. Chỉ tiêu chưa có biểu mẫu tính (ví dụ bê tông, thép) nhập kết quả trực tiếp nên **không bị chốt này chặn** – người kiểm phải tự đối chiếu kỹ. 35 biểu mẫu kia bị phần mềm chặn phát hành cho tới khi QLKT đối chiếu bản gốc tiêu chuẩn và Giám đốc duyệt (Quản lý › Kỹ thuật › Sổ xác minh). Không được tắt chốt chặn này.
2. **Thông tin công ty** chưa khai nên phiếu để trống địa chỉ. Cần địa chỉ, điện thoại, logo.
3. **Dòng “Lưu mẫu”** đã bỏ khỏi phiếu (mục 4, điểm 8). Cần ASIA xác nhận đồng ý, vì điều khoản 4 trên phiếu vẫn nhắc thời hạn lưu mẫu.
4. **Chưa có máy chủ**: Docker và PostgreSQL thật chưa từng chạy; phải chạy bộ kiểm thử trên PostgreSQL trước khi dùng (app/docker/README.md mục 3c).
5. **Phần tiền và bảo mật**: nhờ kế toán ASIA xem thu gộp, công nợ, duyệt giá; nhờ người có chuyên môn bảo mật kiểm tra máy chủ trước khi mở ra internet (hiện chưa đặt chính sách nội dung CSP). Bật lại xác thực 2 lớp cho Giám đốc, Trưởng phòng, Quản trị.

## 6. Việc của ASIA để đưa vào dùng
| # | Việc | Ai | Xong |
|---|---|---|---|
| 1 | Báo cáo năm gửi Sở Xây dựng – **hạn 15/12/2026** | QLCL + Giám đốc | ☐ |
| 2 | Xác minh V01–V18, V22, V23 theo bản gốc; duyệt biểu mẫu | QLKT + Giám đốc | ☐ |
| 3 | Quyết V19–V21; dòng “Lưu mẫu” | Giám đốc | ☐ |
| 4 | Địa chỉ, điện thoại, logo, giá chỉ tiêu bổ sung, chứng chỉ nhân viên | Hành chính | ☐ |
| 5 | Thuê VPS, tên miền, nơi sao lưu ngoài | Giám đốc | ☐ |
| 6 | Chạy 49 kịch bản NT01–NT49 (Tài liệu 11) bằng người thật | Các vai | ☐ |
| 7 | Chạy song song 2 tuần, đối chiếu 5 phiếu/ngày | Phòng thí nghiệm | ☐ |
| 8 | Kế toán xem lại phần tiền | Kế toán | ☐ |

## 7. Hồ sơ bàn giao
Mã nguồn `app/` (Git) · Tài liệu 01–14 · Hướng dẫn vận hành: Tài liệu 07 · Hướng dẫn người dùng: **Tài liệu 14 – Sổ tay có hình (PDF)**, nút “?” trong phần mềm · Bộ nghiệm thu: Tài liệu 11 + Excel · Cài máy chủ: `app/docker/README.md` · Sao lưu: `app/backups/`.

## 8. Xác nhận
| | Họ tên | Ngày | Ký |
|---|---|---|---|
| Bên giao | | | |
| Bên nhận (ASIA) | | | |
