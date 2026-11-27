# Tài liệu 08 – PHẢN BIỆN TOÀN DIỆN PHẦN MỀM ASIA LIMS (bản 2, chi tiết)
*27/11/2026 · Đánh giá phần mềm đã xây qua B1–B13 (bản Git `5eb0833`). Người đánh giá đóng 4 vai: **CEO** · **chuyên gia kiểm định / đánh giá viên ISO/IEC 17025** · **người dùng hằng ngày** (tiếp nhận, thử nghiệm viên, trưởng phòng, giám đốc, kế toán, QLKT, quản trị) · **khách hàng** (tổ chức chứng nhận, nhà sản xuất).*

---

## 0. CÁCH ĐÁNH GIÁ
| Việc đã làm | Cách làm | Kết quả |
|---|---|---|
| Đối chiếu thiết kế → phần mềm | So từng mục trong Tài liệu 03: 25 màn hình (S01–S25), 13 cờ nghi ngờ (K01–K13), 9 phần của biểu mẫu tính, mô hình dữ liệu | Mục 2 |
| Rà mã nguồn | Đọc lại các tệp xử lý nghiệp vụ (`lab-core`, `report-core`, `run`, các thao tác máy chủ), tìm lỗi logic | Mục 3 – 14 lỗi kèm vị trí tệp |
| Chạy thử | Trình duyệt ở 3 cỡ màn hình (máy tính, máy bàn 768 px, điện thoại 375 px), đăng nhập vai Thử nghiệm viên, Trưởng phòng, Giám đốc | Mục 6 |
| Đối chiếu chuẩn mực | ISO/IEC 17025:2017 theo từng điều; NĐ 14/2026, Luật 91/2025, NĐ 23/2025, NĐ 254/2026, QCVN 16:2023 → 2026 | Mục 4, 5 |
| So với Excel ASIA | 7 tệp Excel và phiếu kết quả đang in | Mục 7 |

**Mức độ:** 🔴 **Chặn** – phải xong trước khi chạy song song · 🟠 **Cao** – trong tháng đầu chạy thật · 🟡 **Vừa** – trong 3 tháng · 🟢 **Sau**.
**Công:** ước tính ngày làm việc của Claude Code (chưa tính thời gian ASIA trả lời, xác minh).

---

## 1. TÓM TẮT CHO BAN GIÁM ĐỐC

### 1.1. Chấm điểm
| Tiêu chí | Điểm /10 | Vì sao |
|---|---|---|
| Đúng chuyên môn tính toán | **8,0** | Công thức, loại mẫu lệch, làm tròn, so mức yêu cầu đều kiểm thử bằng số liệu Excel thật; phát hiện 4 chỗ Excel sai |
| Toàn vẹn dữ liệu & truy vết | **6,0** | Nhật ký thao tác, bốn mắt, mã băm PDF tốt; nhưng **số đo gốc bị ghi đè khi sửa, không giữ bản trước** (trái ISO 17025 mục 7.5) |
| Đủ chức năng theo thiết kế | **7,0** | 21/25 màn hình có; thiếu danh sách mẫu & phân công (S06), loại sản phẩm & gói thử (S17), khuôn đánh số/mẫu tem (một phần S20), 2/13 cờ (K03, K10) |
| Trải nghiệm người dùng | **6,5** | Tính ngay khi gõ, màn hình theo vai trò, chạy được trên máy tính bảng; nhưng khai mẫu bằng chuỗi “;”, chưa nhận số kiểu 1.466,25, thử nghiệm viên không thấy lý do bị trả lại, mất mạng mất dữ liệu |
| Phục vụ khách hàng | **4,0** | Không gửi email, không cổng khách, không báo giá, phiếu chưa có logo/chữ ký, chưa có biên bản thử nghiệm |
| Quản trị doanh nghiệp | **5,5** | Công nợ, KPI, truy vết có; thiếu doanh thu, báo giá, hợp đồng, báo cáo năm cho Sở Xây dựng |
| An toàn thông tin | **7,0** | Phân quyền ở máy chủ, 2 lớp, nhật ký; **1 lỗi đăng nhập có thể lộ mật khẩu lên thanh địa chỉ**, chưa có CSP, chưa kiểm thử xâm nhập |
| Sẵn sàng vận hành | **3,5** | Chưa từng chạy trên VPS/PostgreSQL thật; cấu hình còn nháp; căn cứ kỹ thuật phần lớn chưa xác minh; chưa có dữ liệu nhân sự/thiết bị thật |
| **Bình quân** | **5,9** | Nền móng tốt (≈ 70 % đường), phần còn lại là "lớp hoàn thiện để dùng thật" |

### 1.2. Mười vấn đề nghiêm trọng nhất
| # | Vấn đề | Góc nhìn | Mức |
|---|---|---|---|
| 1 | **Số đo gốc bị ghi đè khi sửa** – không còn giá trị ban đầu, ai sửa, lúc nào, vì sao (K10 chưa làm) | ISO 17025 7.5.2, 7.11 | 🔴 |
| 2 | **Biểu mẫu đăng nhập có thể đưa mật khẩu lên thanh địa chỉ** nếu bấm trước khi trang tải xong | Bảo mật | 🔴 |
| 3 | **Mức yêu cầu không có ngày hiệu lực** – QCVN 16:2026 dự kiến áp dụng 01/01/2027 (còn ~5 tuần) | Pháp lý | 🔴 |
| 4 | **Chưa chạy trên máy chủ thật** (Docker + PostgreSQL) | Vận hành | 🔴 |
| 5 | **Thử nghiệm viên không thấy lý do bị trả lại**; không có màn hình danh sách mẫu & phân công (S06) | Người dùng | 🔴 |
| 6 | **Thiếu Biên bản thử nghiệm**; phiếu chưa khớp mẫu thật, chưa logo, chưa ảnh chữ ký, chưa ghi chỉ tiêu ngoài phạm vi công bố năng lực | Khách hàng, ISO 7.8 | 🔴 |
| 7 | **Không gửi kết quả qua email**, không xác nhận nhận mẫu cho khách | Khách hàng | 🔴 |
| 8 | **Báo cáo hằng năm cho Sở Xây dựng (NĐ 14/2026, trước 15/12)** – phần mềm chưa xuất được số liệu | Pháp lý | 🔴 (hạn 15/12/2026) |
| 9 | Thử lại **không kiểm tra còn đủ viên dự phòng**; sau khi nhận không thêm/hủy được từng mẫu, từng chỉ tiêu | Chuyên môn | 🔴 |
| 10 | **Hiệu năng chưa kiểm**: hàng đợi soát xét/duyệt và chuông thông báo chạy nhiều truy vấn lặp – có nguy cơ chậm ở 2.000 mẫu/tháng | Kỹ thuật | 🟠 |

