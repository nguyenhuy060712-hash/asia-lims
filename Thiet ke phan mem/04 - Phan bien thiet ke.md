# PHẦN MỀM QUẢN LÝ PHÒNG THÍ NGHIỆM – CÔNG TY ASIA
## Tài liệu 04: PHẢN BIỆN THIẾT KẾ (Tài liệu 02, 03, 03b)

*Ngày 26/11/2026 · Phản biện từ 3 vai: CEO · Chuyên gia kiểm định/ISO 17025 · Người dùng hằng ngày*
*Mức độ: 🔴 Phải sửa trước khi code · 🟠 Nên sửa · 🟢 Cải tiến thêm*

> **Trạng thái (26/11/2026):** Đã tích hợp vào **Tài liệu 03 v2.1**. Theo trả lời của ASIA: **E1 (mã hóa mẫu – ráp mã) BỎ** vì ASIA không mã hóa mẫu; **E7** chốt *không in kết luận*; **C4** đổi thành *giá theo chỉ tiêu, sửa được trên phiếu/đơn hàng*; **E5** thuê ngoài do ASIA tự quyết từng chỉ tiêu; **E16/L1** chốt chia **khối lượng mẫu khô** theo TCVN 6355-4.

---

## TÓM TẮT KẾT LUẬN
Thiết kế **đúng hướng** (số đo gốc → tự tính → tự kết luận; cấu hình có phiên bản; khóa phiếu), nhưng có **4 lỗ hổng lớn** nếu code ngay sẽ phải làm lại:

1. 🔴 **Thiếu "mã hóa mẫu – ráp mã"**: khách chính là tổ chức chứng nhận, mẫu phải được giấu nguồn gốc với thử nghiệm viên (câu "Được đối chiếu ráp mã sau khi có kết quả thử nghiệm" trên phiếu chính là dấu hiệu). Thiết kế đang cho TNV thấy hết.
2. 🔴 **Thiết kế theo "từng mẫu" trong khi phòng thí nghiệm làm việc theo "mẻ"**: 2.000 mẫu/tháng, máy nén chạy liền 20 mẫu gạch, sàng 10 mẫu đá một lượt. Màn hình nhập từng mẫu – từng chỉ tiêu sẽ chậm hơn Excel.
3. 🔴 **Thiếu giai đoạn chờ (dưỡng hộ, ngâm, sấy)**: vữa keo 28 ngày, gạch ngâm 24–48 h, bê tông 7/28 ngày… Hạn trả và tiến độ đang tính sai.
4. 🔴 **GĐ 1 quá lớn, ra giá trị quá muộn**: 7 nhóm + Studio đầy đủ + toàn bộ quy trình trước khi dùng được. Rủi ro dự án kéo dài, người dùng chán.

Ngoài ra có ~20 điểm 🟠/🟢 bên dưới. **Mục 5** đề xuất cách chỉnh lại kế hoạch.

---

## 1. VAI CEO – "Tiền, thời gian, rủi ro, lợi thế cạnh tranh"

