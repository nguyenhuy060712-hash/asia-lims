# Tài liệu 07 – HƯỚNG DẪN VẬN HÀNH & BÀN GIAO ASIA LIMS
*Cập nhật 28/11/2026 – sau Đợt 4 làm lại giao diện (Tài liệu 09–11). Dành cho người quản trị hệ thống và người tiếp quản phần mềm. Hướng dẫn cho người dùng hằng ngày nằm ngay trong phần mềm: trang Hướng dẫn và nút “?”.*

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
| Văn bản/tiêu chuẩn mới (hằng tháng) | Quản lý › Danh mục › Văn bản |
| Sổ xác minh còn mục 🔴 | Cấu hình › Sổ xác minh |
| Thiết bị sắp hết hạn hiệu chuẩn | Việc của tôi › Chờ tôi / chuông 🔔 |
| Nhật ký đăng nhập thất bại bất thường | Quản trị › Nhật ký |
| Phiếu tự phát hành chờ hậu kiểm (quá 3 ngày nhắc đỏ) | Quản lý › Chất lượng › Hậu kiểm |
| Quyền “Làm trọn quy trình” sắp hết hạn, cần thu hồi | Quản trị › Làm trọn quy trình |
| Việc tạm dừng quá lâu, việc trễ | Bảng công việc (lọc Sắp trễ, cột Tạm dừng) |

## 6b. Những gì mới sau Đợt A (27/11/2026)
| Việc | Ở đâu | Ghi chú |
|---|---|---|
| Sửa số liệu đã "Xong mẫu" | Mẻ thử (trước là Phiên thử) › "Sửa số liệu…" | Bắt buộc lý do; số cũ giữ trong **Lịch sử số liệu gốc** ở trang mẫu (ISO 17025 mục 7.5) |
| Giao việc, xem mẫu theo trạng thái | 2 · Thử nghiệm › Bảng công việc (chọn nhiều thẻ → Giao cho…) hoặc thẻ Giao việc (dạng bảng) | Trưởng phòng |
| Thêm/hủy chỉ tiêu, thêm mẫu bổ sung, hủy mẫu sau khi đã nhận | Bàn làm việc của phiếu › nút ⋯ | Có lý do; tiền phiếu tự tính lại theo chỉ tiêu thực có |
| Khai nhiều mẫu | Phiếu nháp › lưới kiểu Excel | Dán cả bảng từ Excel/email |
| Mất mạng khi nhập | tự giữ tạm trên máy | Có mạng lại tự gửi; mở lại trang hỏi khôi phục |
| Logo, ảnh chữ ký | Cấu hình chung (logo, bật in chữ ký – chỉ Giám đốc) · Bảo mật (mỗi người tải chữ ký) | Ảnh chữ ký in sẵn dễ bị sao chép – cân nhắc trước khi bật |
| Số hợp đồng, người lấy mẫu, có lưu mẫu | Thông tin phiếu yêu cầu | In trên phiếu kết quả |
| Biên bản thử nghiệm (số liệu gốc) | Trang mẫu › "In biên bản thử nghiệm" | Tài liệu nội bộ, lưu hồ sơ |
| Báo cáo năm gửi Sở Xây dựng | Chất lượng › Báo cáo năm (Sở XD) | **Hạn 15/12 hằng năm** (NĐ 14/2026); xuất Excel 8 trang tính |
| Kiểm thử trên PostgreSQL thật | `TEST_DATABASE_URL=… npm test` | Bắt buộc chạy trên VPS thử nghiệm trước khi dùng thật |