---

## 2. ĐỐI CHIẾU THIẾT KẾ → PHẦN MỀM

### 2.1. 25 màn hình (Tài liệu 03 mục 13.3)
| Mã | Màn hình | Trạng thái | Ghi chú phản biện |
|---|---|---|---|
| S01 | Đăng nhập + 2 lớp | ✅ (lỗi 3.1) | Biểu mẫu thiếu `method="post"` – xem lỗi B01 |
| S02 | Hôm nay | ✅ | Thiếu: lý do bị trả lại, cảnh báo thiết bị cần ghi nhiệt độ (tủ sấy, bể ngâm) |
| S03 | Danh sách phiếu yêu cầu | ✅ | Thiếu lọc theo khách/ngày, thiếu cột thành tiền, chưa phân trang (giới hạn 100) |
| S04 | Tạo phiếu – hàng loạt, giá áp dụng | ⚠️ một phần | Dán chuỗi “;” thay cho lưới; một phiếu một nhóm; không gói thử; không số hợp đồng; không người lấy mẫu |
| S05 | Nhận mẫu – kiểm đủ – phân viên – tem | ✅ | Thiếu ảnh mẫu khi nhận; tem không cấu hình được khổ/nội dung |
| **S06** | **Danh sách mẫu + điều chỉnh phân công** | ❌ **chưa có** | Hàm phân công đã viết (`assignAction`) nhưng **không màn hình nào dùng** – Trưởng phòng không giao việc được |
| S07 | Phiên thử | ✅ | Thiếu lưu khi mất mạng; chế độ thẻ cho điện thoại; quét tem để nhảy tới mẫu |
| S08 | Ghi môi trường | ✅ một phần | Ghi theo phòng; **chưa ghi theo thiết bị** (tủ sấy 105–110 °C, bể ngâm 27 ± 2 °C) |
| S09 | Soát xét theo ngoại lệ | ✅ | Thiếu xem trước PDF; chưa đưa K13 (thiếu ảnh phiếu giấy) vào danh sách cảnh báo |
| S10 | Duyệt hàng loạt | ✅ | Tạo PDF tuần tự trong một lần bấm – 50–100 phiếu có thể quá thời gian chờ |
| S11 | Chi tiết mẫu (dòng thời gian) | ✅ | Thiếu ảnh mẫu, chưa hiện lịch sử sửa số liệu (vì chưa lưu) |
| S12 | Tra cứu & Excel | ✅ | Giới hạn 300 dòng trên màn hình; chưa lưu bộ lọc hay dùng |
| S13 | Mẫu lưu & hủy | ✅ | Chưa nhắc tự động khi đến hạn; chưa in biên bản hủy mẫu |
| S14 | Công nợ & thu tiền | ✅ | Thiếu hóa đơn, tuổi nợ theo ngày phát hành, nhắc nợ |
| S15 | Danh mục | ✅ | Chứng chỉ nhân viên là chữ tự do, chưa gắn phép thử |
| S16 | Chỉ tiêu & đơn giá | ✅ | 21 chỉ tiêu bổ sung chưa có giá; thời gian chuẩn (ngày) còn trống hết |
| **S17** | **Loại sản phẩm, số mẫu, gói thử** | ❌ **chưa có màn hình** | Số mẫu chỉ sửa qua tệp; gói thử chưa có |
| S18 | Cấu hình (xem – sửa bảng – chạy thử – duyệt) | ✅ | Thiếu **ngày hiệu lực**; chưa xem "tác động" (bao nhiêu mẫu đang thử bị ảnh hưởng) như thiết kế |
| S19 | Người dùng, vai trò, ủy quyền | ✅ | Chưa có tự đặt lại mật khẩu qua email |
| S20 | Khuôn đánh số, ngày nghỉ, cấu hình chung, mẫu tem | ⚠️ | Ngày nghỉ & thông tin công ty có; **khuôn đánh số và mẫu tem đang cố định trong mã** |
| S21 | Nhật ký | ✅ | Chưa xuất được nhật ký ra Excel cho đánh giá viên |
| S22 | Tổng quan & KPI | ✅ | Thiếu doanh thu, so mốc Excel, biểu đồ xu hướng |
| S23 | Xác thực phiếu công khai | ✅ | Tốt về bảo mật dữ liệu; chưa song ngữ |
| S24 | Thầu phụ | ✅ | Chưa đánh giá nhà thầu phụ (năng lực, chứng chỉ, hạn) |
| S25 | Sự không phù hợp | ✅ | Thiếu phân tích nguyên nhân, hành động khắc phục có hạn & kiểm tra hiệu lực |

