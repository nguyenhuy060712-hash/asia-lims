# Tài liệu 07 – HƯỚNG DẪN VẬN HÀNH & BÀN GIAO ASIA LIMS
*Cập nhật 27/11/2026 – sau Đợt A (tài liệu 08). Dành cho người quản trị hệ thống và người tiếp quản phần mềm.*

## 1. Phần mềm gồm những gì
| Phần | Ở đâu | Ghi chú |
|---|---|---|
| Mã nguồn | `app/` (Next.js 16, TypeScript) | Quy ước cho người/AI sửa code: `app/CLAUDE.md` |
| Cấu hình kỹ thuật (công thức, mức yêu cầu, bảng tra, số mẫu) | `app/cau-hinh/` (JSON) | Nạp vào CSDL thành **bản nháp**, phải trình – Giám đốc duyệt |
| CSDL | PostgreSQL 19 (VPS) / PGlite (máy thử) | Cấu trúc ở `app/drizzle/` |
| Tệp đính kèm, PDF phiếu kết quả | thư mục `FILES_DIR` | Sao lưu cùng CSDL |
| Phông in phiếu | `app/assets/fonts/` (Tinos, giấy phép Apache) | |

## 2. Cài đặt trên VPS (Docker)
1. Cài Docker + Docker Compose trên VPS; trỏ tên miền về VPS; đặt reverse proxy HTTPS (Caddy/Nginx) chuyển tới `127.0.0.1:3000`.
2. Chép thư mục `app/` lên VPS. Tạo tệp `app/.env` theo mẫu `docker/.env.vps.example` (mật khẩu CSDL, `BETTER_AUTH_SECRET` ngẫu nhiên ≥ 32 ký tự, `PUBLIC_URL=https://ten-mien`). **Không đưa tệp này lên Git, không gửi qua chat.**
3. `docker compose up -d --build` – ứng dụng tự tạo bảng, vai trò, danh mục, nạp cấu hình (bản nháp).
4. Tạo quản trị viên đầu tiên: `docker compose exec app npx tsx scripts/setup.ts` (làm theo hướng dẫn trên màn hình).
5. Vào phần mềm: Quản trị › Cấu hình chung (tên, địa chỉ công ty in trên phiếu, ngày nghỉ lễ); tạo người dùng; QLKT trình duyệt cấu hình; Giám đốc duyệt.

> ⚠️ Docker chưa chạy thử được trên máy phát triển (không có Docker). Cần chạy thử trên VPS thử nghiệm trước khi dùng chính thức.

## 3. Sao lưu & khôi phục
| Việc | Lệnh | Tần suất |
|---|---|---|
| Sao lưu CSDL + tệp | tự động 01:00 (dịch vụ `backup` trong Docker) – hoặc `npm run backup` | Hằng ngày, giữ 30 bản |
| Chép bản sao ra ngoài VPS | `docker/offsite-backup.sh` (rclone) chạy bằng cron lúc 03:00 – cấu hình remote ngay trên VPS (xem `docker/README.md`) | Hằng ngày |
| Theo dõi sức khỏe | `https://<tên-miền>/api/suc-khoe` gắn vào UptimeRobot/Uptime Kuma; chi tiết cần `HEALTH_TOKEN` | Liên tục |
| **Diễn tập khôi phục** | `npm run restore -- <tệp .sql>` → khôi phục vào bộ nhớ, đếm bản ghi, kiểm mã băm từng PDF | **Mỗi quý** – ghi biên bản |
| Khôi phục thật | `npm run restore -- <tệp> --vao <CSDL trống>` rồi trỏ ứng dụng sang CSDL mới | Khi sự cố |
Mục tiêu dựng lại < 4 giờ. Diễn tập ngày 26/11/2026 trên dữ liệu thử: đạt, 1,6 giây.