| # | Phản biện | Hậu quả nếu giữ nguyên | Đề xuất | Mức |
|---|---|---|---|---|
| C1 | **GĐ 1 quá lớn.** 11 bước, 25 màn hình, 7 nhóm, Studio đầy đủ rồi mới chạy thật | Nhiều tháng chưa có gì dùng; nhân viên vẫn làm Excel; dễ bỏ dở | Chia **GĐ 1a – chạy thật trong 6–8 tuần** với 2 nhóm (Gạch + Cốt liệu lớn) và luồng cốt lõi; GĐ 1b mở rộng 5 nhóm. Xem mục 5 | 🔴 |
| C2 | **Studio giao diện đầy đủ là phần đắt và rủi ro nhất**, nhưng tần suất sửa công thức thực tế thấp (vài lần/năm) | Tốn công vào màn hình ít dùng | **"Cấu hình bằng AI, duyệt bằng người"**: công thức/biểu mẫu lưu dạng tệp cấu hình dễ đọc; QL kỹ thuật **nói với Claude** "thêm chỉ tiêu X theo tiêu chuẩn Y" → AI soạn, tự chạy ca kiểm tra, người duyệt. Studio GĐ 1 chỉ cần: **xem**, **sửa bảng** (mức yêu cầu, bảng tra, đơn giá – thứ hay đổi nhất) và **duyệt phát hành**. Đúng nguyên tắc "thiết kế theo cách Agent làm việc" | 🔴 |
| C3 | **Tiền bị đẩy sang GĐ 3.** CEO cần biết ngay: mẫu này giá bao nhiêu, đã thu chưa, khách nào nợ | Mất kiểm soát dòng tiền thêm nhiều tháng | GĐ 1a thêm tối thiểu: **giá theo hợp đồng từng khách** (GreenCert, ICB có giá riêng), thành tiền mỗi phiếu, trạng thái **Chưa thu / Đã thu một phần / Đã thu**, xuất danh sách công nợ ra Excel. Hóa đơn điện tử vẫn để GĐ 3 | 🟠 |
| C4 | **Chưa có bảng giá theo khách hàng / chiết khấu** – chỉ có 1 đơn giá chung | Báo giá sai với khách lớn | Bảng giá: giá chung + **giá riêng theo hợp đồng khách** (ưu tiên giá hợp đồng còn hiệu lực) | 🟠 |
| C5 | **Chưa đo được hiệu quả.** Không có chỉ số mục tiêu | Không biết phần mềm có đáng tiền không | Đặt KPI từ đầu: thời gian trả kết quả TB; % mẫu trễ hạn; số phiếu phải phát hành lại; số mẫu/TNV/ngày; thời gian nhập 1 mẫu. Đo trên Excel 2 tuần trước khi chạy để so sánh | 🟠 |
| C6 | **Trang xác thực QR công khai** có thể làm lộ thông tin khách/nhà sản xuất | Lộ bí mật kinh doanh của tổ chức chứng nhận | Trang công khai chỉ hiện: số phiếu, ngày phát hành, còn hiệu lực/đã thay thế, **mã băm** của PDF. Không hiện tên khách, nhà sản xuất, kết quả | 🟠 |
| C7 | **Lợi thế cạnh tranh chưa khai thác**: dữ liệu kết quả theo nhà sản xuất qua nhiều năm | Bỏ phí tài sản dữ liệu | Thiết kế dữ liệu ngay từ GĐ 1 để sau này có: thống kê chất lượng theo mỏ/nhà máy, cảnh báo bất thường theo lịch sử, báo cáo định kỳ bán thêm cho tổ chức chứng nhận | 🟢 |
| C8 | **Phụ thuộc 1 VPS + 1 người hiểu hệ thống** | Sự cố là đứng cả phòng | Sao lưu ngoài VPS (đã có) + **tài liệu vận hành** + dựng lại được hệ thống trong < 4 giờ từ bản sao lưu (diễn tập thật) | 🟠 |

---

## 2. VAI CHUYÊN GIA KIỂM ĐỊNH / ISO/IEC 17025

