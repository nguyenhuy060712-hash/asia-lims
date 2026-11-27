# Tài liệu 08 – PHẢN BIỆN PHẦN MỀM ASIA LIMS SAU B13
*27/11/2026 – đánh giá trên phần mềm đã xây (B1–B13), dưới 4 góc nhìn: CEO · chuyên gia kiểm định (ISO/IEC 17025) · người dùng hằng ngày · khách hàng. Mỗi điểm có mức độ: 🔴 phải làm trước khi chạy chính thức · 🟠 nên làm trong 1–2 tháng đầu · 🟢 làm sau.*

## 0. Kết luận chung
Phần lõi đã vững: bộ máy tính công thức chính xác và an toàn, cấu hình có phiên bản + duyệt bốn mắt, luồng nhận mẫu → thử → soát xét → duyệt → PDF có QR và mã băm, nhật ký đầy đủ, 172 kiểm thử tự động. **Nhưng phần mềm mới "đúng" chứ chưa "đủ" để thay Excel ngày mai.** Có 4 lỗ hổng lớn:
1. **Chưa từng chạy trên máy chủ thật** (Docker, PostgreSQL thật) – mọi thứ mới chạy trên CSDL nhúng ở máy phát triển.
2. **Mức yêu cầu chưa có "ngày hiệu lực"** – trong khi QCVN 16:2026 dự kiến hiệu lực **01/01/2027 (còn 1 tháng)**. Hiện duyệt là áp dụng ngay, không đặt trước được ngày chuyển.
3. **Phiếu in là mẫu chung**, chưa so với phiếu thật của ASIA, chưa có logo, ảnh chữ ký, và **chưa có "Biên bản thử nghiệm"** (thiết kế yêu cầu 3 tài liệu: biên bản – phiếu kết quả – phụ lục).
4. **Thiếu kênh với khách hàng**: không gửi email kết quả, không có cổng cho khách theo dõi/tải phiếu, không có báo giá.

| Tiêu chí | Điểm (10) | Nhận xét ngắn |
|---|---|---|
| Đúng chuyên môn (công thức, quy tắc loại mẫu, làm tròn) | 8 | Bám tiêu chuẩn, còn chờ đối chiếu bản gốc V01–V23 |
| Kiểm soát chất lượng / ISO 17025 | 6,5 | Tốt về truy vết, bốn mắt; thiếu độ không đảm bảo đo, năng lực nhân sự theo phép thử, hệ thống quản lý chất lượng |
| Trải nghiệm người dùng | 6,5 | Luồng rõ, tính ngay; nhưng nhập danh sách mẫu bằng "dán chuỗi ;" còn thô, chưa có chế độ mất mạng, chưa quét QR để nhập |
| Phục vụ khách hàng | 4 | Thiếu email, cổng khách, báo giá, logo trên phiếu |
| Quản trị doanh nghiệp (CEO) | 5,5 | Có công nợ, KPI; thiếu doanh thu, báo giá, hóa đơn điện tử |
| Sẵn sàng vận hành | 4 | Chưa chạy VPS, chưa dữ liệu thật, cấu hình còn nháp |

---

## 1. Góc nhìn CEO – "Phần mềm có giúp tôi kiếm thêm tiền và bớt rủi ro không?"
| # | Vấn đề | Mức | Đề xuất |
|---|---|---|---|
| C1 | **Không có báo giá** – khách hỏi giá trước khi gửi mẫu; hiện chỉ sửa giá trên phiếu yêu cầu | 🔴 | Màn hình Báo giá dùng chung "giá áp dụng"; báo giá được chấp nhận → chuyển thành phiếu yêu cầu một bấm; xuất PDF báo giá |
| C2 | **Không có báo cáo doanh thu** (theo tháng, khách, nhóm vật liệu, nhân viên tiếp nhận); KPI chưa có mốc so sánh | 🟠 | Bảng doanh thu + biểu đồ; nhập mốc KPI 2 tuần Excel để so |
| C3 | Hóa đơn điện tử (NĐ 254/2026) còn làm tay | 🟢 | Kết nối nhà cung cấp hóa đơn qua API khi ASIA chọn nhà cung cấp |
| C4 | Không thấy **năng suất & tải** từng thử nghiệm viên, mẫu tồn theo nhóm | 🟠 | Bảng "tải công việc" theo người/nhóm, dự báo trễ hạn |
| C5 | Chưa có **cổng khách hàng** – khách gọi điện hỏi tiến độ mất thời gian tiếp nhận | 🟠 | Cổng tối giản: khách đăng nhập/nhận đường dẫn bí mật → xem trạng thái, tải phiếu |
| C6 | Sao lưu ra ngoài VPS còn thủ công | 🔴 | Tự động đẩy bản sao lên Google Drive/NAS mỗi đêm + báo lỗi |
| C7 | 6/7 nhóm đã cấu hình; **ống PVC-U** (có sheet trong Excel) và **nhóm thứ 7** chưa rõ; 11 nhóm khác trong bảng giá (bê tông, xi măng, thép, đất…) chỉ nhập kết quả trực tiếp | 🟠 | ASIA xác nhận nhóm thứ 7 + thứ tự ưu tiên mở rộng; mỗi nhóm 1–2 ngày cấu hình |