## 4. Thay đổi cấu hình kỹ thuật (quan trọng nhất)
- **Bảng** (mức yêu cầu): QLKT sửa trên màn hình Cấu hình › ghi căn cứ › phần mềm chạy lại mọi ca kiểm tra › trình › Giám đốc duyệt (người duyệt ≠ người soạn).
- **Công thức, nhóm vật liệu mới**: sửa/thêm tệp trong `app/cau-hinh/` **kèm ca kiểm tra lấy từ số liệu thật**; chạy `npm test` (mọi ca phải khớp) → `npm run db:migrate` nạp thành bản nháp → trình duyệt như trên. Công cụ mẫu: `app/data/tools/gen-config-b4.py`.
- Phiên bản cũ không bao giờ bị sửa; mẫu đang thử giữ phiên bản đã chốt lúc tiếp nhận.
- **Ngày hiệu lực** (Đợt A): khi duyệt, Giám đốc chọn "Hiệu lực từ ngày". Chọn ngày tương lai (ví dụ QCVN mới có hiệu lực 01/01/2027) → bản cũ vẫn dùng đến ngày đó rồi tự chuyển; mẫu **nhận** trước ngày hiệu lực luôn tính theo bản cũ.
- **Phiếu đối chiếu căn cứ**: Cấu hình › Sổ xác minh › "In phiếu đối chiếu" – mỗi mục V một trang liệt kê đúng công thức/mức/bảng tra phần mềm đang dùng để QLKT so với bản gốc, ký, rồi cập nhật mức xác minh.
- Phát hiện cấu hình sai sau khi đã phát hành phiếu: Chất lượng › Truy vết ảnh hưởng → ghi sự không phù hợp → Giám đốc quyết định (bản thay thế/báo khách).

## 5. An toàn & dữ liệu cá nhân
- Mật khẩu, khóa bí mật chỉ nằm trong `.env`/`.env.local` trên máy chủ. Vai trò quản lý bắt buộc xác thực 2 lớp.
- Mọi thay đổi ghi nhật ký (không sửa/xóa được). Phiếu phát hành có mã băm SHA-256; trang xác thực QR công khai **chỉ** hiện số phiếu, ngày, trạng thái, mã băm (không lộ khách, kết quả).
- Rà soát B8: mọi thao tác máy chủ kiểm tra quyền; tải PDF/xuất Excel ghi nhật ký; tiêu đề bảo mật HTTP (chống nhúng khung, chống đoán kiểu tệp, HSTS khi chạy HTTPS).
- **Khuyến nghị**: trước khi chạy chính thức, nhờ chuyên gia bảo mật kiểm thử xâm nhập và rà chính sách bảo vệ dữ liệu cá nhân (Luật 91/2025, NĐ 356/2025).

## 6. Kiểm tra định kỳ cho người quản trị
| Việc | Ở đâu |
|---|---|
| Văn bản/tiêu chuẩn mới (hằng tháng) | Danh mục › Văn bản theo dõi |
| Sổ xác minh còn mục 🔴 | Cấu hình › Sổ xác minh |
| Thiết bị sắp hết hạn hiệu chuẩn | Hôm nay / chuông 🔔 |
| Nhật ký đăng nhập thất bại bất thường | Quản trị › Nhật ký hệ thống |

## 6b. Những gì mới sau Đợt A (27/11/2026)
| Việc | Ở đâu | Ghi chú |
|---|---|---|
| Sửa số liệu đã "Xong mẫu" | Phiên thử › "Sửa số liệu…" | Bắt buộc lý do; số cũ giữ trong **Lịch sử số liệu gốc** ở trang mẫu (ISO 17025 mục 7.5) |
| Giao việc, xem mẫu theo trạng thái | Mẫu & giao việc | Trưởng phòng chọn nhiều dòng → giao cho thử nghiệm viên |
| Thêm/hủy chỉ tiêu, thêm mẫu bổ sung, hủy mẫu sau khi đã nhận | Phiếu yêu cầu › "Thay đổi sau tiếp nhận" | Có lý do; tiền phiếu tự tính lại theo chỉ tiêu thực có |
| Khai nhiều mẫu | Phiếu nháp › lưới kiểu Excel | Dán cả bảng từ Excel/email |
| Mất mạng khi nhập | tự giữ tạm trên máy | Có mạng lại tự gửi; mở lại trang hỏi khôi phục |
| Logo, ảnh chữ ký | Cấu hình chung (logo, bật in chữ ký – chỉ Giám đốc) · Bảo mật (mỗi người tải chữ ký) | Ảnh chữ ký in sẵn dễ bị sao chép – cân nhắc trước khi bật |
| Số hợp đồng, người lấy mẫu, có lưu mẫu | Thông tin phiếu yêu cầu | In trên phiếu kết quả |
| Biên bản thử nghiệm (số liệu gốc) | Trang mẫu › "In biên bản thử nghiệm" | Tài liệu nội bộ, lưu hồ sơ |
| Báo cáo năm gửi Sở Xây dựng | Chất lượng › Báo cáo năm (Sở XD) | **Hạn 15/12 hằng năm** (NĐ 14/2026); xuất Excel 8 trang tính |
| Kiểm thử trên PostgreSQL thật | `TEST_DATABASE_URL=… npm test` | Bắt buộc chạy trên VPS thử nghiệm trước khi dùng thật |