### 2.2. 13 cờ nghi ngờ (Tài liệu 03 mục 23.1)
| Cờ | Nội dung | Trạng thái |
|---|---|---|
| K01 | Ngoài dải hợp lý | ✅ chặn |
| K02 | Viên lệch nhiều | ⚠️ chỉ có ở bùn bụi sét (2 lần thử lệch > 0,5 %); chưa có cho mọi phép thử |
| **K03** | **Lệch xa lịch sử cùng nhà sản xuất/mỏ** | ❌ **chưa làm** |
| K04 | Tên mẫu mâu thuẫn thuộc tính | ✅ cảnh báo (thiết kế ghi “chặn”) – chỉ nhận ra mác gạch và cỡ hạt |
| K05 | Nhận thiếu số lượng | ✅ (chưa có số mẫu cho cát, keo, ống) |
| K06 | Thiết bị quá hạn | ✅ chặn khi mở phiên |
| K07 | Môi trường | ✅ (phòng); chưa theo thiết bị |
| K08 | Sai lệch công đoạn | ✅ |
| K09 | Cấu hình 🟡 | ✅ tick xác nhận |
| **K10** | **Sửa số liệu sau khi nộp phải ghi lý do** | ❌ **chưa làm** – và số cũ bị ghi đè |
| K11 | Giá lệch quá giới hạn | ✅ |
| K12 | Số liệu “quá đẹp” | ✅ đơn giản (≥ 60 % giá trị trùng) |
| K13 | Phiếu giấy chưa có ảnh | ⚠️ chỉ hiện nhãn ở phiên thử; **soát xét/duyệt không cảnh báo** |

### 2.3. Biểu mẫu tính – 9 phần (Tài liệu 03 mục 4.2)
| Phần | Trạng thái |
|---|---|
| 1. Thông tin chung (thiết bị dùng, môi trường, thuê ngoài) | ⚠️ chưa khai **loại thiết bị bắt buộc** cho từng phép thử → phiên thử chọn thiết bị nào cũng được |
| 2. Công đoạn & thời gian | ✅ |
| 3. Số mẫu & phân viên | ✅ gạch, đá, gạch BT; ❌ cát, keo, ống |
| 4. Tham số từ tiếp nhận | ✅ |
| 5. Hằng số & bảng tra | ✅ |
| 6. Trường nhập + dải hợp lý | ✅ (chỉ nhận số theo hàng; chưa có ô chọn theo hàng – ví dụ kiểu phá hoại keo) |
| 7. Công thức | ✅ |
| 8. Loại mẫu lệch | ✅ |
| 9. Kết quả, mẫu in, tự phát hiện sai lệch phương pháp | ✅ kết quả & cảnh báo; ⚠️ mẫu in chung cho mọi nhóm |

### 2.4. Nhóm vật liệu
| Nhóm | Biểu mẫu | Số mẫu | Ca kiểm tra số liệu thật | Ghi chú |
|---|---|---|---|---|
| Gạch đất sét | 3 (thiếu kích thước–khuyết tật, KLTT, độ rỗng, vết tróc vôi) | ✅ | ✅ | 4/7 chỉ tiêu trong bảng giá chưa có biểu mẫu |
| Cốt liệu lớn | 7 | ✅ | ✅ | Thiếu KLR–KLTT–hút nước, KL xốp–độ hổng, độ ẩm, hạt mềm yếu |
| Cốt liệu mịn | 5 | ❌ | ✅ | Thiếu hạt sét, KLR–KLTT, độ ẩm |
| Gạch bê tông | 5 | ✅ | ✅ | |
| Keo dán gạch | 5 | ❌ | ✅ (dựng lại lực từ ứng suất) | |
| Ống HDPE | 12 | ❌ | ✅ | **Ống PVC-U có sheet trong Excel nhưng chưa cấu hình** |
| Gạch tự chèn (nhóm 8) | ❌ | ❌ | – | Có trong bảng giá; có thể là nhóm thứ 7 ASIA nói tới |
| 11 nhóm còn lại (bê tông, xi măng, thép, đất…) | ❌ | – | – | Nhập kết quả trực tiếp, cờ “soát xét kỹ” |

---