## 2. Góc nhìn chuyên gia kiểm định – "Đánh giá viên ISO/IEC 17025 sẽ hỏi gì?"
| # | Vấn đề | Mức | Đề xuất |
|---|---|---|---|
| E1 | **Mức yêu cầu không có ngày hiệu lực** → không chuẩn bị trước QCVN 16:2026 (01/01/2027) | 🔴 | Thêm "hiệu lực từ ngày" cho phiên bản cấu hình; mẫu nhận trước ngày giữ bản cũ, nhận từ ngày đó dùng bản mới; nhắc trước 30 ngày |
| E2 | **Chưa có Biên bản thử nghiệm** (số đo gốc từng viên, thiết bị, môi trường, người thử, chữ ký khách nếu có) | 🔴 | Sinh PDF biên bản từ dữ liệu phiên thử, lưu cùng phiếu |
| E3 | **Độ không đảm bảo đo** chưa có (17025 mục 7.6; quy tắc ra quyết định có tính đến độ không đảm bảo – 7.8.6) | 🟠 | Khai U theo phép thử (giá trị/công thức), in khi khách yêu cầu; quy tắc quyết định có/không tính U |
| E4 | **Năng lực theo phép thử**: chứng chỉ mới ghi theo "lĩnh vực" chữ tự do; chưa chặn người chưa được phép thử/soát xét/ký một phép thử | 🟠 | Ma trận năng lực Người × Phép thử (được thử / được soát xét / được ký, ngày hiệu lực); phân công & bốn mắt kiểm tra theo ma trận |
| E5 | Thử lại dùng "viên dự phòng" **nhưng không kiểm tra còn đủ viên** | 🔴 | Khi tạo lần thử 2: đối chiếu số viên nhận/đã dùng; thiếu → cờ chặn + báo tiếp nhận liên hệ khách |
| E6 | **Ảnh mẫu khi nhận** (tình trạng niêm phong) chưa chụp được – chỉ có ảnh phiếu giấy | 🟠 | Chụp ảnh tại tiếp nhận (điện thoại), in vào hồ sơ mẫu |
| E7 | Thiết bị: có hạn hiệu chuẩn nhưng **chưa có kiểm tra giữa kỳ, hệ số hiệu chính, nhật ký sử dụng/bảo trì** | 🟠 | Lịch kiểm tra giữa kỳ, hệ số hiệu chính đưa vào công thức (ví dụ máy nén), nhật ký hỏng hóc |
| E8 | Hệ thống quản lý chất lượng ngoài phần thử nghiệm: **thử nghiệm thành thạo / so sánh liên phòng, đánh giá nội bộ, xem xét lãnh đạo, kiểm soát tài liệu, khiếu nại** | 🟢 | Module "Chất lượng" mở rộng dần; khiếu nại nối với sự không phù hợp |
| E9 | Phiếu điện tử: chữ ký ảnh và **chữ ký số từ xa (NĐ 23/2025)** | 🟠→🟢 | Bước 1 chèn ảnh chữ ký sau duyệt; bước 2 ký số qua nhà cung cấp CA |
| E10 | Căn cứ kỹ thuật 🔴 V03, V04, V07, V08, V11–V14, V16, V17, V22, V23 – phiếu bị chặn đúng thiết kế, nhưng **chưa có quy trình làm việc để QLKT đóng nhanh** | 🔴 | Buổi đối chiếu có cấu trúc: phần mềm in "phiếu đối chiếu" từng mục (điều khoản cần xem, giá trị đang dùng), QLKT tick + chụp trang tiêu chuẩn |
| E11 | Ca kiểm tra một số phép thử dùng số **tự tạo/dựng lại** | 🟠 | Thay bằng 2–3 mẫu thật mỗi phép thử trong tuần chạy song song |

