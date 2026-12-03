# ASIA LIMS – phần mềm quản lý phòng thí nghiệm vật liệu xây dựng

Bản **demo** chạy trên một máy Windows, kèm dữ liệu ví dụ.

## Cài trên máy Windows
1. Bấm nút xanh **Code → Download ZIP**, giải nén vào thư mục đường dẫn ngắn, ví dụ `C:\ASIA-LIMS` (không chạy ngay trong tệp ZIP).
2. Bấm đúp **1-CAI-DAT.bat** (cần mạng, 5–10 phút). Nếu máy chưa có Node.js, bộ cài sẽ cài giúp rồi bảo bấm lại lần nữa. Windows hỏi “Windows protected your PC” thì chọn More info → Run anyway.
3. Bấm đúp **2-CHAY-PHAN-MEM.bat**. Trình duyệt tự mở http://localhost:3000. Đóng cửa sổ đen là tắt phần mềm.
4. Muốn đưa dữ liệu về như lúc mới cài: tắt phần mềm, bấm đúp **3-DAT-LAI-DU-LIEU-DEMO.bat**.

Cài xong không cần mạng để chạy.

## Đăng nhập
Mật khẩu chung của tài khoản demo ở dòng `DEMO_PASSWORD` trong `app/scripts/seed-demo.ts`.

| Vai | Email |
|---|---|
| Xem mọi màn hình | demo.toan_quyen@asia.local |
| Tiếp nhận | demo.tiep_nhan@asia.local |
| Thử nghiệm viên | demo.thu_nghiem_vien@asia.local |
| Trưởng phòng | demo.truong_phong@asia.local |
| Giám đốc | demo.giam_doc@asia.local |
| Kế toán | demo.ke_toan@asia.local |
| Quản lý kỹ thuật | demo.ql_ky_thuat@asia.local |
| Quản trị | demo.quan_tri@asia.local |

Hướng dẫn có hình: `Thiet ke phan mem/14 - So tay huong dan su dung.pdf`.

## Lưu ý
- **Chỉ để demo.** Mật khẩu demo công khai, không nhập dữ liệu khách thật, không phát hành phiếu chính thức từ bản này. Bộ chạy chỉ mở trên chính máy đó.
- Cài dùng thật trên máy chủ: `app/docker/README.md`. Các điều kiện còn thiếu: `Thiet ke phan mem/13 - Bien ban tong kiem tra va ban giao.md`.
