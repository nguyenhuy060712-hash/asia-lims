# PHẦN MỀM QUẢN LÝ PHÒNG THÍ NGHIỆM – CÔNG TY ASIA
## Tài liệu 03: THIẾT KẾ CHI TIẾT GIAI ĐOẠN 0 & GIAI ĐOẠN 1

*Phiên bản 2.2 · Ngày 26/11/2026 · Trạng thái: chờ duyệt, CHƯA CODE*
*Giao diện chi tiết: [05 – Thiết kế giao diện & trải nghiệm](05%20-%20Thiet%20ke%20giao%20dien.md)*
*Kèm theo: [03b – Phụ lục đặc tả phép thử](03b%20-%20Phu%20luc%20dac%20ta%20phep%20thu.md) · Căn cứ phản biện: [04 – Phản biện thiết kế](04%20-%20Phan%20bien%20thiet%20ke.md)*

### Lịch sử phiên bản
| Phiên bản | Nội dung |
|---|---|
| 1.0 | Bản đầu |
| 2.0 | Tích hợp phản biện Tài liệu 04 (chia GĐ 1a/1b, phân viên, công đoạn & dưỡng hộ, phiên thử theo mẻ, phiếu ghi giấy, cấu hình "AI soạn – người duyệt", tiền tối thiểu, làm tròn, sai lệch phương pháp, thầu phụ, xem xét yêu cầu, danh sách + "Hôm nay", soát xét theo ngoại lệ, duyệt trên điện thoại, KPI, QR tối giản) |
| **2.1** | Theo trả lời của ASIA: **không mã hóa mẫu** (bỏ phần ráp mã); **không in kết luận** trên phiếu cho tổ chức chứng nhận; TNV **vừa ghi giấy vừa nhập trực tiếp**; **số lượng mẫu, phân viên, mẫu lưu** do thiết kế tính theo tiêu chuẩn (mục 4.3); **thuê ngoài** do ASIA tự quyết từng chỉ tiêu; **giá theo chỉ tiêu, sửa được khi lập phiếu/đơn hàng** (bỏ bảng giá theo khách); **làm tròn** theo tiêu chuẩn (mục 5.3); **phương án máy in nhãn** (mục 15.2). Tra văn bản gốc: **độ hút nước gạch chia khối lượng mẫu khô** (TCVN 6355-4); **quy tắc loại mẫu lệch** của TCVN 6355-2 (35 %) và TCVN 7899-2 (±20 %); **thời gian mở** keo dán gạch |
| **2.2** | Theo yêu cầu "cái nào nghi ngờ thì phần mềm phải có duyệt/kiểm tra": thêm **Sổ xác minh cấu hình** (mỗi công thức/ngưỡng/bảng tra có nguồn + mức xác minh), **phát hành có điều kiện**, **cờ nghi ngờ khi chạy**, **truy vết phiếu bị ảnh hưởng**, **theo dõi hiệu lực văn bản** (mục 21–23). Đã tra hiệu lực trên cổng VSQI ngày 26/11/2026; phát hiện **bộ TCVN 91045:2026 – Phương pháp thử viên xây** đang ban hành dần và **dự thảo QCVN 16:2026/BXD** dự kiến hiệu lực 01/01/2027. Giao diện chi tiết tách sang Tài liệu 05 |

---

## MỤC LỤC
1. Mục tiêu & phạm vi
2. Bức tranh tổng thể
3. Kết quả mổ xẻ công thức 7 file Excel (và lỗi phát hiện)
4. Bộ máy cấu hình phép thử (gồm số lượng mẫu & phân viên)
5. Mức yêu cầu, làm tròn & kết luận
6. Mô hình dữ liệu
7. Quy trình nghiệp vụ & trạng thái
8. Đánh số tự động
9. Phân quyền động
10. Mẫu in Biên bản & Phiếu kết quả
11. Toàn vẹn dữ liệu, nhật ký, khóa phiếu
12. Tiền tối thiểu
13. Thiết kế trải nghiệm (UX) & màn hình
14. Quản lý thay đổi
15. Yêu cầu phi chức năng & thiết bị ngoại vi (máy in nhãn)
16. KPI
17. Kế hoạch kiểm thử
18. Kế hoạch triển khai & nghiệm thu
19. Các điểm còn cần ASIA xác nhận
20. Nguồn tra cứu
21. Hiệu lực văn bản (tra VSQI 26/11/2026)
22. Sổ xác minh cấu hình & cơ chế duyệt điểm nghi ngờ
23. Kiểm tra nghi ngờ khi vận hành & truy vết ảnh hưởng

---

## 1. MỤC TIÊU & PHẠM VI

### 1.1. Mục tiêu
Thay thế 7 file Excel bằng hệ thống web, trong đó:
- **Nhập một lần, dùng mọi nơi**.
- **Công thức, hằng số, bảng tra, mức yêu cầu, số lượng mẫu, thời gian công đoạn đều là CẤU HÌNH có phiên bản** – thay đổi không cần sửa phần mềm.
- **Tự tính – tự loại mẫu lệch theo tiêu chuẩn – tự làm tròn – tự so mức yêu cầu**, đúng chiều "số đo gốc → kết quả".
- **Đúng cách phòng thí nghiệm làm việc**: theo mẻ, có thời gian sấy/ngâm/dưỡng hộ, ghi giấy hoặc nhập trực tiếp.
- **In đúng mẫu phiếu hiện tại** của ASIA.
- **Chạy thật sớm** (GĐ 1a) rồi mở rộng.

### 1.2. Phạm vi
| Giai đoạn | Nội dung | Mục tiêu |
|---|---|---|
| **GĐ 0 – Nền móng** | Đăng nhập & bảo mật; phân quyền động; danh mục; bộ máy công thức; kho cấu hình + nạp phiên bản; đánh số; nhật ký; sao lưu; VPS | Làm liền với 1a |
| **GĐ 1a – Chạy thật sớm** | Luồng cốt lõi cho **Gạch xây đất sét nung + Cốt liệu lớn**: tiếp nhận hàng loạt, tính số mẫu cần nhận & phân viên, công đoạn & lịch "Hôm nay", phiên thử theo mẻ (giấy hoặc trực tiếp), soát xét theo ngoại lệ, duyệt (cả điện thoại), PDF, QR, trả KQ, mẫu lưu, tiền tối thiểu, tra cứu, KPI cơ bản, in tem nhãn | **6–8 tuần** |
| **GĐ 1b – Mở rộng** | **Cốt liệu mịn, Gạch bê tông, Vữa/keo dán gạch, Ống nhựa**; xem xét năng lực khi nhận; thầu phụ đầy đủ; môi trường theo thiết bị; đính kèm dữ liệu máy; tổng quan GĐ; giao nhận mẫu | Theo nhịp từng nhóm |

**Ngoài phạm vi GĐ 0–1** (đã chừa chỗ): AI đọc email & phiếu giấy, cổng khách hàng, báo giá/hợp đồng/công nợ đầy đủ, hóa đơn điện tử, ký số từ xa, công bố năng lực, báo cáo Sở XD, độ không đảm bảo đo, phân hệ ISO đầy đủ.

---

## 2. BỨC TRANH TỔNG THỂ

### 2.1. Ba lớp dữ liệu
```
 LỚP 1 – TIẾP NHẬN (nhập 1 lần)
   Khách, số phiếu YC, biên bản giao mẫu, số tem, TÊN MẪU NGUYÊN VĂN KHÁCH KHAI,
   nguồn gốc, nơi lấy mẫu, số viên/khối lượng nhận
   + THUỘC TÍNH KỸ THUẬT: mác, kích thước, loại (cát thô/mịn, gạch có/không trát),
     cỡ hạt (5-10, 5-20…), cấp BT dự kiến…
                    │
 LỚP 2 – CẤU HÌNH (QL kỹ thuật, có phiên bản)
   Hằng số, bảng tra, mức yêu cầu, công đoạn & thời gian, số lượng mẫu & quy tắc
   phân viên, quy tắc loại mẫu lệch, độ chính xác báo cáo
                    │
 LỚP 3 – SỐ ĐO GỐC (TNV, theo PHIÊN THỬ/MẺ – ghi giấy rồi nhập, hoặc nhập trực tiếp)
   Kích thước, lực, khối lượng, lượng sót sàng, thể tích chuẩn độ…
   + thiết bị, môi trường, ngày giờ thử, ảnh/tệp bằng chứng
                    ▼
  CÔNG THỨC → LOẠI MẪU LỆCH → LÀM TRÒN → SO MỨC YÊU CẦU → (đạt/không: nội bộ)
                    ▼
       Biên bản thử nghiệm + Phiếu kết quả + Phụ lục (PDF)
```

### 2.2. Khối chức năng
```
┌──────────────────── GIAO DIỆN WEB (máy tính + điện thoại) ─────────────────────┐
│ Tiếp nhận │ Hôm nay │ Phiên thử │ Soát xét │ Duyệt │ Tra cứu │ Công nợ │ Cấu hình │
└──────────────────────────────────┬─────────────────────────────────────────────┘
┌──────────────────────────── MÁY CHỦ ỨNG DỤNG ──────────────────────────────────┐
│ Quy trình & trạng thái tự chuyển │ Lịch công đoạn │ Tính số mẫu & phân viên     │
│ BỘ MÁY CÔNG THỨC │ So mức YC │ Đánh số │ Phân quyền │ Nhật ký │ Sinh PDF & tem   │
│ Tiền │ Thông báo │ Hàng đợi việc nền                                           │
└──────────────────────────────────┬─────────────────────────────────────────────┘
   PostgreSQL + Kho tệp + Sao lưu          Kho cấu hình (tệp + Git) ──nạp──►
```

---

## 3. KẾT QUẢ MỔ XẺ CÔNG THỨC TRONG 7 FILE EXCEL

### 3.1. Các kiểu tính toán
| # | Kiểu tính | Ví dụ |
|---|---|---|
| K1 | Công thức trên từng viên | Cường độ nén = Lực / Diện tích |
| K2 | Tổng hợp nhiều viên | TB, MIN |
| K3 | Chuỗi tích lũy | Sót tích lũy trên sàng |
| K4 | Chỉ số tổng hợp | Mô đun độ lớn cát |
| K5 | Tra bảng 1 chiều | Mác → mức yêu cầu |
| K6 | Tra bảng 2 chiều có nội suy | Hệ số hình dạng K (TCVN 6477) |
| K7 | Tra theo khoảng | Mác đá theo độ nén dập |
| K8 | Chọn theo lựa chọn | Diện tích mặt thấm; bao cấp phối theo cỡ hạt |
| K9 | Hóa – chuẩn độ | Cl⁻ |
| K10 | Từ hằng số thiết bị | Diện tích đầu kéo π·D²/4 |
| K11 | Kết quả dạng chữ | "Không có", "Không đổi màu" |
| K12 | So nhiều điều kiện | Bùn bụi sét theo cấp BT |
| K13 | So bao cấp phối | Sót tích lũy trong khoảng |
| K14 | Tính ngày | Hạn trả theo công đoạn |
| K15 | **Loại mẫu lệch theo tiêu chuẩn** | Gạch nén: lệch > 35 % TB → loại (TCVN 6355-2); keo dán gạch: ngoài ±20 % TB → loại, còn ≥ 5 giá trị thì tính lại, < 5 thì thử lại (TCVN 7899-2) |