## 7. Tình trạng các nhóm vật liệu (26/11/2026)
| Nhóm | Biểu mẫu tính | Ca kiểm tra | Căn cứ chờ xác minh |
|---|---|---|---|
| Gạch đất sét nung | nén, uốn, hút nước | Excel mẫu 67 | V01–V05 |
| Cốt liệu lớn | 7 phép thử + mác đá | Excel đá 5-10, 5-20, 10-40, 20-70 | V09–V13, V22, V23 |
| Cốt liệu mịn | thành phần hạt + Mk, bùn, hữu cơ, Cl⁻, kiềm | Excel cát nghiền thô/mịn | V11, V12, V14 |
| Gạch bê tông | nén (hệ số K), độ rỗng, thấm, hút nước, khuyết tật | Excel sheet 10 | V06–V08 (L14, L15) |
| Keo dán gạch | bám dính F1–F4 (±20 %), thời gian mở | Excel 10515.26 | V15, V16 |
| Ống nhựa HDPE | 12 chỉ tiêu | Excel sheet 25 | V17 |
Các cấu hình đã nạp ở dạng **bản nháp** – QLKT trình, Giám đốc duyệt mới dùng; căn cứ 🔴 thì chỉ chạy thử, chưa phát hành phiếu.

## 8. Việc còn chờ ASIA
1. QLKT đối chiếu bản gốc tiêu chuẩn: V01–V05, V09–V13, **V22** (thoi dẹt: Excel cộng thẳng, phần mềm tính trung bình có trọng số), **V23** (bảng mác đá, bao cấp phối) – chưa xác minh thì phiếu chưa phát hành được.
2. Giám đốc quyết: số mẫu dự phòng/lưu (V19), hạn lưu mẫu 30 ngày (V20), giới hạn % sửa giá (V21).
3. Thông tin công ty in trên phiếu, logo; mẫu phiếu thật để so bố cục.
4. Bổ sung mã/giá cho Cl⁻ và phản ứng kiềm-silic (chưa có trong bảng đơn giá).
5. Số liệu thật thay các ca "tự tạo/dựng lại" (đã ghi rõ trong cột Nguồn của từng ca kiểm tra).
6. Giá cho 21 chỉ tiêu bổ sung (Cl⁻, kiềm-silic, nhóm keo dán gạch, nhóm ống nhựa) – Danh mục › Chỉ tiêu & đơn giá.
7. Số mẫu cần nhận cho cốt liệu mịn, keo dán gạch, ống nhựa (chưa cấu hình – cần QLKT khai theo tiêu chuẩn).
8. Chứng chỉ thử nghiệm viên theo lĩnh vực (để xem xét năng lực khi nhận không cảnh báo; cũng in trong báo cáo năm).
9. **Mẫu báo cáo năm của Sở Xây dựng** nơi đặt phòng (nếu có) – để chỉnh cột tệp Excel cho khớp; hạn nộp 15/12/2026.
10. Logo (PNG/JPG) và quyết định có in ảnh chữ ký trên phiếu hay không.
11. VPS thử nghiệm để chạy Docker + kiểm thử trên PostgreSQL thật; nơi lưu sao lưu ngoài (Google Drive/OneDrive/NAS).
12. Gửi email xác nhận nhận mẫu và kết quả (A8) – tạm hoãn theo yêu cầu; khi làm cần máy chủ thư của công ty (thông tin đặt vào `.env`, không gửi qua chat).