## 3. Góc nhìn người dùng hằng ngày – "Có nhanh hơn Excel không?"
| # | Người | Vấn đề | Mức | Đề xuất |
|---|---|---|---|---|
| U1 | Tiếp nhận | Khai mẫu bằng **dán chuỗi có dấu ";"** – dễ sai cột, không thấy trước | 🔴 | Lưới nhập như Excel (sửa từng ô, Tab/Enter, dán khối), hoặc **tải file Excel/ảnh email để AI tự đọc** điền sẵn (đúng định hướng "AI tự điền, ít ô nhập") |
| U2 | Tiếp nhận | Mỗi phiếu một nhóm vật liệu – khách gửi cả gạch lẫn cát phải lập 2 phiếu | 🟠 | Cho nhiều nhóm trong một phiếu, tách phiếu kết quả theo nhóm |
| U3 | Tiếp nhận | Gói chỉ tiêu hay dùng ("Hợp quy QCVN 16 – gạch đất sét") phải tick từng ô | 🟠 | Gói thử theo loại sản phẩm/mục đích, chọn một lần |
| U4 | TNV | Tem QR mở **trang chi tiết mẫu**, chưa mở thẳng **ô nhập của mẫu đó trong phiên thử** | 🟠 | Quét tem trong phiên thử → nhảy tới mẫu; quét ở Hôm nay → gợi ý mở phiên |
| U5 | TNV | **Mất mạng là mất số liệu đang gõ** (thiết kế 13.1 mục 12 chưa làm) | 🔴 | Lưu nháp tại máy (bộ nhớ trình duyệt) + tự đồng bộ khi có mạng; biểu tượng "đã lưu/chưa lưu" từng mẫu |
| U6 | TNV | Máy tính bảng: lưới rộng phải cuộn ngang | 🟠 | Chế độ thẻ từng mẫu, bàn phím số lớn |
| U7 | TNV | Kiểu phá hoại keo dán gạch, ghi chú từng viên chưa có ô | 🟢 | Ô chọn theo hàng (bộ máy hiện chỉ nhận số theo hàng) |
| U8 | Trưởng phòng | Soát xét chưa xem được **PDF trước khi chấp nhận**; chưa so với lịch sử cùng nhà sản xuất (K03) | 🟠 | Nút "Xem trước phiếu"; cờ K03 lệch xa lịch sử |
| U9 | Giám đốc | Duyệt trên điện thoại được nhưng **không có thông báo đẩy/email** – phải mở phần mềm mới biết | 🟠 | Email/Zalo OA tóm tắt cuối ngày + có phiếu chờ duyệt |
| U10 | Mọi người | Chuông chỉ đếm, chưa có danh sách thông báo theo thời gian, chưa đánh dấu đã đọc | 🟢 | Hộp thông báo đầy đủ |
| U11 | Quản trị | Quên mật khẩu phải nhờ quản trị đặt lại; chưa có tự đặt lại qua email | 🟢 | Khi có SMTP |

## 4. Góc nhìn khách hàng – "Tôi được gì?"
| # | Vấn đề | Mức | Đề xuất |
|---|---|---|---|
| K1 | Phiếu **chưa có logo, thông tin công ty thật, ảnh chữ ký**; chưa đối chiếu bố cục phiếu ASIA đang dùng | 🔴 | ASIA gửi 3 phiếu thật/nhóm → chỉnh mẫu in từng nhóm cho khớp |
| K2 | **Không nhận phiếu qua email** từ phần mềm | 🔴 | Gửi email tự động khi phát hành (PDF + đường dẫn xác thực), ghi nhận đã gửi |
| K3 | Không biết mẫu đang ở bước nào, khi nào xong | 🟠 | Email xác nhận khi nhận mẫu (số phiếu, hạn trả); cổng khách (C5) |
| K4 | Trang xác thực QR chỉ tiếng Việt; một số tổ chức chứng nhận cần **song ngữ** | 🟢 | Tùy chọn phiếu/trang xác thực song ngữ Việt–Anh |
| K5 | Hạn trả tính đúng ngày làm việc nhưng **thời gian chuẩn của từng chỉ tiêu trong bảng giá đang trống** → hạn trả dựa trên công đoạn ước tính | 🟠 | ASIA điền thời gian chuẩn từng chỉ tiêu (Danh mục) |