### 3.2. Danh mục phép thử (chi tiết ở Phụ lục 03b)
| Nhóm | Chỉ tiêu | GĐ |
|---|---|---|
| Cốt liệu lớn | Thành phần hạt; bùn bụi sét; thoi dẹt; Los Angeles; Cl⁻; kiềm-silic; nén dập + mác đá | **1a** |
| Gạch xây đất sét nung | Nén; uốn; độ hút nước; kích thước, ngoại quan | **1a** |
| Cốt liệu mịn | Thành phần hạt + mô đun; lọt sàng 140 µm; hạt sét; bùn bụi sét; sét cục; hữu cơ; Cl⁻; kiềm | 1b |
| Gạch bê tông | Ngoại quan; độ rỗng; nén (hệ số hình dạng); thấm; hút nước | 1b |
| Vữa/keo dán gạch | Bám dính 4 điều kiện; thời gian mở | 1b |
| Ống nhựa | 14–16 chỉ tiêu (TCVN 8699…) | 1b |
| Bảng đơn giá | ~240 chỉ tiêu → Danh mục chỉ tiêu | GĐ 0 |

### 3.3. Lỗi & điểm bất thường trong file hiện tại
| # | Vị trí | Vấn đề | Xử lý trong phần mềm | Trạng thái |
|---|---|---|---|---|
| L1 | Gạch đất sét – **độ hút nước** | Chỉ tiêu là độ hút nước (tiêu đề Excel "khối lượng mẫu bão hòa" là ghi nhầm). Excel chia **khối lượng sau ngâm**; file gạch BT chia **khối lượng khô** | **TCVN 6355-4:2009** mục 2 & 6: tỷ lệ nước hút vào **so với khối lượng mẫu khô**; m₀ = khối lượng sau sấy khô, m₁ = sau ngâm → **X = (m₁ − m₀)/m₀ × 100**, TB 5 mẫu, **chính xác 0,1 %**. Mẫu 67: 10,4 % (Excel 9,5 %) | ✅ Đã chốt theo tiêu chuẩn |
| L2 | Cốt liệu lớn – bùn bụi sét | Nhập % rồi tính ngược | Nhập 2 lần cân → tính % | ✅ |
| L3 | Ống HDPE – môi trường | `RAND()` | Ghi số đo thực | ✅ |
| L4 | Vữa keo – lực kéo | Nhập MPa, diện tích không dùng, π = 3,14 | Nhập lực (N) → σ = F/A | ✅ |
| L5 | Vữa keo – TB | Cộng đủ 10 mẫu | **TCVN 7899-2**: TB 10 mẫu → loại giá trị ngoài ±20 % → còn ≥ 5 tính TB mới, < 5 thử lại | ✅ Đã chốt |
| L6 | Vữa keo – output | Tham chiếu lệch dòng | Tự hết | ✅ |
| L7 | Cốt liệu mịn | Ô "23" giữ chỗ; mẫu phiếu cũ đơn vị khác, QCVN 16:2019 | Mẫu chuẩn ASIA | ✅ |
| L8 | Nhiều file | Kết luận gõ cứng | Máy sinh / TNV chọn có ghi nhận | ✅ |
| L9 | Nhiều file | Ngày thử = ngày nhận; trả = nhận + hằng số | Ngày thử thực tế; hạn trả theo công đoạn | ✅ |
| L10 | Nhiều file | `#REF!`, liên kết hỏng | Tự hết | ✅ |
| L11 | Bảng đơn giá | STT lẫn lộn | Chuẩn hóa mã | ✅ |
| L12 | Gạch | Mác ở cột riêng và trong tên → lệch | Mác là thuộc tính; cảnh báo khi tên mâu thuẫn | ✅ |
| L13 | Gạch – sheet "67" | Mác gõ cứng 10, TB 8,15 nhưng ghi "phù hợp" | Mác từ tiếp nhận; đạt/không do máy | ⚠️ ASIA kiểm tra lại mẫu này |
| L14 | Gạch BT – hệ số K | Bảng nội suy 2 chiều ra 0,91 nhưng công thức dùng 0,78 | Phần mềm nội suy **cả 2 chiều** theo TCVN 6477 Phụ lục A | ⚠️ ASIA xác nhận |
| L15 | Gạch BT – độ rỗng | Thể tích viên gõ cứng | Kích thước đo | ✅ |
| L16 | Vữa keo – thời gian mở | 30′ còn 0,912 N/mm² nhưng ghi 25′ | **Thời gian mở = khoảng thời gian lớn nhất mà cường độ bám dính ≥ 0,5 N/mm²** (TCVN 7899-1/-2) → mẫu này phải ghi ≥ 30 phút | ✅ Đã chốt |
| **L17** | Gạch đất sét – **nén** | Excel lấy TB đủ 5 viên, **không áp quy tắc loại mẫu lệch**; diện tích dùng 1 mặt | **TCVN 6355-2**: R = P/S, S = **TB tiết diện hai mặt ép**; TB 5 mẫu, **0,1 MPa**; 1 mẫu lệch > 35 % TB → loại, lấy TB 4 mẫu; 2 mẫu lệch → **thử lại** | ✅ Mới phát hiện |

---

## 4. BỘ MÁY CẤU HÌNH PHÉP THỬ

### 4.1. Khái niệm
| Khái niệm | Giải thích |
|---|---|
| **Chỉ tiêu** | Phép đo bán cho khách, có đơn giá, có cờ thuê ngoài |
| **Biểu mẫu tính** | Công đoạn + số mẫu + nhập + tính + loại mẫu lệch + làm tròn của 1 chỉ tiêu, **có phiên bản** |
| **Bảng tra** | Bảng số dùng chung, có phiên bản |
| **Bộ mức yêu cầu** | Ngưỡng theo văn bản, phiên bản + ngày hiệu lực |
| **Loại sản phẩm** | Thuộc tính kỹ thuật + **quy tắc số mẫu & phân viên** + gói chỉ tiêu mặc định |
| **Gói thử** | Bộ chỉ tiêu hay đi cùng |

### 4.2. Cấu trúc một Biểu mẫu tính (9 phần)
1. **Thông tin chung**: mã, tên, tiêu chuẩn, đơn vị, độ chính xác báo cáo, loại thiết bị (nhiều), yêu cầu môi trường (phòng/thiết bị), cho phép thuê ngoài.
2. **Công đoạn & thời gian**: ví dụ hút nước gạch = *Sấy 105–110 °C đến khối lượng không đổi (≥ 24 h, 2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %)* → *Để nguội* → *Ngâm nước 27 ± 2 °C, 24 h* → *Cân (≤ 3 phút sau khi vớt)*.
3. **Số mẫu & phân viên** (mục 4.3).
4. **Tham số từ tiếp nhận** (`mac`, `cao_dn`, `rong_dn`, `co_hat`…).
5. **Hằng số & bảng tra**.
6. **Trường nhập**: mã, nhãn, đơn vị, kiểu, **dải hợp lý**, bắt buộc; dạng đơn / theo viên / bảng hàng cố định.
7. **Công thức** (cú pháp gần Excel, tên biến):
```
S[i]        = (a1[i]*b1[i] + a2[i]*b2[i]) / 2          (mm², TB hai mặt ép – TCVN 6355-2)
R[i]        = P[i] * 1000 / S[i]                         (MPa, P nhập kN)
R_hop_le    = LOAI_LECH(R, 35%, toi_da_loai = 1)         → loại 1 viên; ≥ 2 viên lệch → "THỬ LẠI"
R_tb        = LAM_TRON(TRUNG_BINH(R_hop_le), 0,1)
```
8. **Quy tắc loại mẫu lệch**: ngưỡng %, số mẫu tối đa được loại, số mẫu tối thiểu còn lại, hành động khi vượt (thử lại → hệ thống tạo lại công đoạn thử, báo thiếu mẫu nếu không đủ viên lưu).
9. **Kết quả xuất & mẫu in** + **tự phát hiện sai lệch phương pháp** (ví dụ khoảng gối uốn ngoài quy định).

### 4.3. SỐ LƯỢNG MẪU, PHÂN VIÊN, MẪU LƯU (thiết kế tự tính theo tiêu chuẩn)
**Nguyên tắc**
- Mỗi biểu mẫu khai **số mẫu cần thử** theo tiêu chuẩn phương pháp.
- Khi tiếp nhận, hệ thống cộng các chỉ tiêu được chọn → **số lượng tối thiểu cần nhận = Σ(số mẫu thử) − (phần được dùng lại) + mẫu lưu + dự phòng thử lại**, và **báo ngay nếu khách gửi thiếu**.
- **Dùng lại mẫu** khi tiêu chuẩn cho phép (ví dụ TCVN 6355-4 cho dùng **5 nửa viên còn lại sau thử nén** để thử hút nước; viên đo kích thước/ngoại quan dùng tiếp cho thử cơ lý).
- **Phân viên tự động** theo thứ tự, in số viên lên biên bản và tem.
- Tất cả con số dưới đây là **cấu hình** – QL kỹ thuật sửa khi cần.

**Gạch xây đất sét nung (TCVN 6355-1…4)**
| Chỉ tiêu | Số mẫu thử | Viên số | Ghi chú |
|---|---|---|---|
| Kích thước & khuyết tật ngoại quan | 5 | 1–5 | Đo xong dùng tiếp cho nén |
| Cường độ nén | 5 (nguyên viên hoặc 5 nửa viên với gạch rỗng 4 lỗ/phi tiêu chuẩn) | 1–5 | |
| Cường độ uốn | 5 | 6–10 | |
| Độ hút nước | 5 | 11–15 *(hoặc 5 nửa còn lại sau nén – tùy chọn)* | |
| **Dự phòng thử lại** | 2 | 16–17 | Cho trường hợp 2 mẫu lệch > 35 % |
| **Mẫu lưu** | 3 | 18–20 | |
| **Tổng đề nghị nhận** | **20 viên** (tối thiểu 15 – đúng như ASIA đang dùng M1–M15) | | |

**Gạch bê tông (TCVN 6477:2016)** *(GĐ 1b)*
| Chỉ tiêu | Số mẫu | Viên số |
|---|---|---|
| Kích thước & ngoại quan | 5 | 1–5 (dùng tiếp) |
| Cường độ nén | 3 nguyên viên | 1–3 |
| Độ thấm nước | 3 | 4–6 |
| Độ hút nước | 3 | 7–9 |
| Độ rỗng | 3 | dùng lại 1–3 trước khi nén (đo cát lấp lỗ) |
| Dự phòng + lưu | 1 + 3 | 10–13 |
| **Tổng đề nghị nhận** | **13 viên** (tiêu chuẩn lấy 10 viên/lô) | |

**Cốt liệu lớn (TCVN 7572-1:2006)** – tính theo khối lượng
- 🟩 Bảng 3 – khối lượng nhỏ nhất cho từng phép thử (kg), theo cỡ hạt **5–10 / 10–20 / 20–40 / 40–70 / > 70 mm**:
  | Phép thử | 5–10 | 10–20 | 20–40 | 40–70 | > 70 |
  |---|---|---|---|---|---|
  | Thành phần cỡ hạt | 5,0 | 5,0 | 15,0 | 30,0 | 50 |
  | Bùn, bụi, sét | 0,25 | 1,0 | 5,0 | 15,0 | 15,0 |
  | Hạt thoi dẹt | 10,0 | 10,0 | 10,0 | 20,0 | 30,0 |
  | Nén dập (xi lanh 75 mm) | 0,8 | 0,8 | + | + | + |
  | Nén dập (xi lanh 150 mm) | 6,0 | 6,0 | 6,0 | + | + |
  | Los Angeles | 10,0 | 10,0 | 20,0 | + | + |
  | KLR, KLTT, độ hút nước | 0,5 | 1,0 | 2,5 | 2,5 | 2,5 |
  | KL thể tích xốp, độ hổng | 6,5 | 15,5 | 30,0 | 60,0 | 60,0 |
  | Độ ẩm | 1,0 | 2,0 | 5,0 | 10,0 | 20,0 |
  *("+" : đập xuống cỡ nhỏ hơn liền kề trước khi thử)*