## 6c. Giao diện mới sau Đợt 1–4 (28/11/2026) – người quản trị cần biết
| Việc | Ở đâu / cách làm | Ghi chú |
|---|---|---|
| Trang mở đầu | Việc của tôi (`/viec`); địa chỉ gốc `/` cũng chuyển về đây | Tổng quan + tiến độ xây dựng mở từ trang Hướng dẫn |
| Menu theo quy trình | Việc của tôi · 1 Nhận mẫu · 2 Thử nghiệm · 3 Kiểm và duyệt · 4 Trả kết quả và thu tiền · Tra cứu · ▸ Quản lý (Chất lượng, Kỹ thuật, Danh mục, Quản trị – thu gọn) | Mục theo quyền – ai không có quyền thì không thấy. Sửa ở `app/src/lib/menu.ts` (menu và thẻ trong trang cùng một chỗ); kiểm thử `tests/dot4-nghiem-thu.test.ts` kiểm thứ tự và mục từng vai |
| Hướng dẫn và nút “?” | Nội dung ở `app/src/lib/help.ts` (19 phần). Nút “?” mở đúng phần theo màn hình (`helpSectionFor`) | Thêm màn hình mới → thêm đường dẫn vào `match` của phần tương ứng; kiểm thử `tests/dot4-nghiem-thu.test.ts` báo nếu menu có mục chưa có hướng dẫn hoặc liên kết “Mở ›” chết |
| Cách tổ chức kiểm | Quản trị › Cấu hình chung: cách kiểm A (người thứ hai kiểm) / B (người duyệt kiểm luôn) | Đổi lúc nào cũng được, việc chưa kiểm theo cách mới, nhật ký ghi lại |
| Một người làm trọn | Giám đốc cấp ở Quản lý › Quản trị › Làm trọn quy trình (người, nhóm vật liệu, thời hạn, lý do); hậu kiểm ở Quản lý › Chất lượng › Hậu kiểm | Cấu hình chung: thời gian chờ tối thiểu trước khi tự kiểm (mặc định 10 phút), tỷ lệ hậu kiểm ngẫu nhiên, hạn hậu kiểm |
| Tạm dừng, thử lại | Cấu hình chung: ngưỡng nhắc tạm dừng (ngày làm việc), số lần thử tối đa | |
| Thiết bị hỏng | Quản lý › Kỹ thuật › Thiết bị › Báo hỏng / Ngừng dùng → tạm dừng hàng loạt; Dùng lại → tiếp tục | Người có quyền tạm dừng việc cũng báo hỏng được |
| Đợt nhận | 1 · Nhận mẫu › nút Nhận cùng đợt (mã DN26-…) | Trả gộp = một tệp ZIP chứa nguyên các PDF gốc |
| Tìm nhanh, quét tem | Ctrl+K (mã mẫu, số tem, số phiếu, phiếu KQ, mã đợt, khách, số điện thoại); nút 📷 quét QR tem | Quét dùng tính năng có sẵn của trình duyệt (Chrome/Edge trên Android, máy tính bảng); trình duyệt không hỗ trợ thì dùng app camera của máy |
| Xuất nhật ký cho đánh giá viên | Quản trị › Nhật ký › ⬇ Xuất Excel (lọc ngày, đối tượng) | |
| Đo hiệu năng | `npm run perf` (dữ liệu giả lập 24.000 mẫu, CSDL riêng `../.lims-perf`) | Chạy lại sau mỗi thay đổi lớn; 19/19 màn hình phải dưới 1 giây |
| Bộ nghiệm thu | Tài liệu 11 + bản Excel `11 - Bo nghiem thu.xlsx` (tạo lại: `npm run nghiem-thu:excel`) | 41 kịch bản, phiếu đối chiếu 5 phiếu/ngày, kế hoạch chạy song song 2 tuần, sổ lỗi, tiêu chí chuyển hẳn |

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
6. Giá cho 21 chỉ tiêu bổ sung (Cl⁻, kiềm-silic, nhóm keo dán gạch, nhóm ống nhựa) – Quản lý › Danh mục › Chỉ tiêu và giá.
7. Số mẫu cần nhận cho cốt liệu mịn, keo dán gạch, ống nhựa (chưa cấu hình – cần QLKT khai theo tiêu chuẩn).
8. Chứng chỉ thử nghiệm viên theo lĩnh vực (để xem xét năng lực khi nhận không cảnh báo; cũng in trong báo cáo năm).
9. **Mẫu báo cáo năm của Sở Xây dựng** nơi đặt phòng (nếu có) – để chỉnh cột tệp Excel cho khớp; hạn nộp 15/12/2026.
10. Logo (PNG/JPG) và quyết định có in ảnh chữ ký trên phiếu hay không.
11. VPS thử nghiệm để chạy Docker + kiểm thử trên PostgreSQL thật; nơi lưu sao lưu ngoài (Google Drive/OneDrive/NAS).
12. Gửi email xác nhận nhận mẫu và kết quả (A8) – tạm hoãn theo yêu cầu; khi làm cần máy chủ thư của công ty (thông tin đặt vào `.env`, không gửi qua chat).
13. **Nghiệm thu Đợt 4** (Tài liệu 11): chạy 41 kịch bản với người thật (Tiếp nhận, Thử nghiệm viên, Trưởng phòng, Giám đốc); bấm giờ S29 (người mới ≤ 15 phút) và S36 (người làm trọn ≤ 20 phút); sau đó **chạy song song 2 tuần**, đối chiếu 5 phiếu/ngày. Chỉ chuyển hẳn khi đủ 5 tiêu chí ở Tài liệu 11 mục 5 (cần cả VPS/Docker ở mục 11 và QLKT xác minh căn cứ 🔴 ở mục 1).