## 3. LỖI & THIẾU SÓT TÌM THẤY KHI RÀ MÃ NGUỒN
| Mã | Vị trí | Hiện tượng | Hậu quả | Mức | Cách sửa | Công |
|---|---|---|---|---|---|---|
| B01 | `app/src/app/(auth)/dang-nhap/login-form.tsx:59` | Biểu mẫu không có `method="post"`; ô có `name="password"` | Bấm Đăng nhập khi trang chưa tải xong → trình duyệt gửi `?email=…&password=…` lên thanh địa chỉ, vào lịch sử và nhật ký máy chủ | 🔴 | Thêm `method="post"` + khóa nút tới khi trang sẵn sàng; bỏ `name` ô mật khẩu | 0,2 |
| B02 | `app/src/lib/lab-core.ts:321` | Lưu số liệu **ghi đè** `inputs` và `result` | Mất giá trị gốc; không chứng minh được ai sửa gì (ISO 7.5.2) | 🔴 | Bảng lịch sử số liệu (giá trị cũ → mới, người, lúc, lý do); sửa sau khi đã nộp bắt buộc lý do (K10) | 1,5 |
| B03 | `app/src/lib/lab-core.ts:306` | Sửa một mẫu đã “Xong” (rời ô) tự chuyển về “Đến hạn” cho tới khi bấm lại | Mẫu tưởng đã nộp mà chưa nộp; trưởng phòng không thấy | 🟠 | Giữ trạng thái, đánh dấu “có thay đổi chưa nộp”, nhắc khi đóng phiên | 0,5 |
| B04 | `app/src/lib/lab-core.ts:316` | Thử lại ghi phân viên “viên dự phòng”, không kiểm còn viên | Không phát hiện thiếu mẫu để báo khách | 🔴 | Đếm viên đã dùng/còn lại; thiếu → cờ chặn + việc cho tiếp nhận | 0,5 |
| B05 | `session-entry.tsx:30`, `trial-calc.tsx:11` | Chỉ đổi dấu phẩy đầu tiên: `1.466,25` → lỗi; `4.710` (nghìn) → hiểu thành 4,71 | Người quen kiểu số Việt Nam gõ sai/bị chặn; dải hợp lý cứu được phần lớn nhưng không phải tất cả | 🟠 | Bộ đọc số Việt Nam: nhận dấu chấm nghìn khi có phẩy thập phân, hỏi lại khi mơ hồ | 0,3 |
| B06 | `app/src/lib/report-core.ts` (`sampleIssues`) | Không đưa K13 (phiếu giấy thiếu ảnh) vào cảnh báo soát xét/duyệt | Phiếu phát hành không có bằng chứng số liệu gốc | 🟠 | Thêm cờ K13 vào danh sách vấn đề | 0,2 |
| B07 | `app/src/app/(app)/ket-qua/actions.ts:71` | Duyệt N phiếu tạo N PDF tuần tự trong một yêu cầu | 50–100 phiếu → chậm, có thể quá thời gian chờ, người duyệt tưởng treo | 🟠 | Duyệt ghi nhận ngay, tạo PDF chạy nền + thanh tiến độ “Đang tạo 13 PDF…” (như thiết kế) | 1 |
| B08 | `app/src/lib/queue-data.ts:20` | Mỗi mẫu gọi riêng `sampleIssues` (5–6 truy vấn/mẫu) | 200 mẫu chờ → > 1.000 truy vấn mỗi lần mở trang | 🟠 | Gộp truy vấn theo lô; phân trang | 1 |
| B09 | `app/src/app/(app)/layout.tsx:53` | Chuông chạy ~10 truy vấn đếm ở **mọi trang** | Mỗi lần chuyển trang chậm thêm | 🟡 | Đếm gộp 1 truy vấn + lưu đệm 30 giây | 0,3 |
| B10 | Toàn bộ trang Hôm nay/phiên thử | `reviewNote` (lý do trả lại) **không hiện cho thử nghiệm viên** | Thử nghiệm viên không biết sửa gì | 🔴 | Hiện lý do ở Hôm nay, ở thẻ mẫu trong phiên thử, trong chuông | 0,3 |
| B11 | `assignAction` (phien-thu/actions.ts) | Có hàm phân công nhưng không màn hình nào gọi | Không phân công được; mọi mẫu “chưa giao” hiện cho mọi người | 🔴 | Màn hình S06 | 1 |
| B12 | `report-pdf.tsx` | Phiếu chưa ghi **quy tắc ra quyết định** khi in kết luận; chưa đánh dấu chỉ tiêu ngoài danh mục tự công bố năng lực | Trái ISO 7.8.6; khách hiểu nhầm phạm vi năng lực | 🔴 | Thêm câu quy tắc quyết định khi có kết luận; ký hiệu (**) cho chỉ tiêu ngoài phạm vi công bố | 0,3 |
| B13 | `db/schema/lab.ts` | Thiếu trường **số hợp đồng**, **người lấy mẫu**, **có/không mẫu lưu** – phiếu ống HDPE và cát của ASIA đang in các trường này | Phiếu thiếu thông tin so với phiếu hiện hành | 🔴 | Thêm trường + in phiếu | 0,3 |
| B14 | Tiếp nhận sau xác nhận | Không thêm được mẫu/chỉ tiêu, không hủy riêng một mẫu/chỉ tiêu (chỉ hủy cả phiếu khi chưa có số liệu) | Khách gửi bổ sung phải lập phiếu mới; hủy một mẫu hỏng không làm được | 🔴 | “Bổ sung vào phiếu” (tạo chỉ định mới) và “Hủy chỉ tiêu/mẫu có lý do” | 1 |

---