- ⚙️ Khối lượng cần nhận = Σ khối lượng các phép thử đã chọn (theo cỡ hạt lớn nhất) × **hệ số rút gọn/dự phòng** (cấu hình) + **mẫu lưu** (mặc định bằng 1 lần khối lượng thử thành phần hạt). TCVN 7572-1 mục 4.2.4 yêu cầu mẫu trung bình không nhỏ hơn 4 lần khối lượng Bảng 3 – QLKT chốt cách áp hệ số này khi cấu hình.
- Ví dụ đá 5-20, gói đầy đủ (thành phần hạt, bùn, thoi dẹt, nén dập 75 mm, LA, Cl⁻, kiềm): Σ ≈ 26,8 kg + hóa ~1 kg → hệ thống hiển thị "**tối thiểu ~28 kg thử + lưu ~5 kg**" (trước hệ số).
- Bảng 2 – khối lượng mẫu ban đầu khi **lấy mẫu tại nguồn**: Dmax 10 mm 2,5 kg · 20 mm 5,0 kg · 40 mm 10,0 kg · 70 mm 15,0 kg (dùng khi ASIA tự lấy mẫu).

**Cốt liệu mịn (TCVN 7572-1 Bảng 1)** *(GĐ 1b)*: cấu hình khối lượng theo Bảng 1 tương tự.

**Vữa/keo dán gạch (GĐ 1b)**: 1 bao nguyên (thường 25 kg) – thử ~10 kg cho 5 nhóm × 10 mẫu; lưu phần còn lại (≥ 5 kg) trong bao kín.

**Ống nhựa (GĐ 1b)**: số đoạn ống & chiều dài theo từng chỉ tiêu TCVN 8699 – QLKT khai khi cấu hình nhóm này; hệ thống cộng tổng chiều dài cần nhận.

**Mẫu lưu – thời hạn**: tiêu chuẩn phương pháp không quy định; phiếu ASIA ghi "không nhận khiếu nại khi hết hạn lưu mẫu theo quy định" → **ASIA quy định nội bộ**. Thiết kế mặc định: **lưu 30 ngày kể từ ngày phát hành phiếu**, cấu hình theo nhóm vật liệu/khách; đến hạn hệ thống nhắc hủy, ghi người hủy.

### 4.4. Thư viện hàm
| Nhóm | Hàm |
|---|---|
| Số học | `+ − × ÷ ^`, `CAN`, `TRI_TUYET_DOI`, `PI`, `LOG` |
| Tổng hợp | `TONG`, `TRUNG_BINH`, `NHO_NHAT`, `LON_NHAT`, `DEM`, `DO_LECH_CHUAN`, `TRUNG_VI` |
| Chuỗi | `CONG_DON`, `TI_LE_PHAN_TRAM` |
| Tra bảng | `TRA`, `TRA_KHOANG`, `NOI_SUY`, `NOI_SUY_2D` |
| Điều kiện | `NEU`, `CHON`, `VA`, `HOAC` |
| Làm tròn | `LAM_TRON(x, buoc)` – bước 0,1 / 0,01 / 0,5 / 1…, `LAM_TRON_TCVN` |
| Loại mẫu lệch | `LOAI_LECH(x, nguong_%, toi_da_loai, toi_thieu_con_lai)` → tập hợp lệ + viên bị loại + cờ "thử lại" |
| Ngày | `CONG_NGAY_LAM_VIEC` |

**Kỹ thuật:** thư viện biểu thức có sẵn, đã kiểm chứng, chạy trong hộp cát, số thập phân chính xác; tên hàm tiếng Việt là lớp hiển thị. Chọn thư viện khi code (tra bản mới nhất).

### 4.5. Tính lại tức thì · 4.6. Đơn vị đo
Đồ thị phụ thuộc biến; kết quả hiện khi gõ; phát hiện vòng lặp/biến thiếu/sai đơn vị lúc cấu hình. Quy đổi tự động kN↔N, MPa↔N/mm², g↔kg, mm↔cm↔m, ml↔L.

### 4.7. Quản lý cấu hình: "AI soạn – người duyệt"
```
  Kho cấu hình (tệp có cấu trúc + Git)
  ├── bieu-mau/   ├── bang-tra/   ├── muc-yeu-cau/   ├── so-mau/   └── mau-in/
  ① QLKT yêu cầu bằng lời → ② Claude Code soạn/sửa tệp + ca kiểm tra
  ③ Tự chạy ca kiểm tra → ④ QLKT xem so sánh trên giao diện → GĐ duyệt
  ⑤ Nạp thành phiên bản mới + ngày hiệu lực
```
**Giao diện "Cấu hình" GĐ 1**: xem mọi thứ (tiếng Việt); **sửa trực tiếp các bảng hay đổi** (mức yêu cầu, bảng tra, đơn giá, thời gian công đoạn, số mẫu, dải hợp lý, độ chính xác); chạy thử; duyệt & phát hành; xem trước tác động. Trình sửa công thức trên giao diện: chỉ làm khi thực tế cần.

### 4.8. Ca kiểm tra · 4.9. Phiên bản
- Ca kiểm tra từ Excel ASIA, so **theo độ chính xác báo cáo**; với L1, L5, L16, L17 ca kiểm tra ghi **kết quả đúng chuẩn** (khác Excel, có chú thích).
- Nháp → Đã phát hành → Ngừng dùng; mẫu đang thử giữ phiên bản cũ; mỗi kết quả lưu đúng phiên bản biểu mẫu + bảng tra + mức yêu cầu.

---

## 5. MỨC YÊU CẦU, LÀM TRÒN & KẾT LUẬN

### 5.1. Bộ mức yêu cầu
Mỗi bộ = 1 văn bản căn cứ (QCVN 16:2023/BXD + TT 41/2026; TCVN 6477:2016; TCVN 7570:2006; TCVN 9205:2012; TCVN 7899-1:2008; TCVN 8699:2011…), có ngày hiệu lực, văn bản thay thế, tệp gốc. Quy tắc: chỉ tiêu · điều kiện (theo thuộc tính) · biến so · kiểu so (≥, ≤, khoảng, chữ, bao cấp phối) · ngưỡng · câu in phiếu.

### 5.2. Ví dụ
**Gạch bê tông theo mác (TCVN 6477:2016)**: 3,5 → TB ≥ 3,5 / min ≥ 3,1 · 5 → 5 / 4,5 · 7,5 → 7,5 / 6,7 · 10 → 10 / 9 · 12,5 → 12,5 / 11,2 · 15 → 15 / 13,5 · 20 → 20 / 18; hút nước 3,5–5 ≤ 14 %, 7,5–15 ≤ 12 %.
**Bùn bụi sét đá** theo cấp BT: > B30 ≤ 1,0 · B15–B30 ≤ 2,0 · < B15 ≤ 3,0 → không có cấp BT thì in cả 3 dòng.
**Cấp phối**: bao [min–max] mỗi sàng theo cỡ hạt/loại cát.

### 5.3. Làm tròn (độ chính xác báo cáo) – theo tiêu chuẩn
| Chỉ tiêu | Báo cáo chính xác đến | Căn cứ |
|---|---|---|
| Gạch – cường độ nén | **0,1 MPa** | TCVN 6355-2 (đã tra) |
| Gạch – cường độ uốn | 0,1 MPa | TCVN 6355-3 *(cùng bộ, đối chiếu bản gốc khi cấu hình)* |
| Gạch – độ hút nước | **0,1 %** | TCVN 6355-4 mục 6 (đã tra) |
| Gạch BT – cường độ nén | **0,1 MPa** | TCVN 6477 (đã tra) |
| Gạch BT – độ thấm nước | 0,1 L/m².h | TCVN 6477 *(đối chiếu)* |
| Gạch BT – độ rỗng | 0,1 % | thông lệ |
| Cốt liệu – sót trên sàng, bùn bụi sét, thoi dẹt, nén dập, Los Angeles, hạt sét | 0,1 % | TCVN 7572 các phần *(đối chiếu từng phần khi cấu hình)* |
| Cát – mô đun độ lớn | 0,01 | TCVN 7572-2 *(đối chiếu)* |
| Cl⁻ | 0,001 % | TCVN 7572-15 *(đối chiếu)* |
| Keo dán gạch – bám dính | 0,1 N/mm² | TCVN 7899-2 *(đối chiếu)* |
| Thời gian mở | theo mốc thử (phút) | TCVN 7899-2 |
| Ống nhựa – kích thước | 0,01 mm; % đến 0,1 | TCVN 8699 *(đối chiếu)* |
- Lưu **giá trị đầy đủ** + **giá trị công bố**; phiếu in giá trị công bố; cách làm tròn: quy tắc làm tròn số thông thường (≥ 5 lên).
- Các dòng "*đối chiếu*" do QLKT kiểm bản gốc khi nạp cấu hình nhóm đó (thao tác 1 lần).

### 5.4. Kết luận
- Hệ thống **luôn tính đạt/không nội bộ** để cảnh báo soát xét (so trên giá trị công bố).
- **Phiếu gửi tổ chức chứng nhận: KHÔNG in câu kết luận** (đã chốt) – chỉ kết quả + mức yêu cầu. Đây là **mặc định cho mọi khách**; cài đặt "có in kết luận" vẫn để sẵn theo từng khách nếu sau này có khách yêu cầu.
- Chỉ tiêu dạng chữ: TNV chọn từ danh sách; hệ thống so giá trị yêu cầu.

---

## 6. MÔ HÌNH DỮ LIỆU

### 6.1. Sơ đồ
```
KhachHang ──< NguoiLienHe ; KhachHang ──1 CaiDatKhach
    └──< PhieuYeuCau ──< DongChiTieuPhieu (giá áp dụng, sửa được)
              └──< Mau ──< ChiDinhThu >── ChiTieu ──< BieuMauTinh (phiên bản)
                    │          ├──< CongDoan ; ├──< PhanVien ; ├──< SoLieu ; ──> KetLuan
                    │          └──> PhienThu (mẻ) ──< ThietBiDung, DieuKienMoiTruong
                    ├──< AnhMau, MauLuu, GiaoNhanMau
                    └──> LoaiSanPham
              ├──< PhieuKetQua ; └──< ThanhToan
BoMucYeuCau ──< QuyTac ; BangTra ──< DongBangTra ; VaiTro ──< Quyen ; NhanVien >──< VaiTro
UyQuyen ; NhatKy ; SaiLechPhuongPhap ; SuKhongPhuHop ; ThietBi ──< HieuChuan, KiemTraGiuaKy
Phong ; DonViThauPhu ──< GuiThauPhu
```

### 6.2. Bảng & trường chính
**Danh mục**
| Bảng | Trường chính |
|---|---|
| KhachHang | mã viết tắt, tên, MST, địa chỉ, email nhận KQ |
| CaiDatKhach | có in kết luận (mặc định **không**), quy tắc ra quyết định, mục đích mặc định, người liên hệ mặc định, email KQ, hạn lưu mẫu, câu ghi chú mặc định (ví dụ "Được đối chiếu ráp mã sau khi có kết quả thử nghiệm" – chỉ là **dòng chữ in** theo yêu cầu khách) |
| NguoiLienHe | khách, họ tên, chức vụ, SĐT, email |
| NhanVien | họ tên, chức danh in phiếu, chữ ký (ảnh), vai trò, nhóm vật liệu phụ trách, chứng chỉ (lĩnh vực, hạn) |
| ThietBi | mã, tên, số hiệu, phạm vi đo, phòng, hạn hiệu chuẩn, kiểm tra giữa kỳ, chứng nhận, trạng thái, có ghi môi trường (tủ sấy, bể ngâm) |
| Phong, TieuChuan, DonVi, NhomVatLieu | như cũ |
| LoaiSanPham | nhóm, tên, thuộc tính kỹ thuật, **quy tắc số mẫu & phân viên**, gói mặc định, mẫu gợi ý tên (chỉ để kiểm tra mâu thuẫn) |
| ChiTieu | mã, tên, đơn vị tính tiền, **đơn giá** (lịch sử), thời gian chuẩn, tiêu chuẩn, nhóm, biểu mẫu hiện hành, độ chính xác báo cáo, **thuê ngoài (ASIA tự quyết, bật/tắt + đơn vị mặc định)**, độ KĐBĐ (để trống được), có trong danh mục tự công bố |
| DonViThauPhu | tên, liên hệ |