| # | Phản biện | Đề xuất | Mức |
|---|---|---|---|
| E1 | **Mã hóa mẫu – tính khách quan (ISO 17025 mục 4.1).** Tổ chức chứng nhận gửi mẫu đã niêm phong, nguồn gốc được "ráp mã sau khi có kết quả". TNV không nên biết nhà sản xuất | Mỗi khách có tùy chọn **"Mẫu mã hóa"**: TNV chỉ thấy mã mẫu + thuộc tính kỹ thuật (mác, kích thước); nguồn gốc/nơi lấy mẫu **ẩn** với TNV và trưởng phòng đến khi kết quả đã soát xét → bước **"Ráp mã"** (người có quyền mới xem/ghép), ghi nhật ký | 🔴 |
| E2 | **Tên mẫu tự ghép trái với điều khoản phiếu** "Tên mẫu và tên khách hàng được ghi theo yêu cầu của khách hàng" | **Tên mẫu giữ nguyên văn khách khai** (dán từ phiếu yêu cầu). Thuộc tính kỹ thuật (mác, kích thước) nhập riêng để tính toán. AI/hệ thống **cảnh báo khi tên mẫu và thuộc tính mâu thuẫn** (ví dụ tên ghi M75 nhưng mác chọn 50) – chính là lỗi L12, L13 | 🔴 |
| E3 | **Giai đoạn chuẩn bị – dưỡng hộ – chờ** chưa có. Nhiều phép thử gồm nhiều công đoạn cách nhau nhiều ngày (ngâm 24 h, sấy đến khối lượng không đổi, dưỡng hộ 28 ngày, đóng băng 25 chu kỳ) | Biểu mẫu khai **các công đoạn** với thời lượng chuẩn: ví dụ vữa keo F1 = *Chế tạo mẫu (ngày 0) → Dưỡng hộ 27 ngày → Kéo (ngày 28)*. Hệ thống tự lên **lịch "hôm nay cần làm gì"**, nhắc đúng ngày, tính hạn trả có cộng thời gian dưỡng hộ; trạng thái "Đang dưỡng hộ – còn 12 ngày" | 🔴 |
| E4 | **Chia viên cho nhiều chỉ tiêu** chưa có. Gạch 15 viên: viên 1–5 nén, 6–10 uốn, 11–15 hút nước; gạch BT: viên 1–3 nén, 4–6 thấm, 7–9 hút nước (đúng như phiếu hiện tại đánh số "Viên 4, 5, 6…") | Khi tiếp nhận khai **số viên/khối lượng nhận** → hệ thống **tự phân viên** cho từng chỉ tiêu theo cấu hình, in số viên lên phiếu; cảnh báo khi **không đủ mẫu** (kể cả phần mẫu lưu) ngay lúc nhận | 🔴 |
| E5 | **Thầu phụ (mục 6.6)**: bảng giá có chỉ tiêu ASIA khó tự làm (phản ứng kiềm-silic, phân tích hóa xi măng, thủy tĩnh 80 °C, PDA…) | Chỉ tiêu có cờ **"Thuê ngoài – đơn vị X"**; theo dõi gửi đi/nhận về; phiếu kết quả tự ghi chú chỉ tiêu do nhà thầu phụ thực hiện; lưu phiếu gốc của thầu phụ | 🟠 |
| E6 | **Xem xét yêu cầu (mục 7.1)**: trước khi nhận phải xác nhận PTN có năng lực, đủ thiết bị, đủ người, phương pháp phù hợp | Bước tiếp nhận tự kiểm tra: chỉ tiêu có trong **danh mục tự công bố** chưa, có TNV đủ chứng chỉ, thiết bị còn hạn → nếu không, báo đỏ (thuê ngoài/từ chối) | 🟠 |
| E7 | **Thỏa thuận về đánh giá sự phù hợp (mục 7.1.3)**: khi khách là tổ chức chứng nhận, nhiều trường hợp họ **tự đánh giá** sự phù hợp, PTN chỉ cung cấp kết quả + mức yêu cầu | Cài đặt theo khách/phiếu: **Có / Không** đưa câu kết luận "phù hợp…" lên phiếu; quy tắc ra quyết định đã thỏa thuận được lưu kèm phiếu yêu cầu | 🟠 |
| E8 | **Độ không đảm bảo đo (mục 7.6)** chưa nhắc tới | GĐ 1: dữ liệu chừa chỗ cho giá trị độ KĐBĐ của từng chỉ tiêu và tùy chọn in "± U" khi khách yêu cầu; tính toán chi tiết để giai đoạn sau | 🟢 |
| E9 | **Làm tròn theo tiêu chuẩn**: mỗi tiêu chuẩn quy định làm tròn khác nhau (cường độ 0,1 MPa; % đến 0,1 hoặc 0,01; Cl⁻ 0,001…) – Excel đang in 6,008410… hoặc làm tròn tùy hứng | Biểu mẫu khai **độ chính xác báo cáo** từng kết quả; kết luận so trên giá trị đã làm tròn (theo quy tắc ASIA xác nhận) | 🟠 |
| E10 | **Sai lệch phương pháp** (ví dụ ghi chú hiện tại "chiều dài mẫu không phù hợp để thử uốn theo TCVN 6355-3") | Trường **"Sai lệch/ghi chú phương pháp"** có cấu trúc, tự in lên phiếu; một số sai lệch hệ thống tự phát hiện (như khoảng gối uốn) | 🟠 |
| E11 | **Nhiều thiết bị cho 1 chỉ tiêu** (cân + tủ sấy + bộ sàng + máy nén); thiết bị dùng chung nhiều mẫu cùng mẻ | Ghi thiết bị **theo mẻ thử**, cho phép nhiều thiết bị; mỗi thiết bị kiểm tra hạn hiệu chuẩn **và kiểm tra giữa kỳ** | 🟠 |
| E12 | **Điều kiện môi trường theo phép thử**, không chỉ theo phòng: nhiệt độ tủ sấy, buồng dưỡng hộ, nhiệt độ nước ngâm 60 °C | Điều kiện môi trường gắn với **phòng hoặc thiết bị** (tủ sấy, bể ngâm); biểu mẫu khai yêu cầu riêng; ngoài khoảng cho phép → cảnh báo, không cho kết thúc | 🟠 |
| E13 | **Dữ liệu từ máy** (máy nén xuất số/biểu đồ, cân điện tử) | GĐ 1: cho **đính kèm ảnh màn hình máy / tệp xuất** làm bằng chứng số liệu gốc; GĐ sau: đọc tệp xuất của máy nén tự điền lực phá hủy | 🟢 |
| E14 | **Mẫu lưu – chuỗi giao nhận**: ai cầm mẫu, để đâu, chuyển cho ai | Mỗi lần giao/nhận mẫu quét QR ghi nhận; vị trí kệ/kho; hạn lưu theo khách/loại mẫu | 🟢 |
| E15 | **Công việc không phù hợp (7.10), khiếu nại (7.9)** | GĐ 1: chỉ cần nút **"Báo sự không phù hợp"** gắn với mẫu/chỉ tiêu (ai, gì, xử lý) – dữ liệu nền cho phân hệ ISO đầy đủ sau | 🟢 |
| E16 | **Độ hút nước gạch đất sét**: đúng là chỉ có độ hút nước, không có "độ bão hòa" | Đã sửa thuật ngữ trong Tài liệu 03/03b: *khối lượng mẫu sau ngâm nước* và *khối lượng mẫu khô*. Vẫn cần ASIA chốt **chia cho khối lượng khô hay sau ngâm** (2 file đang làm khác nhau) | 🔴 |