## 4. ĐỐI CHIẾU ISO/IEC 17025:2017
| Điều | Yêu cầu | Phần mềm | Khoảng trống | Mức |
|---|---|---|---|---|
| 6.2 | Năng lực nhân sự, **ủy quyền** người thực hiện/soát xét/phát hành theo từng phép thử | Vai trò + chứng chỉ theo “lĩnh vực” (chữ tự do) | Ma trận Người × Phép thử (thử / soát xét / ký, hiệu lực); chặn phân công & bốn mắt theo ma trận; nhắc chứng chỉ hết hạn | 🟠 |
| 6.3 | Điều kiện môi trường | Ghi theo phòng, giới hạn theo phép thử (keo) | Ghi theo thiết bị (tủ sấy, bể ngâm, buồng dưỡng hộ); cảnh báo khi chưa ghi | 🟡 |
| 6.4 | Thiết bị: hiệu chuẩn, **kiểm tra giữa kỳ**, **hệ số hiệu chính**, hồ sơ bảo trì/hỏng hóc, nhận diện tình trạng | Hạn hiệu chuẩn + chặn dùng | Kiểm tra giữa kỳ có lịch; hệ số hiệu chính đưa vào công thức (máy nén); nhật ký bảo trì/hỏng → cờ truy vết | 🟠 |
| 6.5 | Liên kết chuẩn đo lường | – | Đính kèm giấy chứng nhận hiệu chuẩn (tệp) | 🟡 |
| 6.6 | Sản phẩm/dịch vụ bên ngoài (thầu phụ, nhà cung cấp) | Gửi/nhận thầu phụ | Đánh giá & phê duyệt nhà thầu phụ (phạm vi, hạn), báo khách trước khi thuê ngoài | 🟡 |
| 7.1 | Xem xét yêu cầu | ✅ có, bắt buộc ghi xử lý | Thông báo khách bằng văn bản (email) khi thuê ngoài/không đủ năng lực | 🟠 |
| 7.2 | Lựa chọn, kiểm tra xác nhận phương pháp | ✅ sổ xác minh, ca kiểm tra | Hồ sơ kiểm tra xác nhận phương pháp (verification) theo từng phép thử – có thể gắn vào sổ xác minh | 🟡 |
| 7.4 | Xử lý mẫu: nhận diện, tình trạng, bảo quản, lưu, hủy | ✅ mã mẫu, tem QR, giao nhận, lưu/hủy | Ảnh mẫu khi nhận; biên bản hủy mẫu; ghi “không có mẫu lưu” | 🟠 |
| **7.5** | **Hồ sơ kỹ thuật – sửa đổi phải truy được bản trước, người sửa, ngày** | ⚠️ nhật ký thao tác có, **số đo bị ghi đè** | Lịch sử từng giá trị đo (B02) | 🔴 |
| 7.6 | Độ không đảm bảo đo | ❌ | Khai U theo phép thử (giá trị tuyệt đối/tương đối hoặc ngân sách), in khi khách cần hoặc khi dùng quy tắc quyết định có U | 🟠 |
| 7.7 | Bảo đảm giá trị kết quả: kiểm soát nội bộ, **thử nghiệm thành thạo / so sánh liên phòng** | ❌ (K03 chưa có) | Biểu đồ kiểm soát theo nhà sản xuất/mỏ, thử lặp, ghi nhận PT | 🟡 |
| 7.8.2 | Nội dung phiếu: định danh duy nhất, trang x/y, phương pháp, ngày, người phê duyệt, sai lệch… | ✅ phần lớn | Logo & địa chỉ thật, ảnh chữ ký, ngày lấy mẫu/người lấy mẫu, số hợp đồng | 🔴 |
| 7.8.6 | Tuyên bố phù hợp – **nêu quy tắc ra quyết định** | ⚠️ có tùy chọn in kết luận, **không in quy tắc** | B12 | 🔴 |
| 7.8.8 | Sửa đổi phiếu sau phát hành | ✅ bản thay thế -R1 có lý do | Thông báo khách tự động khi có bản thay thế | 🟠 |
| 7.9 | **Khiếu nại** | ❌ | Ghi nhận khiếu nại, xử lý, phản hồi, nối sự không phù hợp | 🟡 |
| 7.10 | Công việc không phù hợp | ✅ | Phân tích nguyên nhân, hành động khắc phục có hạn & kiểm tra hiệu lực | 🟡 |
| 7.11 | Kiểm soát dữ liệu & quản lý thông tin (phần mềm phải được xác nhận, bảo vệ, sao lưu) | ✅ kiểm thử tự động, sao lưu + diễn tập, phân quyền | **Hồ sơ xác nhận phần mềm** (tài liệu “validation”) cho đánh giá viên; lịch sử số liệu (B02) | 🟠 |
| 8.3–8.9 | Hệ thống quản lý: tài liệu, hồ sơ, rủi ro, cải tiến, đánh giá nội bộ, xem xét lãnh đạo | ❌ ngoài phạm vi GĐ 1 | Module chất lượng mở rộng | 🟢 |

---

## 5. ĐỐI CHIẾU QUY ĐỊNH VIỆT NAM
| Văn bản | Yêu cầu liên quan | Hiện trạng | Việc cần làm | Mức |
|---|---|---|---|---|
| NĐ 14/2026 (bỏ LAS-XD, tự công bố) | Công khai danh mục năng lực; **báo cáo hằng năm cho Sở Xây dựng trước 15/12** | Có cờ “tự công bố” từng chỉ tiêu; chưa có báo cáo | Màn hình xuất danh mục năng lực đã công bố + **báo cáo năm** (số lượng mẫu/chỉ tiêu, nhân sự, thiết bị) – hạn gần nhất 15/12/2026 | 🔴 |
| QCVN 16:2023 → dự thảo QCVN 16:2026 (hiệu lực dự kiến 01/01/2027) | Mức yêu cầu thay đổi theo ngày | Chưa có ngày hiệu lực | Ngày hiệu lực cho bộ mức yêu cầu; theo dõi khi văn bản chính thức ban hành | 🔴 |
| Luật 91/2025 + NĐ 356/2025 (dữ liệu cá nhân) | Thông báo xử lý, mục đích, thời hạn lưu, quyền yêu cầu xóa; bảo vệ dữ liệu | Lưu tên, SĐT, email người liên hệ; nhật ký truy cập | Chính sách xử lý dữ liệu, thời hạn lưu, xuất/xóa dữ liệu liên hệ; **nhờ luật sư rà** | 🟠 |
| NĐ 23/2025 (chữ ký điện tử, ký số từ xa) | Phiếu điện tử có giá trị pháp lý khi ký số | Chưa ký số; PDF có mã băm + QR | Bước 1 ảnh chữ ký; bước 2 ký số từ xa qua tổ chức CA | 🟡 |
| NĐ 254/2026 (hóa đơn điện tử) | Xuất hóa đơn điện tử | Chưa có | Kết nối nhà cung cấp hóa đơn khi ASIA chọn | 🟢 |
| Lưu trữ hồ sơ | Thời hạn lưu hồ sơ thử nghiệm (đề xuất ≥ 5 năm) | Không xóa cứng, sao lưu 30 bản + tháng | Chính sách lưu trữ dài hạn & lưu trữ ngoại tuyến hằng năm | 🟡 |

---

## 6. NGƯỜI DÙNG – ĐI TỪNG BƯỚC THEO VAI TRÒ