**Nghiệp vụ**
| Bảng | Trường chính |
|---|---|
| PhieuYeuCau | số phiếu, khách, liên hệ, kênh nhận, ngày nhận, hạn trả (tính), mục đích, số chứng nhận, biên bản giao mẫu, đính kèm, có in kết luận, tổng tiền, trạng thái |
| **DongChiTieuPhieu** | phiếu YC, chỉ tiêu, số lượng, **đơn giá danh mục**, **đơn giá áp dụng** (sửa được), lý do điều chỉnh, thành tiền |
| Mau | mã mẫu, phiếu YC, loại sản phẩm, **tên mẫu nguyên văn**, thuộc tính kỹ thuật, nguồn gốc, nơi lấy mẫu, người lấy mẫu, số tem, **số viên/khối lượng nhận**, **số cần tối thiểu (tính)**, mô tả tình trạng, ảnh, trạng thái, hạn lưu |
| PhanVien | mẫu, chỉ định thử, danh sách số viên / khối lượng phân bổ, vai trò (thử / dự phòng / lưu) |
| ChiDinhThu | mẫu, chỉ tiêu, phiên bản biểu mẫu, bộ mức YC, TNV, trạng thái, **thuê ngoài (có/không)**, lần thử (1, 2 nếu thử lại) |
| CongDoan | chỉ định thử, tên, dự kiến bắt đầu/kết thúc, thực tế, người làm, trạng thái |
| PhienThu | mã, chỉ tiêu/công đoạn, ngày giờ, TNV, các chỉ định thử trong mẻ, **cách nhập (giấy/trực tiếp)**, ảnh phiếu giấy |
| ThietBiDung | phiên thử, thiết bị, hạn hiệu chuẩn lúc dùng |
| DieuKienMoiTruong | phòng hoặc thiết bị, thời điểm, nhiệt độ, độ ẩm, người ghi |
| SoLieu | chỉ định thử, mã biến, chỉ số viên, giá trị, đơn vị, loại (nhập/tính), giá trị đầy đủ & công bố, **bị loại do lệch (có/không)**, người nhập, thời điểm, tệp bằng chứng |
| KetLuan | chỉ định thử, kết quả công bố, mức YC in, đạt/không (nội bộ) |
| SaiLechPhuongPhap | chỉ định thử, nội dung, tự phát hiện/tay, in phiếu |
| PhieuKetQua | số phiếu, mẫu, phiên bản, thay thế cho, lý do, soát xét, duyệt, thời điểm, PDF, mã băm, mã QR, đã gửi lúc |
| GuiThauPhu | chỉ định thử, đơn vị, ngày gửi/nhận, phiếu gốc |
| GiaoNhanMau | mẫu, từ – cho, vị trí, thời điểm |
| MauLuu | mẫu, vị trí, hạn lưu, ngày hủy, người hủy |
| SuKhongPhuHop | mẫu/chỉ tiêu, mô tả, người báo, xử lý |
| ThanhToan | phiếu YC, số tiền, đã thu, ngày, hình thức |

### 6.3. Quy mô
~2 triệu giá trị/năm; PDF ~5 GB/năm.

---

## 7. QUY TRÌNH NGHIỆP VỤ & TRẠNG THÁI

### 7.1. Trạng thái MẪU (tự chuyển)
```
Nháp ─► Đã tiếp nhận ─► Đang thực hiện ─► Chờ soát xét ─► Chờ duyệt ─► Đã phát hành ─► Đã trả KQ
             │      (chờ chuẩn bị · đang sấy/ngâm/   ▲           │              ├─► Bản thay thế R1, R2…
             │       dưỡng hộ · đang thử · thử lại · └─ Trả lại ◄┘              └─► Mẫu lưu → Đã hủy mẫu
             │       chờ thầu phụ)
             └─► Hủy (lý do)
```

### 7.2. Trạng thái CHỈ TIÊU
`Chờ phân công → Đã phân công → [Chuẩn bị] → [Đang sấy/ngâm/dưỡng hộ – đếm ngược] → Đến hạn thử → Đã nhập → (Thử lại nếu vượt quy tắc loại mẫu lệch) → Đã soát xét`
Thuê ngoài: `Chờ gửi → Đã gửi → Đã nhận kết quả`.

### 7.3. Các bước
| Bước | Ai | Việc | Tự động |
|---|---|---|---|
| 1. Tạo phiếu YC | Tiếp nhận | Chọn khách (tự điền cài đặt khách); đính kèm; **dán hàng loạt** nhiều mẫu | Số phiếu |
| 2. Chỉ tiêu & giá | Tiếp nhận/Kinh doanh | Tick gói chỉ tiêu; **sửa đơn giá từng dòng khi cần** (ghi lý do) | Giá danh mục, thành tiền |
| 3. Xem xét yêu cầu | Tiếp nhận | Bật **thuê ngoài** cho chỉ tiêu nếu ASIA quyết định | Kiểm tra năng lực (GĐ 1b) |
| 4. Khai mẫu | Tiếp nhận | Tên mẫu nguyên văn, thuộc tính, **số viên/khối lượng nhận** | Cảnh báo tên mâu thuẫn; **tính số cần tối thiểu, báo thiếu**; hạn trả theo công đoạn |
| 5. Nhận mẫu & phân viên | Tiếp nhận | Ảnh, tình trạng | **Phân viên tự động**; in **tem nhãn** (mục 15.2) |
| 6. Phân công | Tự động + TP | Chỉnh ngoại lệ | Theo TNV phụ trách nhóm, cân tải |
| 7. Thực hiện | TNV | Theo "Hôm nay": sấy, ngâm, dưỡng hộ, thử theo **phiên thử** | Đếm ngược, nhắc đúng ngày |
| 8. Nhập số liệu | TNV | **Hai cách** (U1): (a) in phiếu ghi giấy → ghi khi thử → nhập dồn cuối buổi + chụp ảnh phiếu giấy; (b) nhập trực tiếp trên máy tính bảng/điện thoại cạnh máy | Chặn thiết bị quá hạn; tính tức thì; **loại mẫu lệch**; nếu phải **thử lại** → tạo lần thử 2 với viên dự phòng |
| 9. Soát xét | TP | Theo ngoại lệ | Tô ô bất thường; xem trước PDF |
| 10. Duyệt | GĐ / ủy quyền | Hàng loạt, cả điện thoại | Khóa; PDF; QR; mã băm |
| 11. Trả KQ | Tiếp nhận | Email/tải/in | Ghi đã gửi; hạn lưu mẫu |
| 12. Thu tiền | Kế toán | Cập nhật | Công nợ |

### 7.4. Lịch "Hôm nay"
Mẫu đến ngày thử (nhóm theo chỉ tiêu → "Mở phiên thử" / "In phiếu ghi giấy"); mẫu cần chuẩn bị/đưa vào sấy/ngâm; mẫu cần thử lại; sắp trễ/đã trễ; thiết bị cần ghi môi trường.

### 7.5. Cảnh báo & thông báo
Sắp hạn/quá hạn; thiết bị sắp hết hạn hiệu chuẩn (30 ngày); chưa ghi môi trường lúc 9 giờ; chứng chỉ TNV sắp hết hạn; mẫu thầu phụ quá hạn; mẫu lưu đến hạn hủy; **tóm tắt cuối ngày cho GĐ**.

---

## 8. ĐÁNH SỐ TỰ ĐỘNG
| Loại số | Khuôn mặc định | Ví dụ |
|---|---|---|
| Số phiếu yêu cầu | `{STT:5}.{YY}/VLXD.ASIA-{MA_KH}` | `18901.26/VLXD.ASIA-GREENCERT` |
| Mã mẫu | `M{YY}-{STT:6}` | `M26-004512` |
| Số phiếu kết quả | `KQ{YY}-{STT:6}` (+`-R1`…) | `KQ26-004512-R1` |
| Số phiên thử | `PT{YY}-{STT:5}` | `PT26-00321` |
| Số hợp đồng | `{STT:2}/{YYYY}/HĐLK.ASIA-{MA_KH}` | `01/2026/HĐLK.ASIA-ICB` |
Khuôn cấu hình được; không trùng, không nhảy số khi hủy; trường "Số tham chiếu của khách".

---

## 9. PHÂN QUYỀN ĐỘNG

### 9.1. Nguyên tắc
Quyền cố định do phần mềm định nghĩa; vai trò = tập quyền (quản trị tự tạo/sửa); phạm vi theo nhóm vật liệu/"của mình"; nhiều vai trò/người; ủy quyền có thời hạn ("KT. Giám đốc"); **4 mắt** (người nhập không tự soát xét/duyệt); kiểm tra ở máy chủ.

### 9.2. Vai trò định nghĩa sẵn
| Quyền \ Vai trò | Quản trị | Giám đốc | Trưởng phòng | TNV | Tiếp nhận | Kế toán | QL kỹ thuật | Chỉ xem |
|---|---|---|---|---|---|---|---|---|
| Người dùng, vai trò | ✔ | | | | | | | |
| Khách hàng & cài đặt khách | ✔ | ✔ | ✔ | | ✔ | ✔ | | 👁 |
| Thiết bị, phòng | ✔ | ✔ | ✔ | 👁 | | | ✔ | 👁 |
| Tạo phiếu YC, khai mẫu | | ✔ | ✔ | | ✔ | | | |
| **Sửa đơn giá trên phiếu** | | ✔ | | | ✔ (trong giới hạn % cấu hình) | ✔ | | |
| **Bật/tắt thuê ngoài** | | ✔ | ✔ | | | | ✔ | |
| Phân công (điều chỉnh) | | ✔ | ✔ | | | | | |
| Nhập số liệu, phiên thử | | | ✔ | ✔ (việc của mình) | | | | |
| Ghi môi trường | | | ✔ | ✔ | | | | |
| Soát xét | | ✔ | ✔ | | | | | |
| Duyệt & phát hành | | ✔ | (ủy quyền) | | | | | |
| Phát hành bản thay thế | | ✔ | | | | | | |
| Cấu hình: xem | | 👁 | 👁 | | | | ✔ | |
| Cấu hình: sửa bảng | | | | | | | ✔ | |
| Cấu hình: duyệt phát hành | | ✔ | | | | | | |
| Đơn giá danh mục | ✔ | ✔ | 👁 | | 👁 | ✔ | | |
| Thu tiền / công nợ | | ✔ | | | ✔ (ghi nhận) | ✔ | | |
| Báo sự không phù hợp | ✔ | ✔ | ✔ | ✔ | ✔ | | ✔ | |
| Nhật ký hệ thống | ✔ | ✔ | | | | | | |

---

## 10. MẪU IN BIÊN BẢN & PHIẾU KẾT QUẢ

### 10.1. Nguyên tắc
- Giữ **đúng bố cục phiếu hiện tại**; ghép từ khối: Tiêu đề · Thông tin mẫu · Bảng kết quả (STT – Chỉ tiêu – Đơn vị – Kết quả – Mức yêu cầu) · Phụ lục · Sai lệch phương pháp · Ghi chú thầu phụ · (Kết luận – **mặc định không in**) · Chữ ký 3 cấp · Điều khoản · Chân trang (Trang x/y, số phiếu, QR).
- **Tên mẫu in nguyên văn khách khai**; dòng ghi chú theo khách (ví dụ câu "ráp mã") là cấu hình.
- Viên bị loại do lệch: biên bản ghi rõ "Viên … bị loại (lệch …% > 35 %)"; phiếu KQ in TB của các viên hợp lệ.
- **Ba tài liệu**: Biên bản thử nghiệm (số đo gốc, số viên) · Phiếu kết quả · Phụ lục.
- **Phiếu ghi số liệu giấy**: in trắng cho mỗi phiên thử, QR phiên, đúng ô theo biểu mẫu, đủ hàng cho số viên mỗi mẫu.
- Bỏ mã LAS-XD nếu còn (NĐ 14/2026).