---

## 3. VAI NGƯỜI DÙNG HẰNG NGÀY

### 3.1. Thử nghiệm viên
| # | Phản biện | Đề xuất | Mức |
|---|---|---|---|
| U1 | **Trong phòng thí nghiệm tay ướt, bẩn, đeo găng** – không gõ máy tính lúc đang nén. Thực tế: **ghi giấy → cuối buổi nhập** | (a) In **"Phiếu ghi số liệu trắng"** có QR và đúng ô cần ghi theo biểu mẫu; (b) **nhập dồn theo mẻ** cuối buổi; (c) GĐ 2: chụp phiếu giấy → AI đọc số → TNV soát | 🔴 |
| U2 | **Nhập theo mẻ** (xem tóm tắt #2): 20 mẫu gạch cùng thử nén | Màn hình **"Phiên thử"**: chọn chỉ tiêu + nhiều mẫu (quét QR liên tục) → 1 lưới lớn: mỗi hàng 1 viên, nhóm theo mẫu; chọn thiết bị & môi trường **một lần cho cả mẻ**; kết quả từng mẫu hiện ngay bên phải | 🔴 |
| U3 | Nhập sai đơn vị (kN/N, g/kg) là lỗi phổ biến nhất | Đơn vị hiện to ngay trong ô; cảnh báo theo **dải hợp lý học từ lịch sử** (lực gạch M50 thường 50–300 kN) | 🟠 |
| U4 | Sợ mất dữ liệu khi mạng chập chờn | Tự lưu liên tục + **giữ bản nháp trên máy** khi mất mạng, đồng bộ lại khi có mạng (không phải "chạy offline" đầy đủ) | 🟠 |

### 3.2. Tiếp nhận
| # | Phản biện | Đề xuất | Mức |
|---|---|---|---|
| U5 | GreenCert gửi **một email 20–50 mẫu**, mỗi mẫu khác nhau chút ít | **Nhập hàng loạt**: dán bảng từ Excel/email vào lưới tiếp nhận, mỗi dòng 1 mẫu; "nhân bản" + sửa cột | 🔴 |
| U6 | Mỗi khách lặp lại cùng thông tin (mục đích, người liên hệ, có mã hóa không, có kết luận không, email nhận KQ) | **Hồ sơ mặc định theo khách**: chọn khách là tự điền | 🟠 |
| U7 | In tem: cần **máy in nhãn** (khổ nhỏ, decal), không phải A4 | Thiết kế tem theo khổ máy in nhãn phổ biến; in nhiều tem một lần | 🟢 |

### 3.3. Trưởng phòng
| # | Phản biện | Đề xuất | Mức |
|---|---|---|---|
| U8 | **Bảng Kanban với 2.000 thẻ/tháng không dùng được** | Màn hình chính là **bảng danh sách có lọc/nhóm** (theo hạn, nhóm vật liệu, TNV, trạng thái) + **lịch "Hôm nay"** (việc đến hạn, mẫu ra khỏi dưỡng hộ). Kanban chỉ dùng xem số lượng theo cột | 🟠 |
| U9 | Phân công từng mẫu quá mất thời gian | **Phân công theo quy tắc**: nhóm vật liệu → TNV phụ trách mặc định; trưởng phòng chỉ điều chỉnh ngoại lệ | 🟠 |
| U10 | Soát xét 100 phiếu/ngày từng cái | **Soát xét theo ngoại lệ**: hệ thống chia "toàn đạt, không cảnh báo" (soát nhanh hàng loạt) và "có không đạt/bất thường" (xem kỹ) | 🟠 |

### 3.4. Giám đốc
| # | Phản biện | Đề xuất | Mức |
|---|---|---|---|
| U11 | Duyệt ~100 phiếu/ngày, hay đi công tác | **Duyệt trên điện thoại** hàng loạt; ủy quyền theo khoảng thời gian; thông báo tóm tắt cuối ngày | 🟠 |
| U12 | Muốn nhìn tổng thể bằng con số, không bằng danh sách | Tổng quan GĐ: KPI mục C5 + tiền (C3) + top khách hàng + cảnh báo đỏ | 🟢 |

### 3.5. Chung
| # | Phản biện | Đề xuất | Mức |
|---|---|---|---|
| U13 | 20 người, không rành công nghệ | Hướng dẫn ngay trong màn hình (chú thích ngắn), video 2 phút mỗi vai trò, môi trường "tập dượt" có dữ liệu giả | 🟠 |
| U14 | Quá nhiều trạng thái → người dùng phải bấm chuyển trạng thái | **Trạng thái tự chuyển** theo hành động (nhập xong → tự sang chờ soát xét); người dùng không phải quản lý trạng thái bằng tay | 🟠 |

---

## 4. PHẢN BIỆN KỸ THUẬT

| # | Phản biện | Đề xuất | Mức |
|---|---|---|---|
| T1 | Tự viết **ngôn ngữ công thức riêng** (tên hàm tiếng Việt) = tự viết bộ phân tích cú pháp → tốn công, dễ lỗi | Dùng **thư viện biểu thức có sẵn, đã kiểm chứng**, chạy trong hộp cát; tên hàm tiếng Việt chỉ là **lớp hiển thị**. Chọn thư viện khi code (tra bản mới nhất) | 🟠 |
| T2 | Cấu hình lưu thuần trong cơ sở dữ liệu → khó xem lịch sử, khó để AI đọc/sửa | Biểu mẫu/bảng tra/mức yêu cầu: **nguồn là tệp cấu hình có cấu trúc + Git** (AI đọc sửa dễ, có lịch sử, có ca kiểm tra tự chạy) → khi phát hành được nạp vào cơ sở dữ liệu với số phiên bản. Bảng hay đổi (đơn giá, mức yêu cầu) vẫn sửa trên giao diện | 🟠 |
| T3 | Sinh PDF giống hệt mẫu Excel là việc tốn công nhất phần giao diện | Chốt mẫu phiếu **sớm** (bước demo), mỗi nhóm 1 phiếu thật làm chuẩn so sánh; dùng chung khối để giảm số mẫu | 🟠 |
| T4 | Tính toán bằng số thập phân chính xác nhưng Excel cũ dùng số thực → ca kiểm tra có thể lệch ở chữ số cuối | Ca kiểm tra so sánh **theo độ chính xác báo cáo** (E9), không so tuyệt đối | 🟢 |

---

## 5. ĐỀ XUẤT ĐIỀU CHỈNH KẾ HOẠCH

### 5.1. Chia lại Giai đoạn 1
| | **GĐ 1a – Chạy thật sớm (mục tiêu 6–8 tuần)** | **GĐ 1b – Mở rộng** |
|---|---|---|
| Nhóm vật liệu | Gạch xây đất sét + Cốt liệu lớn | + Cốt liệu mịn, Gạch BT, Vữa keo, Ống nhựa |
| Tiếp nhận | Nhập hàng loạt, hồ sơ mặc định theo khách, **mã hóa mẫu**, **phân viên**, tên mẫu nguyên văn | Kiểm tra năng lực khi nhận (E6), thầu phụ (E5) |
| Thử nghiệm | **Phiên thử theo mẻ**, phiếu ghi số liệu giấy, **công đoạn & lịch dưỡng hộ**, thiết bị & môi trường theo mẻ | Điều kiện theo thiết bị (E12), đính kèm dữ liệu máy (E13) |
| Soát xét/Duyệt | Theo ngoại lệ + hàng loạt, duyệt trên điện thoại, **ráp mã** | Ủy quyền nâng cao |
| Phiếu | PDF đúng mẫu 2 nhóm, QR xác thực tối giản, phát hành thay thế | 5 nhóm còn lại |
| Cấu hình | Tệp cấu hình + Claude soạn + ca kiểm tra; giao diện **xem/sửa bảng/duyệt** | Giao diện sửa nâng cao nếu thực sự cần |
| Tiền | Giá theo khách, thành tiền, trạng thái thu tiền, xuất công nợ | — |
| Quản lý | Danh sách lọc + "Hôm nay", KPI cơ bản | Tổng quan đầy đủ |

### 5.2. Bổ sung vào mô hình dữ liệu (Tài liệu 03 mục 6)
- `Mau`: **ten_mau_nguyen_van**, **ma_hoa (có/không)**, **thoi_diem_rap_ma**, **so_vien_nhan**, **so_vien_luu**
- `PhanVien`: mẫu → chỉ tiêu → danh sách số viên
- `CongDoan`: chỉ định thử → các công đoạn (chế tạo, dưỡng hộ, ngâm, sấy, thử), ngày dự kiến/thực tế
- `PhienThu` (mẻ): chỉ tiêu, ngày, TNV, thiết bị (nhiều), điều kiện môi trường, các mẫu trong mẻ
- `BangGiaKhach`: khách, chỉ tiêu, giá, hiệu lực
- `ThanhToan`: phiếu YC, số tiền, trạng thái, ngày
- `CaiDatKhach`: mã hóa mặc định, có/không kết luận, quy tắc ra quyết định, email nhận KQ, mẫu phiếu riêng (nếu có)
- `ChiTieu`: **thue_ngoai**, **do_chinh_xac_bao_cao**, **do_KDBD** (để trống được)
- `SaiLechPhuongPhap`, `SuKhongPhuHop` (tối giản)

### 5.3. Những gì GIỮ NGUYÊN (phản biện xong vẫn đúng)
- Ba lớp dữ liệu; số đo gốc bắt buộc; tự tính – tự kết luận.
- Phiên bản cho biểu mẫu, bảng tra, mức yêu cầu; phiếu cũ không bao giờ thay đổi.
- Khóa phiếu sau duyệt, phát hành bản thay thế, nhật ký đầy đủ.
- Phân quyền động + nguyên tắc người nhập không tự duyệt.
- Ca kiểm tra lấy từ Excel thật làm "thước đo" độ đúng.
- Công nghệ: TypeScript + Next.js + PostgreSQL + Docker trên VPS (kiểm lại phiên bản khi code).

---

## 6. CÂU HỎI BỔ SUNG CẦN ASIA TRẢ LỜI (do phản biện phát sinh)
1. Khách nào yêu cầu **mã hóa mẫu**? Ai trong ASIA được quyền "ráp mã"?
2. Phiếu kết quả gửi tổ chức chứng nhận: có ghi câu **kết luận phù hợp** không, hay chỉ kết quả + mức yêu cầu?
3. Thực tế TNV **ghi giấy rồi nhập** hay nhập trực tiếp? Một mẻ thử thường bao nhiêu mẫu?
4. Số viên/khối lượng nhận cho mỗi loại mẫu, và **phân viên** cho từng chỉ tiêu như thế nào? Lưu bao nhiêu?
5. Chỉ tiêu nào **thuê ngoài**, thuê ở đâu?
6. Giá riêng theo hợp đồng của GreenCert, ICB… và cách đang theo dõi thu tiền.
7. Quy định **làm tròn** kết quả cho từng chỉ tiêu.
8. Có **máy in nhãn** chưa, loại nào?
9. Độ hút nước gạch đất sét: chốt chia cho **khối lượng khô** hay **khối lượng sau ngâm** (E16 / L1).