## 5. Góc nhìn kỹ thuật vận hành
| # | Vấn đề | Mức | Đề xuất |
|---|---|---|---|
| T1 | **Chưa chạy Docker + PostgreSQL thật**; kiểm thử chỉ trên CSDL nhúng | 🔴 | Dựng VPS thử nghiệm; chạy toàn bộ kiểm thử trên PostgreSQL; diễn tập khôi phục trên VPS |
| T2 | Hàng đợi soát xét/duyệt **truy vấn lặp từng mẫu** – chậm khi 100+ mẫu/ngày (≈ 2.000 mẫu/tháng) | 🟠 | Gộp truy vấn; đo thời gian với 5.000 mẫu giả lập (mục tiêu < 1 s/màn hình) |
| T3 | Chỉ có kiểm thử từng phần; **chưa có kiểm thử tự động bấm qua giao diện** cả luồng | 🟠 | Bộ kiểm thử giao diện tự động cho 5 luồng chính |
| T4 | Chưa có Content-Security-Policy; chưa kiểm thử xâm nhập | 🟠 | CSP có nonce; thuê chuyên gia kiểm thử trước khi mở Internet |
| T5 | Dữ liệu cá nhân (Luật 91/2025): chưa có văn bản chính sách, chưa có thời hạn lưu/xóa dữ liệu liên hệ khách | 🟠 | Chính sách + chức năng xuất/xóa dữ liệu theo yêu cầu; nhờ luật sư rà |

---

## 6. Lộ trình đề xuất
**Đợt A – trước khi chạy song song (≈ 2 tuần, 🔴):**
1. Ngày hiệu lực cho cấu hình + chuẩn bị QCVN 16:2026 (E1)
2. Dựng VPS thử nghiệm, chạy trên PostgreSQL thật, sao lưu tự động ra ngoài (T1, C6)
3. Mẫu in theo phiếu thật ASIA + logo + ảnh chữ ký + **Biên bản thử nghiệm** (K1, E2)
4. Gửi email kết quả và xác nhận nhận mẫu (K2, K3 phần email)
5. Lưới khai mẫu như Excel + nhập từ file Excel (U1)
6. Lưu nháp khi mất mạng (U5); kiểm tra đủ viên dự phòng khi thử lại (E5)
7. Buổi đối chiếu tiêu chuẩn có "phiếu đối chiếu" cho QLKT (E10)
8. Báo giá → phiếu yêu cầu (C1)

**Đợt B – trong 1–2 tháng chạy thật (🟠):** ma trận năng lực (E4), độ không đảm bảo đo (E3), ảnh mẫu khi nhận (E6), thiết bị giữa kỳ & hệ số hiệu chính (E7), gói chỉ tiêu (U3), nhiều nhóm/phiếu (U2), quét QR vào ô nhập (U4), xem trước PDF khi soát xét (U8), thông báo email/Zalo (U9), doanh thu & tải công việc (C2, C4), cổng khách (C5), hiệu năng (T2), kiểm thử giao diện (T3), PVC-U + nhóm thứ 7 (C7).

**Đợt C – sau (🟢):** hóa đơn điện tử, ký số, hệ thống quản lý chất lượng mở rộng, song ngữ, AI đọc email/ảnh để tạo phiếu yêu cầu, các nhóm vật liệu còn lại.

## 7. Cần ASIA trả lời để làm Đợt A
1. Ngày ASIA muốn chạy song song? Có VPS thử nghiệm chưa?
2. Gửi 3 phiếu kết quả thật mỗi nhóm + logo + ảnh chữ ký (TNV, TP, GĐ) + mẫu biên bản đang dùng.
3. Địa chỉ email gửi kết quả (tên miền công ty) – để cấu hình gửi thư (thông tin đăng nhập đặt trong tệp `.env`, không gửi qua chat).
4. Nhóm vật liệu thứ 7 là gì? Có làm ống PVC-U thường xuyên không?
5. Có cần cổng khách hàng và báo giá ngay từ đầu không?