### 10.2. Kỹ thuật
HTML/CSS A4 → PDF máy chủ, lưu vĩnh viễn; chữ ký ảnh chèn sau khi duyệt (đến khi có ký số); chốt mẫu phiếu sớm ở bước demo.

### 10.3. Trang xác thực QR tối giản
Chỉ: số phiếu, ngày phát hành, trạng thái (còn hiệu lực / bị thay thế bởi …), mã băm PDF. Không tên khách, nhà sản xuất, kết quả.

---

## 11. TOÀN VẸN DỮ LIỆU, NHẬT KÝ, KHÓA PHIẾU
1. Nhật ký mọi thay đổi (ai – lúc nào – cũ – mới – lý do).
2. Không xóa cứng.
3. Khóa sau duyệt; sửa = bản thay thế; QR phiếu cũ báo bị thay thế.
4. Lưu bối cảnh: phiên bản cấu hình, thiết bị + hạn HC, môi trường, phiên thử, cách nhập (giấy/trực tiếp).
5. Số đo gốc bắt buộc (trừ chỉ tiêu "đọc trực tiếp từ máy").
6. Bằng chứng: ảnh phiếu ghi giấy, ảnh màn hình máy, tệp xuất – đính vào phiên thử.
7. Thời gian theo máy chủ; ngày thử khớp lịch công đoạn.
8. Viên bị loại vẫn lưu số liệu, chỉ đánh dấu "loại" (không xóa).
9. Nút báo sự không phù hợp.

---

## 12. TIỀN TỐI THIỂU
| Chức năng | Mô tả |
|---|---|
| Đơn giá danh mục | Theo chỉ tiêu (từ bảng đơn giá chốt), có lịch sử |
| **Giá áp dụng trên phiếu/đơn hàng** | Mặc định = giá danh mục; **sửa được từng dòng** khi lập phiếu/báo giá (ghi lý do; người sửa và % chênh lệch lưu nhật ký; giới hạn % theo vai trò) |
| Thành tiền | Số lượng × giá áp dụng theo đơn vị tính |
| Thu tiền | Chưa thu / Một phần / Đã thu; ngày, hình thức |
| Công nợ | Theo khách, tuổi nợ; xuất Excel |
| Giá thị trường | Bảng tham khảo đối thủ – chỉ GĐ/Kinh doanh |
*Báo giá đầy đủ, hợp đồng, hóa đơn điện tử: GĐ 3 – sẽ dùng chung "giá áp dụng" này.*

---

## 13. THIẾT KẾ TRẢI NGHIỆM (UX)

### 13.1. Nguyên tắc
1. Đúng nhịp phòng thí nghiệm: mẻ, lịch công đoạn, **giấy hoặc trực tiếp**.
2. Ít gõ nhất: cài đặt khách, dán hàng loạt, nhân bản, gợi ý.
3. Nhanh như Excel: lưới, Tab/Enter, dán khối, tự lưu.
4. Thấy kết quả ngay, cạnh mức yêu cầu; viên bị loại gạch ngang + lý do.
5. Theo ngoại lệ cho người quản lý.
6. Trạng thái tự chuyển.
7. Màu: xanh đạt/xong · đỏ không đạt/quá hạn · vàng cảnh báo · xám chưa làm · tím đang sấy/ngâm/dưỡng hộ.
8. Ctrl+K tìm mọi thứ.
9. Điện thoại/máy tính bảng: TNV nhập cạnh máy, quét tem; GĐ duyệt.
10. Số kiểu Việt Nam, chấp nhận dấu chấm khi dán.
11. Học trong màn hình, video 2 phút/vai trò, môi trường tập dượt.
12. Không mất dữ liệu khi mất mạng (nháp cục bộ + đồng bộ).

### 13.2. Bố cục
```
┌──────────────────────────────────────────────────────────────────────┐
│ [Logo ASIA]  🔍 Tìm số phiếu, mẫu, khách… (Ctrl+K)        🔔3  👤 Văn │
├────────────┬─────────────────────────────────────────────────────────┤
│ Hôm nay    │                                                         │
│ Tiếp nhận  │                 NỘI DUNG MÀN HÌNH                       │
│ Mẫu        │                                                         │
│ Phiên thử  │                                                         │
│ Soát xét   │                                                         │
│ Duyệt      │                                                         │
│ Tra cứu    │                                                         │
│ Công nợ    │                                                         │
│ ─────────  │                                                         │
│ Danh mục   │                                                         │
│ Cấu hình   │                                                         │
│ Quản trị   │                                                         │
└────────────┴─────────────────────────────────────────────────────────┘
```

### 13.3. Danh sách màn hình
| # | Màn hình | Người dùng | GĐ |
|---|---|---|---|
| S01 | Đăng nhập (+ 2 lớp) | Tất cả | 0 |
| S02 | **Hôm nay** | TNV, TP | 1a |
| S03 | Danh sách phiếu yêu cầu | Tiếp nhận | 1a |
| S04 | **Tạo phiếu YC – nhập hàng loạt, giá áp dụng** | Tiếp nhận | 1a |
| S05 | Nhận mẫu – kiểm đủ số lượng – phân viên – in tem | Tiếp nhận | 1a |
| S06 | Danh sách mẫu (lọc/nhóm) + điều chỉnh phân công | TP | 1a |
| S07 | **Phiên thử (mẻ)** – nhập trực tiếp / nhập từ phiếu giấy | TNV | 1a |
| S08 | Ghi điều kiện môi trường | TNV | 1a |
| S09 | **Soát xét theo ngoại lệ** | TP | 1a |
| S10 | **Duyệt hàng loạt (máy tính + điện thoại)** | GĐ | 1a |
| S11 | Chi tiết mẫu (dòng thời gian) | Tất cả | 1a |
| S12 | Tra cứu & xuất Excel | Tất cả | 1a |
| S13 | Mẫu lưu & hủy mẫu (giao nhận: 1b) | Tiếp nhận | 1a |
| S14 | Công nợ & thu tiền | Kế toán | 1a |
| S15 | Danh mục: khách & cài đặt, nhân viên, thiết bị, phòng, tiêu chuẩn, thầu phụ | Quản trị | 0 |
| S16 | Danh mục chỉ tiêu & đơn giá (+ cờ thuê ngoài) | QLKT/Kế toán | 0 |
| S17 | Loại sản phẩm, số mẫu & phân viên, gói thử | QLKT | 0 |
| S18 | **Cấu hình: xem – sửa bảng – chạy thử – duyệt** | QLKT, GĐ | 0 |
| S19 | Quản trị: người dùng, vai trò, ủy quyền | Quản trị | 0 |
| S20 | Quản trị: khuôn đánh số, ngày nghỉ, cấu hình chung, mẫu tem | Quản trị | 0 |
| S21 | Nhật ký hệ thống | Quản trị/GĐ | 0 |
| S22 | Tổng quan & KPI | GĐ | 1a/1b |
| S23 | Trang xác thực phiếu (công khai) | Bên ngoài | 1a |
| S24 | Thầu phụ: gửi/nhận | Tiếp nhận/TP | 1b |
| S25 | Báo sự không phù hợp | Tất cả | 1a |

### 13.4. Phác thảo màn hình chính

**S04 – Tạo phiếu yêu cầu**
```
┌ PHIẾU YÊU CẦU 18901.26/VLXD.ASIA-GREENCERT ─────────────────────────────── [Lưu nháp] [Xác nhận] ┐
│ Khách: [GreenCert ▾] → tự điền: liên hệ Nguyễn A · Mục đích: Chứng nhận hợp quy                    │
│        · Kết luận trên phiếu: KHÔNG · Email KQ: kq@greencert… · Ghi chú in: "Được đối chiếu ráp mã…" │
│ Số tham chiếu khách: [16868.26/VLXD]  BB giao mẫu: [39224.GC/BBGM-GS1]  📎 email.pdf 📎 bbgm.jpg     │
│ Loại sản phẩm: [Gạch đất sét nung ▾]   Gói thử: [Chứng nhận hợp quy QCVN 16 ▾]                      │
├────┬───────────────────────────────────┬──────┬────────────┬─────┬──────────────┬──────────┬────────┤
│ #  │ Tên mẫu (nguyên văn khách khai)    │Số lỗ │ D×R×C (mm) │ Mác │ Viên nhận/cần │ Số tem   │ ⚠      │
│ 1  │ Gạch đất sét nung, 6 lỗ: 200x75x115│  6   │ 200×75×115 │ M50 │ 20 / 20 ✅    │ 13962GC  │        │
│ 2  │ Gạch đất sét nung, 6 lỗ: 200x90x130│  6   │ 200×90×130 │ M50 │ 15 / 20 🟡    │ 13964GC  │ thiếu dự phòng & lưu │
│ 3  │ Gạch đặc 215x96x56 M75             │  0   │ 215×96×56  │ M50 │ 20 / 20 ✅    │ 15037GC  │ ⚠ tên M75 ≠ mác M50 │
├────┴───────────────────────────────────┴──────┴────────────┴─────┴──────────────┴──────────┴────────┤
│ CHỈ TIÊU & GIÁ          SL   Giá danh mục   Giá áp dụng    Thành tiền   Thuê ngoài                   │
│ Cường độ nén            3    ...            [ ... ✎ ]       ...          ☐                            │
│ Cường độ uốn            3    ...            [ ... ]         ...          ☐                            │
│ Độ hút nước             3    ...            [ ... ]         ...          ☐                            │
│ Hạn trả dự kiến: 22/04 (gồm 24 h sấy + 24 h ngâm)                 Tổng: ... đ                        │
└──────────────────────────────────────────────────────────────────────────────────────────────────────┘
```
"Viên nhận/cần": 🟡 = đủ để thử nhưng thiếu dự phòng/lưu (vẫn nhận được, ghi chú); 🔴 = không đủ để thử.

**S02 – Hôm nay (TNV)**
```
 HÔM NAY · Thứ Tư 15/04/2026 · Vũ Văn Công
 ┌ ĐẾN NGÀY THỬ ─────────────────────────────────────────────────────────────────┐
 │ Gạch đất sét – Nén .............. 12 mẫu   [Mở phiên thử] [In phiếu ghi giấy]  │
 │ Gạch đất sét – Hút nước (đã ngâm đủ 24 h) 8 mẫu [Mở phiên thử]                 │
 │ Đá – Nén dập ....................  4 mẫu   [Mở phiên thử]                      │
 ├ CẦN THỬ LẠI ──────────────────────────────────────────────────────────────────┤
 │ M26-004498 Nén: 2 viên lệch > 35 % → dùng viên dự phòng 16–17 + …              │
 ├ CẦN CHUẨN BỊ ─────────────────────────────────────────────────────────────────┤
 │ Hút nước: 6 mẫu sấy đạt khối lượng không đổi → đưa vào ngâm (xong 16/04 10:00)  │
 ├ CẢNH BÁO ─────────────────────────────────────────────────────────────────────┤
 │ 🔴 2 mẫu quá hạn · 🟡 Chưa ghi nhiệt độ – độ ẩm Lab 1 [Ghi ngay]                │
 └───────────────────────────────────────────────────────────────────────────────┘
```