### 6.1. Nhân viên tiếp nhận (15–30 phiếu/ngày)
| Bước | Hiện tại | Vướng | Đề xuất | Mức |
|---|---|---|---|---|
| Nhận email khách | Đọc email, gõ tay vào phần mềm | Mất 3–5 phút/phiếu | **Dán nội dung email hoặc kéo tệp đính kèm (ảnh/PDF biên bản giao mẫu) → AI đọc và điền sẵn khách, mẫu, chỉ tiêu** để người dùng kiểm tra | 🟠 |
| Khai mẫu | Dán chuỗi cách nhau “;” | Sai thứ tự cột không biết; không sửa trên lưới | **Lưới như Excel**: thêm/xóa dòng, dán khối, chọn mác/cỡ hạt bằng danh sách, kiểm tra ngay từng ô | 🔴 |
| Chọn chỉ tiêu | Tick từng ô trong danh sách dài | Chậm, dễ sót | **Gói thử** theo loại sản phẩm & mục đích (ví dụ “Hợp quy QCVN 16 – gạch đất sét”) | 🟠 |
| Mẫu nhiều nhóm | Phải lập nhiều phiếu | Khách gửi gạch + cát cùng biên bản | Cho nhiều nhóm trong một phiếu, phiếu kết quả tách theo nhóm/mẫu | 🟠 |
| Sau xác nhận | Không thêm/hủy từng mẫu | Khách bổ sung phải lập phiếu mới | B14 | 🔴 |
| Trả kết quả | Tải PDF rồi tự gửi email, quay lại bấm “đã trả” | 3 thao tác, dễ quên ghi nhận | **Gửi email từ phần mềm** (mẫu thư theo khách, đính kèm PDF, tự ghi “đã trả”) | 🔴 |

### 6.2. Thử nghiệm viên (máy tính bảng cạnh máy)
| Bước | Vướng | Đề xuất | Mức |
|---|---|---|---|
| Mở Hôm nay | Không thấy mẫu bị trả lại vì lý do gì (B10) | Khối “Bị trả lại” lên đầu, kèm lý do | 🔴 |
| Tìm mẫu trên kệ | QR tem mở trang chi tiết mẫu | Quét tem khi đang trong phiên → nhảy tới đúng thẻ mẫu; quét ở Hôm nay → mở phiên của phép thử đó | 🟠 |
| Nhập số | Kiểu số 1.466,25 bị báo lỗi (B05); mất mạng mất số | Bộ đọc số Việt Nam; lưu nháp trên máy + đồng bộ | 🔴 |
| Điện thoại | Lưới nhiều cột phải cuộn ngang ở 375 px | Chế độ thẻ: mỗi viên một khối, bàn phím số lớn, nút “Viên tiếp →” | 🟠 |
| Ghi kiểu phá hoại keo, ghi chú từng viên | Không có ô | Ô chọn/ô chữ theo hàng | 🟡 |
| Máy nén xuất dữ liệu | Đã dán khối được | Bước sau: nhận tệp CSV của máy (đặt tên cột) | 🟢 |

### 6.3. Trưởng phòng
| Vướng | Đề xuất | Mức |
|---|---|---|
| Không có màn hình phân công & tải việc (B11) | S06: danh sách mẫu lọc theo nhóm/trạng thái/người, kéo-thả hoặc chọn nhiều để giao | 🔴 |
| Soát xét không xem trước phiếu | Nút “Xem trước PDF” (bản nháp có chữ “BẢN NHÁP”) | 🟠 |
| Không biết kết quả bất thường so với lịch sử | K03: so với kết quả cùng nhà sản xuất/mỏ 6 tháng gần nhất | 🟡 |

### 6.4. Giám đốc
| Vướng | Đề xuất | Mức |
|---|---|---|
| Không được báo khi có phiếu chờ duyệt | Email/Zalo cuối ngày + khi có phiếu gấp | 🟠 |
| Duyệt 50 phiếu chờ lâu (B07) | Tạo PDF chạy nền | 🟠 |
| Không thấy doanh thu, lợi nhuận theo nhóm, khách lớn | Báo cáo doanh thu (ngày/tháng/khách/nhóm/nhân viên), so cùng kỳ | 🟠 |
| Cấu hình chờ duyệt: chưa thấy “tác động” | Hiện số mẫu đang thử dùng bản cũ, so kết quả cũ/mới trên mẫu đã phát hành gần đây | 🟡 |

### 6.5. Kế toán
| Vướng | Đề xuất | Mức |
|---|---|---|
| Không báo giá, không hợp đồng | Báo giá → chấp nhận → phiếu yêu cầu; hợp đồng khung theo khách (đơn giá riêng, hạn mức nợ) | 🔴 báo giá / 🟠 hợp đồng |
| Tuổi nợ tính từ ngày nhận mẫu | Tùy chọn tính từ ngày phát hành/ngày hóa đơn | 🟡 |
| Không nhắc nợ | Danh sách nhắc + mẫu email nhắc | 🟡 |

### 6.6. Quản lý kỹ thuật
| Vướng | Đề xuất | Mức |
|---|---|---|
| 13 căn cứ 🔴 cần đối chiếu, chưa có cách làm nhanh | “Phiếu đối chiếu” in cho từng mục: điều khoản cần xem, giá trị phần mềm đang dùng, ô tick, chỗ dán ảnh trang tiêu chuẩn | 🔴 |
| Số mẫu, gói thử chỉ sửa qua tệp | Màn hình S17 | 🟠 |
| Không khai loại thiết bị bắt buộc theo phép thử | Thêm vào biểu mẫu → phiên thử chỉ cho chọn thiết bị đúng loại | 🟠 |

### 6.7. Quản trị
| Vướng | Đề xuất | Mức |
|---|---|---|
| Khuôn đánh số cố định trong mã | Cấu hình khuôn (S20) | 🟡 |
| Đặt lại mật khẩu thủ công | Tự đặt lại qua email (khi có máy chủ thư) | 🟡 |
| Xuất nhật ký cho đánh giá viên | Xuất Excel theo khoảng ngày/đối tượng | 🟡 |

---