**S07 – Phiên thử (nhập theo mẻ)**
```
┌ PHIÊN THỬ PT26-00321 · Gạch đất sét – Cường độ nén (TCVN 6355-2:2009) · BM v2 ─────────────────────┐
│ Cách nhập: (•) Trực tiếp  ( ) Từ phiếu giấy [📷 ảnh phiếu]                                         │
│ Thiết bị: [Máy nén MN01 ✅ HC 12/2026] [Thước TK03 ✅]   Lab 1: 27,4 °C · 66 %                        │
├──────────────┬──────┬───────────────┬───────────────┬──────────┬──────────┬───────────┬────────────┤
│ Mẫu          │ Viên │ Mặt 1 a×b (mm)│ Mặt 2 a×b (mm)│ P (kN)   │ R (MPa)  │ TB        │ So yêu cầu │
│ M26-004512   │  1   │ [105]×[95]    │ [104]×[95]    │ [78,96]  │  7,95    │           │            │
│ Mác 7,5      │  2   │ [106]×[94]    │ [106]×[94]    │ [83,21]  │  8,35    │           │            │
│              │  3   │ [103]×[94]    │ [103]×[93]    │ [74,02]  │  7,69    │  8,2 MPa  │ ✅ TB ≥ 7,5│
│              │  4   │ [103]×[95]    │ [103]×[95]    │ [89,88]  │  9,19    │           │ ✅ min ≥ 5 │
│              │  5   │ [105]×[93]    │ [105]×[93]    │ [74,81]  │  7,66    │           │            │
│ M26-004513   │  1   │ …             │               │          │          │           │            │
├──────────────┴──────┴───────────────┴───────────────┴──────────┴──────────┴───────────┴────────────┤
│ Xong 1/12 · Tự lưu 10:42 ✓                                          [Xong mẻ ▶]                     │
└────────────────────────────────────────────────────────────────────────────────────────────────────┘
```
- Ô xám tự tính; viên lệch > 35 % hiện ~~gạch ngang~~ + "loại"; 2 viên lệch → dòng đỏ "**Phải thử lại**".
- Máy tính bảng/điện thoại: từng mẫu dạng thẻ, bàn phím số, quét tem chuyển mẫu.

**S09 – Soát xét theo ngoại lệ**
```
 Chờ soát xét: 46 mẫu
 ┌ ✅ Toàn đạt, không cảnh báo (38) ─────────────── [Xem nhanh] [Chấp nhận tất cả] ┐
 ├ ⚠ Có cảnh báo (6): viên bị loại, sai lệch PP, thiết bị sắp hết hạn ── [Xem từng mẫu] ┤
 └ ❌ Có chỉ tiêu không đạt (2) ─────────────────────────────── [Xem từng mẫu] ┘
```

**S10 – Duyệt (điện thoại)**
```
┌──────────────────────────────┐
│ Chờ duyệt: 15 phiếu          │
│ ☑ Chỉ phiếu toàn đạt,        │
│   không cảnh báo             │
│ KQ26-004512 Gạch · ✅        │
│ …                            │
│ [ Duyệt & phát hành 13 ]     │
│ 2 phiếu cần xem từng cái ›   │
└──────────────────────────────┘
```