## 7. KHÁCH HÀNG & SO VỚI PHIẾU ĐANG DÙNG
| # | Vấn đề | Mức |
|---|---|---|
| KH1 | Phiếu chưa có **logo, tên/địa chỉ công ty thật, ảnh chữ ký 3 cấp** | 🔴 |
| KH2 | Phiếu thật của ASIA có: **số hợp đồng** (ống HDPE), **người lấy mẫu**, “mẫu được chuyên gia đánh giá lấy, niêm phong”, **trọng lượng mẫu, có/không mẫu lưu** (cát), **căn cứ yêu cầu** ở đầu bảng – phần mềm chưa in đủ | 🔴 |
| KH3 | Bố cục từng nhóm khác nhau (cốt liệu có phụ lục cấp phối + bảng mức yêu cầu cạnh; ống có bảng 14–16 chỉ tiêu; gạch in từng viên) – phần mềm dùng một bố cục chung | 🔴 |
| KH4 | Không có **Biên bản thử nghiệm** riêng (số đo gốc, thiết bị, chữ ký đại diện khách nếu có) | 🔴 |
| KH5 | Không email xác nhận nhận mẫu (số phiếu, hạn trả), không email kết quả, không báo khi có bản thay thế | 🔴 |
| KH6 | Không cổng khách xem tiến độ/tải lại phiếu cũ | 🟠 |
| KH7 | Song ngữ Việt–Anh (một số tổ chức chứng nhận nước ngoài cần) | 🟢 |

---

## 8. KỸ THUẬT & VẬN HÀNH
| # | Vấn đề | Mức | Đề xuất | Công |
|---|---|---|---|---|
| T1 | Chưa chạy Docker/PostgreSQL thật | 🔴 | VPS thử nghiệm; chạy toàn bộ kiểm thử trên PostgreSQL; đo thời gian | 1 |
| T2 | Sao lưu ra ngoài VPS thủ công | 🔴 | Tự đồng bộ bản sao (rclone → Google Drive/NAS), cảnh báo khi thất bại | 0,5 |
| T3 | Hiệu năng ở quy mô thật chưa đo (B07–B09) | 🟠 | Sinh 24.000 mẫu giả lập (1 năm), đo từng màn hình (< 1 giây) | 1 |
| T4 | Kiểm thử chỉ ở mức hàm; chưa có kiểm thử bấm qua giao diện | 🟠 | 6 luồng tự động: tiếp nhận → phiên thử → soát xét → duyệt → PDF → trả KQ | 1,5 |
| T5 | Chưa có Content-Security-Policy, chưa kiểm thử xâm nhập; lỗi B01 | 🔴/🟠 | Sửa B01 ngay; CSP có nonce; **thuê chuyên gia kiểm thử xâm nhập** trước khi mở ra Internet | 0,5 + bên ngoài |
| T6 | Giám sát vận hành (máy chủ chết, đầy ổ, sao lưu lỗi) | 🟠 | Trang kiểm tra sức khỏe + cảnh báo email/Zalo | 0,5 |
| T7 | Hồ sơ xác nhận phần mềm cho ISO 17025 mục 7.11 | 🟠 | Tự sinh báo cáo: danh sách ca kiểm tra, kết quả, phiên bản | 0,5 |
| T8 | Môi trường tập dượt riêng cho đào tạo | 🟡 | Bản sao dữ liệu ẩn danh | 0,5 |

---

## 9. ĐIỂM MẠNH CẦN GIỮ (không được làm hỏng khi cải tiến)
1. **Máy chủ luôn tự tính lại** – không tin số trình duyệt gửi; phiếu chụp lại toàn bộ số liệu in (`snapshot`) + mã băm.
2. **Cấu hình có phiên bản, ca kiểm tra bắt buộc, bốn mắt, sổ xác minh** – đổi công thức không làm sai phiếu cũ.
3. **Phát hiện 5 chỗ Excel cũ sai/khác chuẩn**: hút nước gạch chia khối lượng sau ngâm (L1), thời gian mở keo (L16), hệ số K gạch bê tông (L14), thể tích viên gõ cứng (L15), thoi dẹt cộng thẳng (V22).
4. **Bảo vệ dữ liệu khách** ở trang xác thực công khai.
5. **Mọi thay đổi có nhật ký**, không xóa cứng.

---

## 10. LỘ TRÌNH CẢI TIẾN CHI TIẾT

### Đợt A – bắt buộc trước khi chạy song song (≈ 12–14 ngày công)
| # | Việc | Tiêu chí nghiệm thu | Công |
|---|---|---|---|
| A1 | Sửa lỗi đăng nhập (B01) | Bấm trước khi trang tải không lộ mật khẩu; có kiểm thử | 0,2 |
| A2 | **Lịch sử số đo + K10** (B02, B03) | Sửa giá trị sau khi nộp bắt buộc lý do; trang mẫu hiện “giá trị cũ → mới, ai, khi nào, vì sao”; phiếu biên bản ghi chú sửa | 2 |
| A3 | **Ngày hiệu lực cấu hình** | Duyệt bản mới với ngày 01/01/2027: mẫu nhận trước giữ bản cũ, nhận từ ngày đó dùng bản mới; kiểm thử 2 tình huống | 1,5 |
| A4 | **Phân công & lý do trả lại** (S06, B10, B11) | TP giao việc nhiều mẫu một lần; TNV thấy lý do ở Hôm nay và trong phiên | 1,5 |
| A5 | **Bổ sung/hủy từng mẫu, chỉ tiêu sau nhận; kiểm viên dự phòng** (B14, B04) | Thêm chỉ tiêu cho mẫu đã nhận; hủy một mẫu có lý do; thử lại thiếu viên → cờ chặn | 1,5 |
| A6 | **Mẫu in theo phiếu thật ASIA** + logo, ảnh chữ ký, số hợp đồng, người lấy mẫu, mẫu lưu, quy tắc quyết định, ký hiệu ngoài phạm vi công bố (B12, B13, KH1–KH3) | So từng phiếu PDF với 3 phiếu thật/nhóm – ASIA ký xác nhận khớp | 2,5 |
| A7 | **Biên bản thử nghiệm** (KH4) | PDF biên bản từ dữ liệu phiên thử, lưu cùng phiếu | 1 |
| A8 | **Email**: xác nhận nhận mẫu, gửi kết quả, báo bản thay thế (KH5) | Gửi thử 3 loại thư qua máy chủ thư của ASIA; tự ghi “đã trả” | 1 |
| A9 | **Lưới khai mẫu như Excel** (6.1) | Khai 20 mẫu bằng dán khối < 2 phút, báo lỗi từng ô | 1,5 |
| A10 | **Bộ đọc số kiểu Việt Nam + lưu nháp khi mất mạng** (B05, 6.2) | Tắt mạng giữa chừng không mất số; 1.466,25 đọc đúng | 1,5 |
| A11 | **Báo cáo năm cho Sở Xây dựng (NĐ 14/2026)** + xuất danh mục năng lực | Xuất Excel/PDF theo mẫu Sở (ASIA cung cấp mẫu) trước 15/12 | 1 |
| A12 | **Phiếu đối chiếu tiêu chuẩn cho QLKT** | In 23 phiếu V01–V23, QLKT đóng được từng mục trên phần mềm | 0,5 |
| A13 | **VPS thử nghiệm, PostgreSQL thật, sao lưu tự động ra ngoài, kiểm tra sức khỏe** (T1, T2, T6) | Toàn bộ kiểm thử đạt trên PostgreSQL; diễn tập khôi phục trên VPS < 4 giờ | 2 |
| A14 | K13 vào soát xét (B06) | Phiếu giấy chưa ảnh → cảnh báo bắt buộc tick | 0,2 |

> **Kết quả thực hiện Đợt A (27/11/2026):** xong A1–A7, A9–A14 và sửa lỗi B01–B06, B10–B13; **A8 (email) tạm hoãn theo yêu cầu**.
> Còn lại của A13: chưa chạy Docker/PostgreSQL thật (máy phát triển không có Docker) – đã chuẩn bị sẵn kiểm thử chạy trên PostgreSQL (`TEST_DATABASE_URL`), trang sức khỏe, script sao lưu ngoài; cần VPS thử nghiệm.
> Phát hiện thêm khi làm: dịch vụ sao lưu trong Docker thiếu `FILES_DIR` (bản sao lưu sẽ không có ảnh phiếu giấy/PDF) – **đã sửa**. Chưa làm: B07–B09 (hiệu năng) chuyển sang Đợt B.

### Đợt B – tháng đầu chạy thật (≈ 15–18 ngày công)
Báo giá → phiếu yêu cầu, hợp đồng khung (6.5) · Gói thử & màn hình loại sản phẩm/số mẫu (S17) · Nhiều nhóm vật liệu một phiếu · Ma trận năng lực Người × Phép thử (6.2) · Loại thiết bị bắt buộc theo phép thử, kiểm tra giữa kỳ, hệ số hiệu chính (6.4) · Ảnh mẫu khi nhận, biên bản hủy mẫu (7.4) · Độ không đảm bảo đo (7.6) · Xem trước PDF khi soát xét · Tạo PDF chạy nền, gộp truy vấn, chuông nhẹ (B07–B09) · Quét QR vào đúng mẫu · Chế độ thẻ trên điện thoại · Doanh thu & tải công việc · Thông báo email/Zalo cho GĐ · AI đọc email/biên bản giao mẫu để điền phiếu · Kiểm thử giao diện tự động, đo hiệu năng 24.000 mẫu, CSP, hồ sơ xác nhận phần mềm · Số mẫu cho cát/keo/ống; ống PVC-U; gạch tự chèn.

### Đợt C – sau 3 tháng
Cổng khách hàng · Ký số từ xa (NĐ 23/2025) · Hóa đơn điện tử (NĐ 254/2026) · K03 lịch sử & biểu đồ kiểm soát, thử nghiệm thành thạo · Khiếu nại, đánh giá nội bộ, xem xét lãnh đạo · Song ngữ · Nhận tệp dữ liệu máy · 11 nhóm vật liệu còn lại theo thứ tự doanh thu.

---

## 11. CẦN ASIA TRẢ LỜI / CUNG CẤP
| # | Nội dung | Dùng cho |
|---|---|---|
| 1 | 3 phiếu kết quả thật mỗi nhóm + **biên bản thử nghiệm** đang dùng + logo + ảnh chữ ký TNV/TP/GĐ | A6, A7 |
| 2 | Máy chủ thư (tên miền công ty) để gửi email – thông tin đăng nhập đặt vào tệp `.env` trên máy chủ, **không gửi qua chat** | A8 |
| 3 | Đã có VPS thử nghiệm chưa? Ngày muốn chạy song song? | A13 |
| 4 | **Mẫu báo cáo năm gửi Sở Xây dựng** (NĐ 14/2026) ASIA đang dùng | A11 |
| 5 | Nhóm vật liệu thứ 7 là gì? Có làm ống PVC-U thường xuyên không? Thứ tự ưu tiên 11 nhóm còn lại | Đợt B, C |
| 6 | QLKT dành 2 buổi đối chiếu tiêu chuẩn (V01–V23) | A12 |
| 7 | Giám đốc quyết: số mẫu dự phòng/lưu (V19), hạn lưu (V20), giới hạn % sửa giá (V21); L14 (hệ số K) và V22 (thoi dẹt) | Phát hành phiếu |
| 8 | Giá 21 chỉ tiêu bổ sung; thời gian chuẩn (ngày) từng chỉ tiêu | Báo giá, hạn trả |
| 9 | Có cần báo giá/hợp đồng ngay từ đầu, hay vẫn làm Excel thêm 1–2 tháng? | Xếp Đợt A/B |
| 10 | Chứng chỉ của từng thử nghiệm viên (lĩnh vực, số, hạn) | Ma trận năng lực |