**S18 – Cấu hình**
```
┌ Cấu hình › Mức yêu cầu › QCVN 16:2023 (TT 41/2026) – Gạch đất sét · v1 (hiệu lực) ──────────────┐
│ [Nhân bản thành v2] [Lịch sử] [Văn bản gốc 📎]                                                  │
│ Mác │ Nén TB ≥ │ Nén min ≥ │ Uốn TB ≥ │ Uốn min ≥ │ Hút nước ≤                                   │
│ 5   │ 5,0      │ 3,5       │ 1,6      │ 0,8       │ 16                                           │
│ 7,5 │ 7,5      │ 5,0       │ 1,8      │ 0,9       │ 16                                           │
│ v2 (nháp): đổi 2 ô · Ca kiểm tra 24/24 ✅ · Tác động: 31 mẫu đang thử (giữ v1)                    │
│ [Gửi duyệt] → GĐ duyệt → hiệu lực từ [01/07/2026]                                               │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 13.5. Phím tắt
`Ctrl+K` tìm · `N` phiếu mới · `Tab/Enter` sang ô · `Ctrl+Enter` xong mẫu · `Alt+↓/↑` mẫu kế/trước · `?` danh sách phím tắt.

---

## 14. QUẢN LÝ THAY ĐỔI
| Tình huống | Ai | Cách làm |
|---|---|---|
| Quy chuẩn đổi ngưỡng | QLKT | Nhân bản bộ mức YC → sửa bảng trên giao diện → ca kiểm tra → GĐ duyệt → ngày hiệu lực |
| Tiêu chuẩn đổi phương pháp/quy tắc loại mẫu/làm tròn | QLKT + Claude | Mô tả bằng lời → AI sửa biểu mẫu + ca kiểm tra → duyệt |
| Thêm chỉ tiêu | QLKT + Claude | Thêm chỉ tiêu (mã, giá, thời gian) → AI tạo biểu mẫu → duyệt → gắn gói |
| Thêm nhóm vật liệu | QLKT + Claude | Đưa Excel/phiếu cũ → AI dựng loại sản phẩm, số mẫu, biểu mẫu, mức YC, mẫu in, ca kiểm tra → duyệt |
| Đổi số mẫu, thời gian sấy/ngâm/dưỡng hộ | QLKT | Sửa bảng |
| Đổi đơn giá danh mục | Kế toán/GĐ | Danh mục + ngày áp dụng |
| Điều chỉnh giá cho 1 đơn hàng | Tiếp nhận/Kinh doanh | Sửa giá áp dụng trên phiếu (trong giới hạn) |
| Bật/tắt thuê ngoài 1 chỉ tiêu | TP/GĐ/QLKT | Danh mục (mặc định) hoặc trên phiếu (từng lần) |
| Đổi mẫu phiếu/tem | QLKT + Claude | Phiên bản mẫu in mới |
| Đổi cài đặt khách | Tiếp nhận/GĐ | Cài đặt khách |
**Kiểm soát thay đổi**: Nháp → Ca kiểm tra → Người thứ hai rà → GĐ duyệt → Hiệu lực; Git + nhật ký = bằng chứng kiểm soát phương pháp (ISO/IEC 17025).

---

## 15. YÊU CẦU PHI CHỨC NĂNG & THIẾT BỊ NGOẠI VI

### 15.1. Phi chức năng
| Hạng mục | Yêu cầu |
|---|---|
| Người dùng | 20 (chịu 100) |
| Tốc độ | Màn hình < 1 s; tính lại < 100 ms; phiên thử 20 mẫu mượt; PDF < 5 s |
| Khả dụng | ≥ 99,5 % giờ làm việc |
| Bảo mật | HTTPS; 2 lớp cho GĐ, TP, Quản trị; khóa khi sai nhiều lần; quyền ở máy chủ; nhật ký đăng nhập |
| Không mất dữ liệu | Tự lưu + nháp cục bộ khi mất mạng |
| Sao lưu | CSDL liên tục + bản ngày; tệp hằng ngày; **bản sao ngoài VPS**; 30 ngày + bản tháng 12 tháng; diễn tập khôi phục mỗi quý; **dựng lại < 4 giờ** |
| Tài liệu vận hành | Đủ để người khác tiếp quản |
| Lưu trữ | Theo quy định nội bộ (gợi ý ≥ 5 năm); ~5 GB/năm |
| Môi trường | Phát triển → Thử nghiệm (tập dượt) → Chính thức |
| Trình duyệt | Chrome, Edge, Safari, Firefox; Android/iOS; máy tính bảng cho TNV |
| Dữ liệu cá nhân | Tối thiểu hóa; chính sách; nhật ký (Luật 91/2025, NĐ 356/2025) |

### 15.2. Máy in tem nhãn – phương án
**Lưu ý thực tế phòng thí nghiệm**: viên gạch/mẫu đá sẽ **sấy 105–110 °C và ngâm nước 24 h** → tem giấy dán trực tiếp lên viên sẽ bong/mờ. Thiết kế:
- **Tem QR dán lên túi/khay/thùng đựng mẫu** và lên phiếu đi kèm mẫu.
- **Số viên viết trực tiếp lên viên** bằng bút sơn/bút chịu nhiệt (ví dụ "18901-3/V5"); hệ thống in sẵn **mã ngắn** để TNV chép.
- Tem chuẩn: **50 × 30 mm**, gồm QR + mã mẫu + tên loại ngắn + số viên + ngày nhận (không in tên khách nếu không cần).

| Phương án | Máy (tham khảo) | Giá tham khảo* | Ưu | Nhược | Hợp với |
|---|---|---|---|---|---|
| **A – Rẻ, nhanh** | Xprinter XP-365B (in nhiệt trực tiếp, USB/LAN) | ~1,35–1,6 triệu đ | Rẻ, phổ biến, dễ thay | Chỉ in decal giấy nhiệt: **phai khi gặp nhiệt/nước** | Tem túi/khay ở khu khô, phiếu đi kèm |
| **B – Bền, khuyến nghị** | Zebra ZD421 bản **in truyền nhiệt** (dùng ribbon), 300 dpi | ~7,3 triệu đ | In **decal nhựa PP/PET + ribbon resin**: chịu nước, chịu nhiệt, không phai; bền, hỗ trợ lâu dài | Đắt hơn; cần chọn đúng ribbon/tem | Tem dán túi/khay đi qua bể ngâm, tủ sấy; mẫu lưu dài ngày |
| **C – Không dây, linh hoạt** | Dòng máy in nhãn có Wi-Fi/Bluetooth (ví dụ Brother QL-820NWB) | Cần báo giá | In từ điện thoại/máy tính bảng ngay tại phòng thí nghiệm | Khổ nhãn hẹp, vật tư theo hãng | In tem bổ sung tại chỗ |
\*Giá tham khảo từ nhà bán lẻ trong nước, cần hỏi báo giá khi mua; **phải chọn đúng bản "thermal transfer"** nếu dùng decal nhựa.

**Khuyến nghị**: **1 máy phương án B** ở bàn tiếp nhận + **bút sơn chịu nhiệt** cho viên; thêm phương án A nếu muốn máy rẻ dự phòng. Phần mềm in theo khổ tem cấu hình được, không phụ thuộc hãng (máy dạng máy in thường của hệ điều hành).

---

## 16. KPI
Đo 2 tuần trên Excel làm mốc, sau đó phần mềm tự đo:
| KPI | Mục tiêu 3 tháng (đề xuất) |
|---|---|
| Thời gian trả kết quả TB | Giảm 20 % |
| % mẫu trễ hạn | < 5 % |
| Số phiếu phát hành lại | Giảm 50 % |
| Thời gian nhập 1 mẫu gạch (3 chỉ tiêu) | ≤ Excel |
| Mẫu/TNV/ngày | Tăng |
| % mẫu nhận thiếu số lượng | Theo dõi |
| Công nợ > 30 ngày | Theo dõi |

---

## 17. KẾ HOẠCH KIỂM THỬ
1. **Công thức**: ca kiểm tra từ Excel (kết quả đúng chuẩn với L1, L5, L16, L17), so theo độ chính xác báo cáo.
2. **Loại mẫu lệch**: ca 0 viên lệch / 1 viên lệch (loại) / 2 viên lệch (thử lại) cho gạch; ca ±20 % còn ≥ 5 / < 5 cho keo.
3. **Mức yêu cầu**: ca đạt / không đạt / đúng ngưỡng.
4. **Số mẫu & phân viên**: đủ / thiếu dự phòng / thiếu để thử; dùng lại nửa viên.
5. **Quy trình**: hết vòng đời gồm sấy/ngâm, thử lại, bản thay thế; từng vai trò.
6. **Phân quyền**: người nhập không tự duyệt; giới hạn % sửa giá.
7. **Lịch công đoạn**: hạn trả & ngày thử đúng, có ngày nghỉ.
8. **Mẫu in & tem**: so PDF với phiếu thật; in tem trên máy đã chọn.
9. **Khả dụng**: 3 người thật làm thử demo; đo thời gian so Excel.
10. **Chạy song song** 2–4 tuần với 2 nhóm 1a.

---

## 18. KẾ HOẠCH TRIỂN KHAI & NGHIỆM THU

### 18.1. Các bước (Claude Code; mỗi bước lưu mốc Git + bản chạy thử)
| Bước | Nội dung | GĐ | ASIA xem gì |
|---|---|---|---|
| B0 | **Demo giao diện bấm thử** (dữ liệu giả): S02, S04, S07, S09, S10, S18 + mẫu tem | — | Góp ý, chốt mẫu phiếu & tem |
| B1 | Nền móng: dự án, CSDL, đăng nhập, phân quyền, nhật ký, môi trường thử nghiệm trên VPS | 0 | Đăng nhập, vai trò |
| B2 | Danh mục + nhập chỉ tiêu & giá từ bảng đơn giá + cài đặt khách | 0 | Danh mục |
| B3 | Bộ máy công thức (gồm loại mẫu lệch, làm tròn) + kho cấu hình + màn hình Cấu hình | 0 | Sửa 1 bảng, chạy thử |
| B4 | Cấu hình **Gạch đất sét + Cốt liệu lớn** (số mẫu, công đoạn, biểu mẫu, mức YC, mẫu in), ca kiểm tra; **QLKT xác minh bản gốc V01–V05, V09–V13** (mục 22); sổ xác minh, cờ nghi ngờ, theo dõi văn bản | 1a | Bảng đối chiếu + sổ xác minh |
| B5 | Tiếp nhận hàng loạt + giá áp dụng, kiểm đủ số lượng, phân viên, tem, công đoạn & "Hôm nay", phiên thử (giấy/trực tiếp), môi trường | 1a | Nhận mẫu → nhập xong |
| B6 | Soát xét theo ngoại lệ, duyệt (cả điện thoại), PDF, QR, trả KQ, mẫu lưu, bản thay thế, thử lại | 1a | Phiếu đúng mẫu |
| B7 | Tiền tối thiểu, tra cứu, KPI cơ bản, thông báo, báo không phù hợp | 1a | Công nợ, KPI |
| B8 | Kiểm thử, bảo mật, sao lưu – khôi phục, đào tạo, chạy song song → **chạy chính thức GĐ 1a** | 1a | **Dùng thật** |
| B9 | Lần lượt Cốt liệu mịn → Gạch BT → Vữa keo → Ống nhựa | 1b | Từng nhóm |
| B10 | Xem xét năng lực khi nhận, thầu phụ đầy đủ, môi trường theo thiết bị, dữ liệu máy, giao nhận mẫu, tổng quan đầy đủ | 1b | Hoàn thiện |

### 18.2. Tiêu chí nghiệm thu
**GĐ 1a**
- [ ] 100 % ca kiểm tra Gạch đất sét + Cốt liệu lớn đạt (kể cả quy tắc loại mẫu lệch 35 %, hút nước chia khối lượng khô).
- [ ] Phiên thử 20 mẫu gạch; thời gian nhập ≤ Excel; nhập được từ phiếu giấy và trực tiếp.
- [ ] Hạn trả & "Hôm nay" đúng với sấy/ngâm; thử lại tự tạo khi 2 viên lệch.
- [ ] Tính số mẫu cần nhận, báo thiếu; phân viên tự động; tem in đúng.
- [ ] Tên mẫu in nguyên văn; cảnh báo mâu thuẫn thuộc tính.
- [ ] PDF đúng mẫu ASIA, **không in kết luận** cho tổ chức chứng nhận; QR tối giản.
- [ ] Sửa giá áp dụng trên phiếu có nhật ký & giới hạn; công nợ xuất Excel.
- [ ] Sửa sau duyệt chỉ qua bản thay thế; người nhập không tự duyệt.
- [ ] QLKT tự sửa 1 bảng mức yêu cầu & 1 bảng số mẫu, chạy thử, gửi duyệt – không cần lập trình viên.
- [ ] Khôi phục toàn hệ thống < 4 giờ.
- [ ] Chạy song song 2–4 tuần không có sai lệch chưa giải thích.

**GĐ 1b**
- [ ] Đủ 7 nhóm; thêm 1 chỉ tiêu bằng quy trình "AI soạn – người duyệt" thành công.

---

## 19. CÁC ĐIỂM CÒN CẦN ASIA XÁC NHẬN
*(Đã chốt: không mã hóa; không in kết luận; giấy + trực tiếp; số mẫu/làm tròn theo tiêu chuẩn do thiết kế đề xuất; thuê ngoài ASIA tự quyết; giá theo chỉ tiêu sửa được trên phiếu; hút nước chia khối lượng khô.)*
1. **L13** – mẫu gạch "67" (mác 10, kết quả 8,15 MPa) – kiểm tra lại phiếu đã phát hành.
2. **L14** – hệ số hình dạng gạch BT: đồng ý nội suy cả 2 chiều theo TCVN 6477 Phụ lục A?
3. Rà nhanh **bảng số mẫu** (mục 4.3) và **thời hạn lưu mẫu** mặc định 30 ngày.
4. **Giới hạn % được sửa giá** theo vai trò (ví dụ tiếp nhận ±10 %, GĐ không giới hạn).
5. Khuôn đánh số đang dùng.
6. Phiếu thật đã ký mỗi nhóm + logo + điều khoản; phiếu còn in mã LAS-XD không, đã tự công bố năng lực theo NĐ 14/2026 chưa.
7. Danh sách thiết bị, phòng, tủ sấy, bể ngâm (mã, hạn hiệu chuẩn).
8. Danh sách 20 người dùng & vai trò; ai là QL kỹ thuật.
9. Chọn phương án máy in nhãn (khuyến nghị B).
10. Đồng ý đo KPI 2 tuần trên Excel làm mốc.

---

## 20. NGUỒN TRA CỨU (26/11/2026)
- [TCVN 6355-4:2009 – Độ hút nước (caselaw.vn)](https://caselaw.vn/van-ban-phap-luat/253569-tieu-chuan-quoc-gia-tcvn-6355-4-2009-ve-gach-xay-phuong-phap-thu-phan-4-xac-dinh-do-hut-nuoc-nam-2009) – mục 2, 4, 5, 6
- [TCVN 6355-2:2009 – Cường độ nén (thuvienphapluat.vn)](https://thuvienphapluat.vn/TCVN/Xay-dung/TCVN-6355-2-2009-Gach-xay-Phuong-phap-thu-Xac-dinh-cuong-do-nen-905147.aspx) · [vanbanphapluat.co](https://vanbanphapluat.co/tcvn-6355-2-2009-gach-xay-phuong-phap-thu-xac-dinh-cuong-do-nen)
- [TCVN 6477:2016 – Gạch bê tông (caselaw.vn)](https://caselaw.vn/van-ban-phap-luat/345230-tieu-chuan-quoc-gia-tcvn-6477-2016-ve-gach-be-tong-nam-2016)
- [TCVN 7572-1:2006 – Lấy mẫu cốt liệu (caselaw.vn)](https://caselaw.vn/van-ban-phap-luat/255496-tieu-chuan-viet-nam-tcvn-7572-1-2006-ve-cot-lieu-cho-be-tong-va-vua-phuong-phap-thu-phan-1-lay-mau-nam-2006) – Bảng 2, Bảng 3
- [TCVN 7899-2:2008 – Phương pháp thử vữa, keo dán gạch (caselaw.vn)](https://caselaw.vn/van-ban-phap-luat/254217-tieu-chuan-quoc-gia-tcvn-7899-2-2008-iso-13007-2-2005-ve-gach-gom-op-lat-vua-keo-chit-mach-va-dan-gach-phan-2-phuong-phap-thu-vua-keo-dan-gach-nam-2008)
- Máy in nhãn: [Xprinter XP-365B – Hacom](https://hacom.vn/may-in-tem-nhan-ma-vach-xprinter-xp-365b) · [An Phát](https://www.anphatpc.com.vn/may-in-tem-nhan-ma-vach-xprinter-xp-365b-usb-lan.html) · [Máy in mã vạch – Phong Vũ](https://phongvu.vn/c/may-in-ma-vach-tem-nhan) · [Meta.vn](https://meta.vn/may-in-ma-vach-c698?brands=953)
- [Cổng tiêu chuẩn VSQI – tra cứu](https://tieuchuan.vsqi.gov.vn/tim-kiem) · [Danh mục tiêu chuẩn tháng 9, 10/2026](https://tieuchuan.vsqi.gov.vn/danh-muc-tieu-chuan-thang-9-102026-t800.html)
- [Dự thảo QCVN 16 mới – Báo Xây dựng](https://baoxaydung.vn/bo-xay-dung-hoan-thien-quy-chuan-moi-ve-san-pham-hang-hoa-vat-lieu-xay-dung-trong-thang-9-192260906192321073.htm) · [QCVN 16:2023 & TT 41/2026 – ISSQ](https://issq.org.vn/tin-tuc/qcvn-16-2023-bxd-va-nhung-thay-doi-theo-thong-tu-41-2026-tt-bxd/)
- [Bộ tiêu chuẩn viên xây theo định hướng mới – Tạp chí VL&XD](https://ojs.jomc.vn/index.php/vn/article/view/1099)
*Lưu ý: các trang trên là cơ sở dữ liệu văn bản/nhà bán lẻ; khi cấu hình chính thức, QLKT đối chiếu bản tiêu chuẩn gốc ASIA đang lưu (mục 22).*

---

## 21. HIỆU LỰC VĂN BẢN (tra cổng tiêu chuẩn VSQI và Bộ Xây dựng ngày 26/11/2026)
| Văn bản | Phiên bản mới nhất tìm thấy | Ghi chú |
|---|---|---|
| TCVN 6355-1…8 (gạch xây – phương pháp thử) | **2009** (bản 1998 đã được thay) | Vẫn là bản mới nhất cho nén, uốn, hút nước |
| **TCVN 91045-x:2026 – Phương pháp thử viên xây** (theo EN 772) | **Mới 2026**: Phần 7 (hút nước viên đất sét chống ẩm – đun sôi), Phần 16 (kích thước), Phần 20 (độ phẳng mặt) | ⚠️ **Đang ban hành dần**. Khi có phần nén/hút nước có thể thay TCVN 6355 → phần mềm nhắc, tạo biểu mẫu mới (mục 22) |
| TCVN 1450 (gạch rỗng đất sét nung) | 2009 | |
| TCVN 1451 (gạch đặc đất sét nung) | 1998 | |
| TCVN 6477 (gạch bê tông) | 2016 | Bản 1999, 2011 đã thay; số hiệu "6477:2022" trên mạng **không có** trong CSDL quốc gia |
| TCVN 7570 (cốt liệu – yêu cầu) | 2006 | |
| TCVN 7572-1…20 (cốt liệu – phương pháp thử) | 2006; **có thêm 7572-21, 7572-22:2018** | ASIA xem có cần thêm chỉ tiêu phần 21, 22 |
| TCVN 14135-x:2026 (cốt liệu xây dựng **đường bộ** – phương pháp thử) | 2026 (mới) | Chỉ áp dụng nếu ASIA thử cốt liệu đường bộ |
| TCVN 9205 (cát nghiền) | 2012 | |
| TCVN 7899-1…4 (vữa, keo dán gạch) | 2008 | |
| TCVN 8699 (ống nhựa luồn cáp) | 2011 | |
| QCVN 16:2023/BXD | Sửa đổi bởi **TT 41/2026** (hiệu lực 01/07/2026); VBHN 138/2026 | ⚠️ **Dự thảo QCVN 16:2026/BXD** dự kiến hiệu lực **01/01/2027** – chưa thấy văn bản ký ban hành |
| NĐ 62/2016 (TN chuyên ngành XD) | Hợp nhất 54/VBHN-BXD (2026) | Bỏ LAS-XD, tự công bố năng lực |
| ISO/IEC 17025 | 2017 | Chưa thấy bản mới |

*Hạn chế: trang chi tiết từng tiêu chuẩn trên VSQI báo lỗi máy chủ; mới xác nhận được qua danh sách tìm kiếm (bản mới nhất có trong CSDL). Vì vậy mọi cấu hình phải qua sổ xác minh ở mục 22.*

---

## 22. SỔ XÁC MINH CẤU HÌNH & CƠ CHẾ DUYỆT ĐIỂM NGHI NGỜ
**Nguyên tắc: không công thức, ngưỡng, bảng tra, số mẫu, làm tròn nào được dùng để phát hành phiếu nếu không rõ nguồn và mức xác minh.**

### 22.1. Nhãn xác minh cho mỗi thành phần cấu hình
| Mức | Ý nghĩa | Được dùng thế nào |
|---|---|---|
| 🟢 **Đã xác minh bản gốc** | QLKT đối chiếu bản tiêu chuẩn/quy chuẩn gốc; ghi điều/mục, đính kèm trang | Dùng bình thường |
| 🟡 **Xác minh qua nguồn thứ cấp** | Có nguồn tin cậy nhưng chưa đối chiếu bản gốc | Chỉ qua **phát hành có điều kiện** |
| 🔴 **Chưa xác minh / nghi ngờ** | Từ Excel cũ hoặc suy luận | **Không được phát hành**; chỉ dùng ở môi trường thử nghiệm |
| ⚫ **Quyết định nội bộ ASIA** | Không do tiêu chuẩn quy định (số mẫu lưu, hạn lưu, giới hạn sửa giá…) | Dùng khi GĐ đã duyệt |
Mỗi nhãn ghi: nguồn (văn bản, điều/mục, liên kết/tệp), người xác minh, ngày, ghi chú.

### 22.2. Phát hành có điều kiện
- Biểu mẫu có thành phần 🟡 chỉ phát hành khi **GĐ duyệt** kèm **hạn hoàn tất xác minh** (mặc định 30 ngày).
- Mọi kết quả dùng cấu hình đó tự gắn cờ **"Cấu hình chưa xác minh đầy đủ"**: khi soát xét, TP phải **tick xác nhận đã kiểm tra tay**; lưu nhật ký.
- Quá hạn chưa xác minh → **khóa** biểu mẫu với mẫu mới, báo GĐ.
- Màn hình **"Tồn đọng xác minh"**: còn bao nhiêu thành phần 🟡/🔴, hạn, người phụ trách.

### 22.3. Sổ xác minh ban đầu (trạng thái 26/11/2026)
| Mã | Thành phần | Nguồn hiện có | Mức | Việc cần làm |
|---|---|---|---|---|
| V01 | Độ hút nước gạch: X = (m₁ − m₀)/m₀ × 100, TB 5 mẫu, 0,1 %; sấy, ngâm 24 h | TCVN 6355-4:2009 mục 2, 4, 5, 6 (đọc toàn văn trên CSDL pháp luật) | 🟡 → 🟢 khi QLKT ký | Đối chiếu bản gốc, ký |
| V02 | Nén gạch: S = TB hai mặt ép; loại 1 mẫu lệch > 35 %; 2 mẫu → thử lại; 0,1 MPa | TCVN 6355-2:2009 (trích dẫn CSDL) | 🟡 | Đối chiếu bản gốc |
| V03 | Thời gian chờ lớp làm phẳng trước khi nén | Chưa có | 🔴 | Tra TCVN 6355-2 |
| V04 | Uốn gạch: công thức 3PL/(2bh²), khoảng gối, làm tròn | Excel + thông lệ | 🔴 | Tra TCVN 6355-3 |
| V05 | Mức yêu cầu gạch đất sét theo mác (nén, uốn); hút nước ≤ 16 % | Excel; QCVN 16:2023 Phụ lục F (nguồn thứ cấp) | 🟡 | Đối chiếu VBHN 138/2026, TCVN 1450:2009, 1451:1998 |
| V06 | Gạch BT: 3 viên nén, 0,1 MPa; mức theo mác 3,5/3,1 … 20/18 | TCVN 6477:2016 (nguồn thứ cấp khớp Excel) | 🟡 | Đối chiếu bản gốc |
| V07 | Hệ số hình dạng K – cách nội suy | Excel (mâu thuẫn L14) | 🔴 | TCVN 6477 Phụ lục A |
| V08 | Gạch BT – độ thấm, độ rỗng, làm tròn | Excel | 🔴 | TCVN 6477 |
| V09 | Cốt liệu – khối lượng mẫu Bảng 2, Bảng 3 | TCVN 7572-1:2006 (toàn văn CSDL) | 🟡 → 🟢 khi QLKT ký | Ký; chốt cách áp hệ số "4 lần" |
| V10 | Cốt liệu – thành phần hạt, Mk, bùn bụi sét, thoi dẹt, LA, nén dập | Excel + thông lệ | 🟡 | TCVN 7572-2, -8, -11, -12, -13 |
| V11 | Cl⁻ = 0,0355 × (V₁N₁ − V₂N₂)/m × 100 | Excel | 🔴 | TCVN 7572-15 |
| V12 | Kiềm-silic: Sc, Rc, đường ranh giới vùng | Excel | 🔴 | TCVN 7572-14 |
| V13 | Mác đá theo nén dập (Bảng 6), bao cấp phối, mức sỏi | Excel | 🔴 | TCVN 7570:2006 |
| V14 | Cát: bao cấp phối, lọt 140 µm, mức bùn/sét | Excel (mẫu phiếu cũ QCVN 16:2019) | 🔴 | TCVN 9205:2012, 7570, QCVN 16 |
| V15 | Keo: quy tắc ±20 %, định nghĩa thời gian mở | TCVN 7899-2 (nguồn thứ cấp) | 🟡 | Đối chiếu bản gốc |
| V16 | Keo: mức C1/C2, điều kiện dưỡng hộ, môi trường thử | Excel | 🔴 | TCVN 7899-1, -2 |
| V17 | Ống HDPE: toàn bộ mức yêu cầu & phương pháp | Excel | 🔴 | TCVN 8699:2011 + tiêu chuẩn viện dẫn |
| V18 | Làm tròn các chỉ tiêu ghi "đối chiếu" ở mục 5.3 | Thông lệ | 🟡/🔴 | Theo từng tiêu chuẩn |
| V19 | Số mẫu dự phòng, số mẫu lưu (mục 4.3) | Thiết kế đề xuất | ⚫ | GĐ duyệt |
| V20 | Hạn lưu mẫu 30 ngày | Thiết kế đề xuất | ⚫ | GĐ duyệt |
| V21 | Giới hạn % sửa giá theo vai trò | Chưa có | ⚫ | GĐ quyết |
| V22 | Thoi dẹt nhiều cỡ hạt: TB có trọng số theo % sót riêng – **Excel đang cộng thẳng** (đá 10-40: 13,04 % theo Excel, 6,5 % theo trọng số) — L18 | TCVN 7572-13 (đọc hiểu) | 🔴 | QLKT đối chiếu, chốt (bổ sung B4) |
| V23 | Bộ sàng theo cỡ hạt, bao cấp phối & Bảng 6 mác đá dạng bảng tra | Excel + TCVN 7570 (soạn lại) | 🔴 | QLKT đối chiếu từng số (bổ sung B4) |

**Hệ quả cho kế hoạch:** GĐ 1a cần V01–V05, V09–V13 đạt 🟢 (hoặc 🟡 có điều kiện) trước khi chạy chính thức → **bước B4 thêm việc "QLKT xác minh bản gốc"**; Claude hỗ trợ trích đúng điều/mục khi ASIA cung cấp bản tiêu chuẩn đang lưu.

---

## 23. KIỂM TRA NGHI NGỜ KHI VẬN HÀNH & TRUY VẾT ẢNH HƯỞNG

### 23.1. Cờ nghi ngờ tự động (mức: Thông tin / Cảnh báo / Chặn)
| # | Kiểm tra | Mức | Ai gỡ |
|---|---|---|---|
| K01 | Giá trị ngoài **dải hợp lý** (gõ nhầm đơn vị, thừa số 0) | Chặn | TNV sửa hoặc TP chấp nhận có lý do |
| K02 | Viên lệch nhiều so với các viên khác (trước khi áp quy tắc tiêu chuẩn) | Cảnh báo | TP |
| K03 | Kết quả lệch xa **lịch sử cùng nhà sản xuất/mỏ** (ví dụ > 3 độ lệch chuẩn) | Cảnh báo | TP |
| K04 | Tên mẫu nguyên văn mâu thuẫn thuộc tính (mác, kích thước) | Chặn tại tiếp nhận | Tiếp nhận xác nhận với khách |
| K05 | Mẫu nhận thiếu số lượng | Cảnh báo / Chặn nếu không đủ để thử | Tiếp nhận |
| K06 | Thiết bị quá hạn hiệu chuẩn / chưa kiểm tra giữa kỳ | Chặn | QL thiết bị |
| K07 | Môi trường ngoài khoảng / chưa ghi | Chặn kết thúc mẻ | TNV/TP |
| K08 | Ngày thử không khớp công đoạn (ngâm chưa đủ 24 h…) | Chặn | TP chấp nhận có lý do = **sai lệch phương pháp** in lên phiếu |
| K09 | Kết quả dùng cấu hình 🟡 (mục 22.2) | Cảnh báo bắt buộc tick | TP |
| K10 | Số liệu sửa sau khi nộp soát xét | Thông tin + lý do bắt buộc | — |
| K11 | Giá áp dụng lệch giá danh mục quá giới hạn | Chặn | Người có quyền |
| K12 | Kết quả "quá đẹp" (nhiều viên trùng giá trị, chuỗi số lặp) | Cảnh báo | TP |
| K13 | Chọn "nhập từ giấy" nhưng chưa đính ảnh phiếu | Cảnh báo | TNV |
Mọi cờ và cách gỡ lưu nhật ký; **không duyệt được phiếu còn cờ "Chặn"**.

### 23.2. Truy vết phiếu bị ảnh hưởng
1. QLKT đánh dấu thành phần cấu hình/thiết bị **"Có vấn đề từ ngày …"**.
2. Hệ thống liệt kê **mọi phiếu đã phát hành** dùng thành phần/thiết bị đó trong khoảng thời gian liên quan.
3. Mỗi phiếu: tính lại bằng cấu hình đúng → so chênh lệch → **kết luận có thay đổi không**.
4. GĐ quyết: không ảnh hưởng / phát hành bản thay thế / báo khách → ghi **sự không phù hợp** (ISO/IEC 17025 mục 7.10).

### 23.3. Theo dõi văn bản
- Danh mục **văn bản theo dõi** (mục 21), trạng thái, ngày kiểm tra gần nhất.
- **Nhắc QLKT kiểm tra hằng tháng** (VSQI, Bộ Xây dựng); sự kiện cài sẵn:
  - **01/12/2026** – chuẩn bị bộ mức yêu cầu cho QCVN 16:2026/BXD (nếu được ban hành, dự kiến hiệu lực 01/01/2027).
  - **TCVN 91045** – khi có phần nén/hút nước → xem xét thay TCVN 6355.
- Văn bản đổi → tạo **phiên bản cấu hình mới** nhãn 🔴 → đi lại quy trình mục 22; không bao giờ "âm thầm" đổi.

### 23.4. Bổ sung màn hình & dữ liệu
- Màn hình: **S26 Sổ xác minh & tồn đọng** · **S27 Văn bản theo dõi** · **S28 Truy vết ảnh hưởng** · **S29 Danh sách cờ nghi ngờ**.
- Bảng: `XacMinh` (thành phần, mức, nguồn, người, ngày, hạn) · `CoNghiNgo` (đối tượng, loại, mức, trạng thái, người gỡ, lý do) · `VanBanTheoDoi` · `DanhGiaAnhHuong`.
