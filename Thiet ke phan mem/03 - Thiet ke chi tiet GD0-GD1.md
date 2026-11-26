# PHẦN MỀM QUẢN LÝ PHÒNG THÍ NGHIỆM – CÔNG TY ASIA
## Tài liệu 03: THIẾT KẾ CHI TIẾT GIAI ĐOẠN 0 & GIAI ĐOẠN 1

*Phiên bản 1.0 · Ngày 26/11/2026 · Trạng thái: chờ duyệt, CHƯA CODE*
*Kèm theo: [03b – Phụ lục đặc tả phép thử 7 nhóm vật liệu](03b%20-%20Phu%20luc%20dac%20ta%20phep%20thu.md)*

---

## MỤC LỤC
1. Mục tiêu & phạm vi
2. Bức tranh tổng thể: 3 lớp dữ liệu và "bộ máy công thức"
3. Kết quả mổ xẻ công thức trong 7 file Excel (và các lỗi phát hiện)
4. Thiết kế BỘ MÁY CẤU HÌNH PHÉP THỬ (trái tim hệ thống)
5. Thiết kế MỨC YÊU CẦU & KẾT LUẬN (thay đổi quy chuẩn không cần sửa phần mềm)
6. Mô hình dữ liệu
7. Quy trình nghiệp vụ & trạng thái
8. Đánh số tự động
9. Phân quyền động
10. Mẫu in Biên bản & Phiếu kết quả
11. Toàn vẹn dữ liệu, nhật ký, khóa phiếu
12. Thiết kế trải nghiệm (UX) & danh sách màn hình
13. Quản lý thay đổi: thêm/bớt/cập nhật quy định mới
14. Yêu cầu phi chức năng (tốc độ, bảo mật, sao lưu)
15. Kế hoạch kiểm thử
16. Kế hoạch triển khai GĐ 0 – GĐ 1 & tiêu chí nghiệm thu
17. Các điểm cần ASIA xác nhận

---

## 1. MỤC TIÊU & PHẠM VI

### 1.1. Mục tiêu
Thay thế hoàn toàn 7 file Excel bằng một hệ thống web, trong đó:
- **Nhập một lần, dùng mọi nơi**: thông tin khách hàng, mẫu, mác, kích thước… nhập lúc tiếp nhận, tự chảy vào công thức, biên bản, phiếu kết quả.
- **Mọi công thức, hằng số, bảng tra, mức yêu cầu đều là CẤU HÌNH** – sửa được trên giao diện, có phiên bản, không cần lập trình viên.
- **Tự tính – tự so sánh – tự kết luận**, đúng chiều "số đo gốc → kết quả".
- **In đúng mẫu phiếu hiện tại** của ASIA.
- Dễ dùng: thử nghiệm viên nhập liệu nhanh như Excel (phím Tab/Enter, dán từ Excel), trên máy tính và điện thoại.

### 1.2. Phạm vi
| Giai đoạn | Nội dung |
|---|---|
| **GĐ 0 – Nền móng** | Đăng nhập & bảo mật; phân quyền động; danh mục dùng chung (khách hàng, nhân sự, thiết bị, phòng/khu vực, đơn vị đo, tiêu chuẩn); **bộ máy cấu hình phép thử** (Studio); bảng tra; bộ mức yêu cầu; đánh số tự động; nhật ký; sao lưu; triển khai VPS |
| **GĐ 1 – Lõi phòng thí nghiệm** | Tiếp nhận yêu cầu & mẫu; phân công; nhập số liệu & tự tính; điều kiện môi trường; soát xét; duyệt; phát hành PDF (Biên bản + Phiếu KQ + Phụ lục); trả kết quả; mẫu lưu; tra cứu; bảng điều khiển; cấu hình đầy đủ **7 nhóm vật liệu** hiện có |

**Ngoài phạm vi GĐ 0–1** (đã có trong lộ trình sau): đọc email bằng AI, cổng khách hàng, báo giá/hợp đồng/công nợ, hóa đơn điện tử, ký số, công bố năng lực, báo cáo Sở XD. *Thiết kế GĐ 0–1 chừa sẵn chỗ cho các phần này để không phải làm lại.*

---

## 2. BỨC TRANH TỔNG THỂ

### 2.1. Ba lớp dữ liệu chảy vào mỗi phép thử
Đây là câu trả lời cho câu hỏi "chỗ nào đưa dữ liệu vào trước": trong Excel của ASIA, dữ liệu đến từ 3 nguồn khác nhau nhưng đang trộn lẫn trong 1 sheet. Phần mềm tách bạch rõ:

```
 LỚP 1 – DỮ LIỆU TIẾP NHẬN (nhập 1 lần, bởi bộ phận tiếp nhận)
   Khách hàng, số phiếu YC, biên bản giao mẫu, số tem, tên mẫu, nguồn gốc,
   nơi lấy mẫu, ngày nhận… + THUỘC TÍNH SẢN PHẨM: mác, kích thước danh nghĩa,
   loại (cát thô/mịn, gạch có trát/không trát), cỡ hạt (5-10, 5-20…), cấp BT dự kiến…
                    │
 LỚP 2 – DỮ LIỆU CẤU HÌNH (quản trị kỹ thuật thiết lập sẵn, có phiên bản)
   Hằng số (đường kính xi lanh 75mm, tải 50kN, π…), bảng tra (hệ số hình dạng,
   mác đá theo độ nén dập, cấp phối hạt…), mức yêu cầu theo quy chuẩn/tiêu chuẩn
                    │
 LỚP 3 – SỐ ĐO GỐC (thử nghiệm viên nhập khi làm thí nghiệm)
   Kích thước từng viên, lực phá hủy, khối lượng cân, lượng sót trên sàng,
   thể tích chuẩn độ…, kèm: thiết bị đã dùng, nhiệt độ/độ ẩm, ngày giờ thử
                    ▼
        BỘ MÁY CÔNG THỨC → KẾT QUẢ → SO MỨC YÊU CẦU → KẾT LUẬN
                    ▼
          Biên bản thử nghiệm + Phiếu kết quả + Phụ lục (PDF)
```

Ví dụ thật từ file gạch bê tông của ASIA: **Mác 5 MPa** (lớp 1) + **bảng tra mức yêu cầu TCVN 6477:2016** (lớp 2) → hệ thống tự biết "TB ≥ 5, nhỏ nhất ≥ 4,5"; **kích thước 135×95** (lớp 1) + **bảng hệ số hình dạng** (lớp 2) → tự nội suy K = 0,78; **lực phá hủy 184 kN** (lớp 3) → cường độ = 184 / 26.666 × 0,78 × 1000 = 5,38 MPa.

### 2.2. Các khối chức năng
```
┌──────────────── GIAO DIỆN WEB (máy tính + điện thoại) ────────────────┐
│ Tiếp nhận │ Bảng việc │ Nhập số liệu │ Soát xét/Duyệt │ Tra cứu │ Studio │
└───────────────────────────────┬────────────────────────────────────────┘
                                │
┌───────────────────────── MÁY CHỦ ỨNG DỤNG ────────────────────────────┐
│ Quy trình & trạng thái │ BỘ MÁY CÔNG THỨC │ Bộ so mức yêu cầu │ Đánh số │
│ Phân quyền │ Nhật ký │ Sinh PDF │ Thông báo │ Hàng đợi việc nền          │
└───────────────────────────────┬────────────────────────────────────────┘
                                │
     Cơ sở dữ liệu PostgreSQL  +  Kho tệp (PDF, ảnh mẫu)  +  Sao lưu
```

---

## 3. KẾT QUẢ MỔ XẺ CÔNG THỨC TRONG 7 FILE EXCEL

### 3.1. Các KIỂU tính toán đang dùng (bộ máy công thức phải hỗ trợ đủ)
| # | Kiểu tính | Ví dụ thật trong file ASIA |
|---|---|---|
| K1 | Công thức số học trên từng viên/mẫu | Cường độ nén gạch = Lực / (Dài×Rộng) × 1000 |
| K2 | Tổng hợp nhiều viên: trung bình, nhỏ nhất, lớn nhất, tổng | TB 5 viên, MIN 3 viên |
| K3 | Chuỗi tích lũy | Lượng sót tích lũy trên sàng = cộng dồn % sót riêng |
| K4 | Chỉ số tổng hợp | Mô đun độ lớn cát = Σ(sót tích lũy sàng 2,5→0,14)/100 |
| K5 | Tra bảng 1 chiều theo thuộc tính | Mác gạch 10 → TB ≥ 10, min ≥ 7,5; uốn TB ≥ 2,2, min ≥ 1,1 |
| K6 | **Tra bảng 2 chiều có nội suy** | Hệ số hình dạng K theo chiều cao × chiều rộng (TCVN 6477 Phụ lục A) |
| K7 | Tra bảng theo khoảng | Mác đá dăm theo độ nén dập (TCVN 7570 Bảng 6) |
| K8 | Chọn theo lựa chọn | Diện tích mặt thấm theo loại (0,0045 m² / 0,018 m²); cấp phối theo cỡ hạt 5-10/5-20/10-40/20-70 |
| K9 | Hóa học – chuẩn độ | Cl⁻ = 0,0355 × (V_AgNO₃×N₁ − V_NH₄SCN×N₂) / m × 100 |
| K10 | Tính từ hằng số thiết bị | Diện tích đầu kéo = π×D²/4 (D=50mm) |
| K11 | Kết quả dạng chữ/chọn | "Không có", "Không đổi màu", "Trong vùng cốt liệu vô hại" |
| K12 | So sánh nhiều điều kiện | Bùn bụi sét: >B30 ≤1,0; B15–B30 ≤2,0; <B15 ≤3,0 |
| K13 | So với dải (bao cấp phối) | Sót tích lũy sàng 5 mm phải trong 90–100 % |
| K14 | Tính ngày | Ngày trả = ngày nhận + N ngày |
| K15 | Chọn mẫu hợp lệ / loại bỏ ngoại lai | (Theo tiêu chuẩn vữa keo dán gạch – cần xác nhận, xem 3.3) |

### 3.2. Danh mục phép thử hiện có (chi tiết từng công thức ở Phụ lục 03b)
| Nhóm | Sản phẩm / biến thể | Chỉ tiêu |
|---|---|---|
| Cốt liệu lớn | Đá dăm, sỏi, sỏi dăm; cỡ 5-10, 5-20, 10-40, 20-70, 5-40, 5-70, 10-70 | Thành phần hạt; bùn bụi sét; thoi dẹt; Los Angeles; Cl⁻; phản ứng kiềm-silic; nén dập bão hòa + mác đá |
| Cốt liệu mịn | Cát tự nhiên, cát nghiền thô/mịn | Thành phần hạt + mô đun; hạt lọt sàng 140 µm; hạt sét; bùn bụi sét; sét cục; tạp chất hữu cơ; Cl⁻; phản ứng kiềm |
| Gạch xây đất sét nung | Gạch đặc, rỗng 2/4/6 lỗ… theo mác | Cường độ nén; cường độ uốn; độ hút nước; (kích thước, khuyết tật ngoại quan) |
| Gạch bê tông | Gạch đặc, rỗng có trát/không trát, block, tự chèn (TCVN 6476) | Khuyết tật ngoại quan; độ rỗng; cường độ nén (có hệ số hình dạng); độ thấm nước; độ hút nước |
| Vữa/keo dán gạch | C1, C2 (TCVN 7899) | Bám dính chuẩn; sau ngâm nước; sau gia nhiệt; sau đóng băng–tan băng; thời gian mở |
| Ống nhựa | HDPE gân xoắn luồn cáp (TCVN 8699), PVC-U | Màu, ngoại quan; đường kính; chiều dày; bước ren; uốn cong; độ bền nén/biến dạng; Vicat; điện áp đánh thủng; hấp thụ nước; hồi phục; thử cháy; bền màu; bền hóa chất; thủy tĩnh 80 °C |
| Bảng đơn giá | ~240 chỉ tiêu / 24 nhóm | Nguồn để dựng **Danh mục chỉ tiêu** (mã, tên, đơn vị tính, đơn giá, thời gian, tiêu chuẩn) |

### 3.3. ⚠️ Lỗi & điểm bất thường phát hiện trong file hiện tại
*(Phần mềm sẽ sửa theo đúng tiêu chuẩn – cần kỹ thuật ASIA xác nhận từng điểm trước khi cấu hình.)*

| # | Vị trí | Vấn đề | Đề xuất |
|---|---|---|---|
| L1 | Gạch xây đất sét nung – độ hút nước | Chỉ tiêu là **độ hút nước** (không có chỉ tiêu "độ bão hòa"; tiêu đề cột Excel ghi "khối lượng mẫu bão hòa" là ghi nhầm – phần mềm đặt tên đúng là *khối lượng mẫu sau ngâm nước*). Công thức đang chia cho **khối lượng sau ngâm** `(m_ngâm − m_khô)/m_ngâm`, trong khi file gạch bê tông chia cho **khối lượng khô** `(m_ngâm − m_khô)/m_khô`. Hai file mâu thuẫn nhau. Ví dụ mẫu 67: đang ra 9,45 %, chia khối lượng khô ra 10,44 % | Thống nhất 1 công thức theo TCVN 6355-4 – **ASIA xác nhận** |
| L2 | Cốt liệu lớn – bùn bụi sét | Nhập thẳng kết quả % rồi tính **ngược** ra khối lượng sau rửa | Nhập 2 lần cân (trước/sau rửa) → tính % |
| L3 | Ống HDPE – điều kiện môi trường | Nhiệt độ, độ ẩm sinh bằng `RAND()` | Ghi số đo thực theo ngày/phòng |
| L4 | Vữa keo – lực kéo | Nhập "lực kéo" đơn vị MPa; diện tích đầu kéo tính ra nhưng **không dùng**; π lấy 3,14 | Nhập lực (N) → cường độ = Lực/Diện tích; π chuẩn |
| L5 | Vữa keo – quy tắc tính TB | TB cộng đủ 10 mẫu. Tiêu chuẩn thử keo dán gạch (TCVN 7899-2, tương đương EN 1348) có quy tắc loại giá trị lệch xa trung bình rồi tính lại | **ASIA xác nhận** quy tắc → cấu hình hàm "loại ngoại lai" |
| L6 | Vữa keo – sheet output | Ô mẫu 1-2 lấy dòng đã quy đổi, mẫu 3-10 lấy dòng thô (tham chiếu lệch dòng) | Tự hết khi bỏ Excel |
| L7 | Cốt liệu mịn | Nhiều ô kết quả hiện giá trị "23" (giá trị giữ chỗ), mẫu phiếu còn ghi **QCVN 16:2019**, **"LAS-XD 1794"** và tên đơn vị khác | Bỏ, dùng mẫu chuẩn ASIA, quy chuẩn hiện hành |
| L8 | Nhiều file | Kết luận gõ cứng ("Trong vùng cốt liệu vô hại", "Không bị đánh thủng") | Kết luận do bộ so sánh sinh ra hoặc TNV chọn có ghi nhận |
| L9 | Nhiều file | Ngày thử nghiệm = ngày nhận mẫu; ngày trả = ngày nhận + 5 (hoặc +17) cố định | Ghi ngày thử thực tế; hạn trả theo thời gian chuẩn từng chỉ tiêu |
| L10 | Nhiều file | Lỗi `#REF!`, `#N/A`, liên kết sang file khác đã mất | Tự hết khi bỏ Excel |
| L11 | Bảng đơn giá | STT lẫn lộn (42, 13.1, 14.1 nằm sai nhóm), một mã dùng cho nhiều chỉ tiêu (DA.11007 cho 3 dòng) | Chuẩn hóa mã khi nhập danh mục |
| L12 | Gạch | Mác lấy theo cột riêng, nhưng tên mẫu cũng ghi mác bằng chữ → có thể lệch nhau | Mác là thuộc tính có cấu trúc; tên mẫu tự ghép từ thuộc tính |
| L13 | Gạch xây – sheet "67" | Ô Mác **gõ cứng = 10** (không lấy từ sheet nhập). Kết quả nén TB 8,15 MPa < 10 nhưng ghi chú vẫn "Các chỉ tiêu thử phù hợp mức quy định QCVN16:2023/BXD" → nguy cơ **kết luận sai** khi copy sheet | Mác lấy từ dữ liệu tiếp nhận; kết luận do máy sinh. ASIA kiểm tra lại mẫu này |
| L14 | Gạch bê tông – hệ số hình dạng K | Bảng tra 2 chiều có tính cả nội suy theo chiều cao (ra **0,91** cho mẫu cao 95 mm, rộng 135 mm) nhưng công thức cường độ lại lấy ô chỉ nội suy theo chiều rộng ở hàng cao 65 mm (**0,78**). Nếu đúng phải là 0,91 thì cường độ TB mẫu số 10 là ~7,0 MPa chứ không phải 6,0 MPa | **ASIA xác nhận** cách nội suy theo TCVN 6477:2016 Phụ lục A |
| L15 | Gạch bê tông – độ rỗng | Thể tích viên dùng kích thước **gõ cứng 19×14×9 cm** trong khi mẫu đo 19×13,5×9,5 cm | Lấy từ kích thước đo thực tế |
| L16 | Vữa keo – thời gian mở | Tại 30 phút cường độ còn 0,912 N/mm² (≥ 0,5) nhưng kết quả ghi 25 phút | **ASIA xác nhận** cách xác định thời gian mở |

---

## 4. BỘ MÁY CẤU HÌNH PHÉP THỬ (trái tim hệ thống)

### 4.1. Khái niệm
| Khái niệm | Giải thích | Ví dụ |
|---|---|---|
| **Chỉ tiêu** | Một phép đo bán cho khách, có đơn giá | "Cường độ chịu nén gạch – TCVN 6355-2" |
| **Biểu mẫu tính** *(Phương pháp)* | Cách nhập + cách tính của 1 chỉ tiêu, **có phiên bản** | v1: 5 viên, lực kN, diện tích = D×R |
| **Bảng tra** | Bảng số dùng chung, có phiên bản | Hệ số hình dạng TCVN 6477 Phụ lục A |
| **Bộ mức yêu cầu** | Ngưỡng đạt theo văn bản, có phiên bản & ngày hiệu lực | QCVN 16:2023 sửa đổi TT 41/2026 – Gạch |
| **Loại sản phẩm** | Danh sách thuộc tính cần khai lúc tiếp nhận + gói chỉ tiêu mặc định | "Gạch bê tông rỗng": mác, D×R×C, có trát/không trát |
| **Gói thử** | Bộ chỉ tiêu hay đi cùng nhau | "Gạch đất sét nung – chứng nhận hợp quy": nén + uốn + hút nước |

### 4.2. Cấu trúc một Biểu mẫu tính
Mỗi biểu mẫu gồm 6 phần, tất cả khai báo trên giao diện **Studio**:

**① Thông tin chung**: mã, tên, tiêu chuẩn thử, đơn vị kết quả, số chữ số thập phân hiển thị, thiết bị bắt buộc (loại thiết bị), điều kiện môi trường cần ghi (có/không, giới hạn cho phép).

**② Tham số đầu vào từ tiếp nhận (lớp 1)** – khai báo cần lấy thuộc tính nào của mẫu:
`mac` (Mác, MPa) · `chieu_cao_dn`, `chieu_rong_dn` (kích thước danh nghĩa) · `loai_trat` (có trát/không trát)…

**③ Hằng số & bảng tra (lớp 2)** – ví dụ `D_xi_lanh = 75 mm`, `tai_trong = 50 kN`, `bang_he_so_hinh_dang`.

**④ Trường nhập (lớp 3)** – mỗi trường có: mã, nhãn, đơn vị, kiểu (số/chữ/lựa chọn/có-không/ảnh), giới hạn hợp lý (min/max để cảnh báo gõ nhầm), bắt buộc hay không. Trường có thể là:
- **Đơn**: `khoi_luong_mau` (g)
- **Theo viên/lần lặp**: `dai[1..n]`, `rong[1..n]`, `luc[1..n]` – số viên n cấu hình được (mặc định 5, tối thiểu 3…)
- **Bảng có hàng cố định**: lượng sót trên từng cỡ sàng; hàng sàng lấy theo cỡ hạt đã chọn ở tiếp nhận

**⑤ Công thức (tính tự động)** – viết bằng tên biến, cú pháp gần Excel, ví dụ:
```
dien_tich[i]  = dai[i] * rong[i]                                   (mm²)
K             = NOI_SUY_2D(bang_he_so_hinh_dang, chieu_cao_dn, chieu_rong_dn)
cuong_do[i]   = luc[i] / dien_tich[i] * K * 1000                    (MPa)
cuong_do_tb   = TRUNG_BINH(cuong_do)
cuong_do_min  = NHO_NHAT(cuong_do)
```
**⑥ Kết quả xuất ra** – chọn biến nào là kết quả chính (in phiếu), biến nào chỉ in ở biên bản, biến nào là phụ lục (bảng cấp phối).

### 4.3. Thư viện hàm (đủ cho 7 nhóm hiện tại + mở rộng)
| Nhóm | Hàm |
|---|---|
| Số học | `+ − × ÷ ^`, `CAN()`, `TRI_TUYET_DOI()`, `PI`, `LOG()` |
| Tổng hợp | `TONG`, `TRUNG_BINH`, `NHO_NHAT`, `LON_NHAT`, `DEM`, `DO_LECH_CHUAN`, `TRUNG_VI` |
| Chuỗi | `CONG_DON(x)` (tích lũy), `TI_LE_PHAN_TRAM(x, tong)` |
| Tra bảng | `TRA(bang, khoa)`, `TRA_KHOANG(bang, gia_tri)`, `NOI_SUY(bang, x)`, `NOI_SUY_2D(bang, x, y)` |
| Điều kiện | `NEU(dk, a, b)`, `CHON(lua_chon, …)`, `VA`, `HOAC` |
| Làm tròn | `LAM_TRON(x, n)`, `LAM_TRON_TCVN(x, n)` (quy tắc làm tròn theo tiêu chuẩn), `LAM_TRON_BOI(x, 0,5)` |
| Chọn mẫu | `LOAI_NGOAI_LAI(x, ±%, so_toi_thieu)` → trả về tập giá trị hợp lệ + đánh dấu viên bị loại |
| Ngày | `CONG_NGAY_LAM_VIEC(ngay, n)` (bỏ chủ nhật/ngày lễ theo lịch cấu hình) |

> Ghi chú kỹ thuật: ngôn ngữ công thức chạy trong "hộp cát" an toàn (không truy cập được gì ngoài các biến của phép thử), tính bằng số thập phân chính xác (tránh sai số kiểu 0,9199999 như Excel). Thư viện cụ thể sẽ chọn và kiểm tra phiên bản mới nhất khi code.

### 4.4. Tính lại tức thì & phụ thuộc
- Hệ thống tự lập **đồ thị phụ thuộc** giữa các biến: nhập `luc[3]` → chỉ tính lại `cuong_do[3]`, `cuong_do_tb`, `cuong_do_min`, kết luận. Màn hình nhập thấy kết quả **ngay khi gõ**.
- Phát hiện vòng lặp công thức, biến chưa khai báo, sai đơn vị **ngay trong Studio** (không để lỗi lọt xuống TNV).

### 4.5. Đơn vị đo
- Mỗi trường/biến khai báo đơn vị; hệ thống biết quy đổi (kN↔N, MPa↔N/mm², g↔kg, mm↔cm↔m, ml↔L).
- Studio cảnh báo khi công thức cộng hai đại lượng khác đơn vị.

### 4.6. Chạy thử trong Studio (bắt buộc trước khi phát hành biểu mẫu)
- Mỗi biểu mẫu có **bộ ca kiểm tra**: số liệu đầu vào + kết quả mong đợi. Bộ ca ban đầu lấy **từ chính các file Excel của ASIA** (ví dụ mẫu số 67 gạch xây: TB nén 8,15 MPa; đá 5-10: nén dập 12,59 %, Los Angeles 11,05 %, thoi dẹt 12,83 %, Cl⁻ 0,00994 %).
- Bấm "Chạy thử" → so từng kết quả; chỉ khi **tất cả khớp** (hoặc có giải thích sai khác như lỗi L1) mới được **Phát hành**.

### 4.7. Phiên bản
- Biểu mẫu ở 3 trạng thái: **Nháp → Đã phát hành → Ngừng dùng**.
- Sửa biểu mẫu đã phát hành = tạo **phiên bản mới**. Mẫu đang thử giữ phiên bản cũ; mẫu tiếp nhận sau ngày hiệu lực dùng phiên bản mới.
- Mỗi kết quả lưu lại **đúng phiên bản biểu mẫu + bảng tra + bộ mức yêu cầu** đã dùng → in lại phiếu năm sau vẫn ra y hệt.

---

## 5. MỨC YÊU CẦU & KẾT LUẬN

### 5.1. Bộ mức yêu cầu
Mỗi bộ = 1 văn bản căn cứ (QCVN 16:2023/BXD + TT 41/2026; TCVN 6477:2016; TCVN 7570:2006; TCVN 9205:2012; TCVN 7899-1; TCVN 8699:2011…), có:
- Số hiệu, tên, **ngày hiệu lực**, ngày hết hiệu lực, văn bản thay thế, tệp gốc đính kèm.
- Danh sách **quy tắc**, mỗi quy tắc gồm:

| Trường | Ví dụ |
|---|---|
| Áp dụng cho chỉ tiêu | Cường độ nén gạch bê tông |
| Điều kiện áp dụng (theo thuộc tính mẫu) | `mac = 5` |
| Biến được so | `cuong_do_tb` |
| Kiểu so | ≥ / ≤ / trong khoảng / bằng chữ / nằm trong bao cấp phối |
| Ngưỡng | 5,0 |
| Câu in ra phiếu | "TB: ≥ 5,0" |

### 5.2. Ví dụ cấu hình thật
**Gạch bê tông theo mác (TCVN 6477:2016)** – một bảng, không phải viết công thức:
| Mác | Nén TB ≥ | Nén min ≥ | Hút nước ≤ (%) |
|---|---|---|---|
| 3,5 | 3,5 | 3,1 | 14 |
| 5,0 | 5,0 | 4,5 | 14 |
| 7,5 | 7,5 | 6,7 | 12 |
| 10 | 10 | 9,0 | 12 |
| 12,5 | 12,5 | 11,2 | … |
| 15 | 15 | 13,5 | 12 |
| 20 | 20 | 18 | … |
*(Số liệu lấy từ bảng tra trong file ASIA – kỹ thuật ASIA rà lại theo văn bản gốc khi nhập.)*

**Bùn bụi sét trong đá** – điều kiện theo cấp bê tông:
| Cấp BT | ≤ (%) |
|---|---|
| > B30 | 1,0 |
| B15 – B30 | 2,0 |
| < B15 | 3,0 |
→ Nếu lúc tiếp nhận khách khai cấp BT, hệ thống kết luận đúng cấp; nếu không khai, phiếu **in cả 3 dòng mức yêu cầu** như hiện tại và kết luận "đáp ứng cho cấp ≤ …".

**Cấp phối hạt** – kiểu "bao cấp phối": mỗi cỡ sàng một khoảng [min–max], chọn bảng theo cỡ hạt (5-10, 5-20…) hoặc loại cát (thô/mịn).

### 5.3. Kết luận
- **Mỗi chỉ tiêu**: Đạt / Không đạt / Không đánh giá (không có mức yêu cầu) / Cần xem xét (thiếu điều kiện).
- **Cả mẫu**: "Các chỉ tiêu thử nghiệm phù hợp mức quy định của …" hoặc liệt kê chỉ tiêu không phù hợp – sinh tự động, người duyệt được sửa câu chữ (có ghi nhận).
- **Quy tắc so sánh** cấu hình theo bộ yêu cầu: so trên giá trị **đã làm tròn** theo số chữ số công bố (mặc định) hay giá trị đầy đủ. *(ISO/IEC 17025 mục 7.8.6 yêu cầu PTN công bố quy tắc ra quyết định – ASIA xác nhận quy tắc đang áp dụng.)*
- Chỉ tiêu dạng chữ (Vicat, bền màu…): TNV chọn từ danh sách kết quả cho phép; hệ thống so với giá trị yêu cầu.

---

## 6. MÔ HÌNH DỮ LIỆU

### 6.1. Sơ đồ quan hệ chính
```
KhachHang ──< NguoiLienHe
    │
    └──< PhieuYeuCau ──< Mau ──< ChiDinhThu >── ChiTieu ──< BieuMauTinh(phiên bản)
              │           │         │                          │
              │           │         ├──< SoLieu (giá trị nhập/tính, theo phiên bản)
              │           │         ├──> NhanVien (TNV), ThietBi(đã dùng), DieuKienMoiTruong
              │           │         └──> KetLuan
              │           ├──< AnhMau, MauLuu
              │           └──> LoaiSanPham (thuộc tính khai báo)
              └──< PhieuKetQua (phiên bản phát hành, PDF, mã QR)

BoMucYeuCau(phiên bản) ──< QuyTac        BangTra(phiên bản) ──< DongBangTra
VaiTro ──< Quyen ; NhanVien >──< VaiTro ; NhatKy (mọi thay đổi)
ThietBi ──< HieuChuan ; Phong ──< DieuKienMoiTruong (theo ngày)
```

### 6.2. Các bảng & trường chính
**Danh mục**
| Bảng | Trường chính |
|---|---|
| KhachHang | mã viết tắt (GREENCERT, ICB…), tên đầy đủ, mã số thuế, địa chỉ, email nhận kết quả, ghi chú |
| NguoiLienHe | khách hàng, họ tên, chức vụ, SĐT, email |
| NhanVien | họ tên, chức danh in phiếu, chữ ký (ảnh – dùng đến khi có ký số), vai trò, nhóm vật liệu được giao, chứng chỉ (lĩnh vực, ngày hết hạn) |
| ThietBi | mã, tên, số hiệu, hãng, phạm vi đo, phòng đặt, **ngày hiệu chuẩn, hạn hiệu chuẩn**, tệp chứng nhận, trạng thái |
| Phong | tên phòng/khu vực, giới hạn nhiệt độ – độ ẩm |
| TieuChuan | số hiệu, tên, năm, trạng thái hiệu lực, văn bản thay thế |
| DonVi | ký hiệu, đại lượng, hệ số quy đổi |
| NhomVatLieu | tên, mã, người phụ trách |
| LoaiSanPham | nhóm, tên, **danh sách thuộc tính** (tên, kiểu, đơn vị, bắt buộc, danh sách chọn), mẫu ghép tên mẫu tự động, gói chỉ tiêu mặc định |
| ChiTieu | mã (DA.xxxx), tên, đơn vị tính tiền (mẫu/tổ mẫu/vị trí…), đơn giá (có lịch sử), thời gian thực hiện chuẩn (ngày), tiêu chuẩn thử, nhóm, thiết bị cần, TNV đủ năng lực, biểu mẫu tính hiện hành |

**Nghiệp vụ**
| Bảng | Trường chính |
|---|---|
| PhieuYeuCau | số phiếu (tự sinh), khách hàng, người liên hệ, kênh nhận (email/trực tiếp/Grab/NV lấy), ngày nhận, hạn trả, mục đích (chứng nhận hợp quy/kiểm tra chất lượng…), số chứng nhận, biên bản giao mẫu, tệp đính kèm, trạng thái |
| Mau | mã mẫu (tự sinh), phiếu YC, loại sản phẩm, **giá trị thuộc tính** (mác, kích thước…), tên mẫu (tự ghép, sửa được), nguồn gốc, địa chỉ lấy mẫu, người lấy mẫu, số tem, số lượng/khối lượng, mô tả tình trạng khi nhận, ảnh, trạng thái, hạn lưu mẫu |
| ChiDinhThu | mẫu, chỉ tiêu, phiên bản biểu mẫu, bộ mức yêu cầu, TNV, ngày bắt đầu/kết thúc thử, thiết bị đã dùng, điều kiện môi trường, trạng thái, ghi chú |
| SoLieu | chỉ định thử, mã biến, chỉ số viên, giá trị, đơn vị, loại (nhập/tính), người nhập, thời điểm |
| KetLuan | chỉ định thử, kết quả hiển thị, mức yêu cầu in, đạt/không đạt |
| DieuKienMoiTruong | phòng, ngày giờ, nhiệt độ, độ ẩm, người ghi, thiết bị đo |
| PhieuKetQua | số phiếu KQ, mẫu, **số phiên bản phát hành**, thay thế cho phiếu nào, lý do, người soát xét, người duyệt, thời điểm, tệp PDF (biên bản/kết quả/phụ lục), mã kiểm tra QR, đã gửi khách lúc |
| MauLuu | mẫu, vị trí lưu, ngày hết hạn lưu, ngày hủy, người hủy |

### 6.3. Quy mô
2.000 mẫu/tháng × ~4 chỉ tiêu × ~20 giá trị ≈ 160.000 giá trị/tháng ≈ 2 triệu/năm – nhỏ đối với PostgreSQL. PDF ~200 KB × 2.000 = ~400 MB/tháng → cần kế hoạch dung lượng (mục 14).

---

## 7. QUY TRÌNH NGHIỆP VỤ & TRẠNG THÁI

### 7.1. Trạng thái của MẪU
```
Nháp ─► Đã tiếp nhận ─► Đang thử ─► Chờ soát xét ─► Chờ duyệt ─► Đã phát hành ─► Đã trả KQ
                │            ▲             │             │              │
                │            └── Trả lại ◄─┴─────────────┘              ├─► Phát hành bản thay thế
                └─► Hủy (ghi lý do)                                      └─► Mẫu lưu → Đã hủy mẫu
```
- Mẫu chuyển "Chờ soát xét" khi **tất cả chỉ tiêu** đã nhập xong.
- "Trả lại" bắt buộc ghi lý do, quay về TNV kèm đánh dấu ô cần sửa.

### 7.2. Trạng thái của từng CHỈ TIÊU
`Chờ phân công → Đã phân công → Đang thử → Đã nhập xong → (Đã soát xét)`
Một mẫu nhiều chỉ tiêu, mỗi chỉ tiêu có thể do TNV khác nhau làm, song song.

### 7.3. Các bước chi tiết
| Bước | Ai | Việc | Hệ thống tự động |
|---|---|---|---|
| 1. Tạo phiếu YC | Tiếp nhận | Chọn khách (gõ 3 chữ là gợi ý), dán/đính kèm email & biên bản giao mẫu | Sinh số phiếu; gợi ý người liên hệ |
| 2. Khai mẫu | Tiếp nhận | Chọn loại sản phẩm → điền thuộc tính (mác, kích thước…) → tick gói chỉ tiêu | Tự ghép tên mẫu; tự tick chỉ tiêu mặc định; tính **hạn trả** = ngày nhận + max(thời gian chuẩn các chỉ tiêu) theo ngày làm việc; tạm tính tiền theo đơn giá |
| 3. Nhận mẫu | Tiếp nhận | Chụp ảnh, ghi tình trạng, số tem | In **tem QR** dán lên mẫu |
| 4. Phân công | Trưởng phòng | Kéo-thả hoặc phân công hàng loạt | Gợi ý TNV đủ năng lực, ít việc nhất; báo cho TNV |
| 5. Thử nghiệm | TNV | Quét QR → mở đúng phiếu nhập; chọn thiết bị; nhập số đo | Chặn thiết bị quá hạn hiệu chuẩn; điền sẵn điều kiện môi trường của phòng trong ngày; tính tức thì; cảnh báo giá trị bất thường |
| 6. Soát xét | Trưởng phòng | Xem toàn bộ, so mức yêu cầu | Tô màu ô không đạt/bất thường; xem trước PDF |
| 7. Duyệt | Giám đốc (hoặc người được ủy quyền) | Duyệt từng phiếu hoặc **duyệt hàng loạt** | Khóa số liệu; sinh PDF; gắn mã QR xác thực |
| 8. Trả KQ | Tiếp nhận/TNV | Gửi email/tải về/in | Ghi nhận đã gửi; đặt hạn lưu mẫu |

### 7.4. Cảnh báo & thông báo
- Mẫu **sắp đến hạn** (còn 1 ngày) → vàng; **quá hạn** → đỏ; gửi thông báo cho trưởng phòng.
- Thiết bị sắp hết hạn hiệu chuẩn (30 ngày) → báo quản lý thiết bị.
- Chưa ghi điều kiện môi trường trong ngày → nhắc phụ trách phòng lúc 9 giờ sáng.
- Chứng chỉ TNV sắp hết hạn.

---

## 8. ĐÁNH SỐ TỰ ĐỘNG
Mọi mẫu số đều là **khuôn cấu hình được**, có bộ đếm theo năm/khách hàng.

| Loại số | Khuôn mặc định (theo cách ASIA đang dùng) | Ví dụ |
|---|---|---|
| Số phiếu yêu cầu | `{STT:5}.{YY}/VLXD.ASIA-{MA_KH}` | `18901.26/VLXD.ASIA-GREENCERT` |
| Mã mẫu | `M{YY}-{STT:6}` | `M26-004512` |
| Số phiếu kết quả | `KQ{YY}-{STT:6}` (+ `-R1`, `-R2` khi phát hành lại) | `KQ26-004512-R1` |
| Số hợp đồng | `{STT:2}/{YYYY}/HĐLK.ASIA-{MA_KH}` | `01/2026/HĐLK.ASIA-ICB` |

- Bộ đếm **không bao giờ trùng, không nhảy số khi hủy** (số đã hủy vẫn giữ, ghi lý do) – phục vụ kiểm tra ISO.
- Có thể nhập tay số do khách cấp (ví dụ số phiếu yêu cầu của GreenCert "16868.26/VLXD") vào trường riêng "Số tham chiếu của khách".

---

## 9. PHÂN QUYỀN ĐỘNG

### 9.1. Nguyên tắc
- **Quyền** là danh sách cố định do phần mềm định nghĩa (ví dụ `mau.tiep_nhan`, `so_lieu.nhap`, `phieu.duyet`, `studio.phat_hanh_bieu_mau`).
- **Vai trò** = tập quyền, **quản trị viên tự tạo/sửa**.
- **Phạm vi**: một vai trò có thể giới hạn theo nhóm vật liệu (TNV gạch chỉ thấy mẫu gạch) và theo "chỉ của mình".
- Một người có nhiều vai trò. **Ủy quyền tạm thời** (giám đốc đi vắng → ủy quyền duyệt cho phó GĐ từ ngày… đến ngày…), ghi rõ trên phiếu "KT. Giám đốc".
- Nguyên tắc **4 mắt**: người nhập số liệu không được tự soát xét/duyệt phiếu của chính mình.

### 9.2. Vai trò định nghĩa sẵn
| Quyền \ Vai trò | Quản trị | Giám đốc | Trưởng phòng | TNV | Tiếp nhận | Kế toán | QL kỹ thuật (Studio) | Chỉ xem |
|---|---|---|---|---|---|---|---|---|
| Quản lý người dùng, vai trò | ✔ | | | | | | | |
| Danh mục khách hàng | ✔ | ✔ | ✔ | | ✔ | ✔ | | 👁 |
| Danh mục thiết bị, phòng | ✔ | ✔ | ✔ | 👁 | | | ✔ | 👁 |
| Tạo phiếu YC, khai mẫu | | ✔ | ✔ | | ✔ | | | |
| Phân công | | ✔ | ✔ | | | | | |
| Nhập số liệu | | | ✔ | ✔ (việc của mình) | | | | |
| Ghi điều kiện môi trường | | | ✔ | ✔ | | | | |
| Soát xét | | ✔ | ✔ | | | | | |
| Duyệt & phát hành | | ✔ | (nếu được ủy quyền) | | | | | |
| Phát hành bản thay thế | | ✔ | | | | | | |
| Studio: biểu mẫu, bảng tra, mức yêu cầu | | 👁 | 👁 | | | | ✔ | |
| Phát hành phiên bản biểu mẫu | | ✔ | | | | | ✔ (cần GĐ duyệt) | |
| Xem đơn giá, tiền | ✔ | ✔ | ✔ | | ✔ | ✔ | | |
| Xem nhật ký hệ thống | ✔ | ✔ | | | | | | |

*(✔ = đầy đủ, 👁 = chỉ xem. Ma trận này là cấu hình ban đầu – sửa được.)*

---

## 10. MẪU IN BIÊN BẢN & PHIẾU KẾT QUẢ

### 10.1. Nguyên tắc
- Giữ **đúng bố cục phiếu hiện tại** của ASIA (theo yêu cầu): tiêu đề "KẾT QUẢ THỬ NGHIỆM", khối thông tin mẫu, bảng chỉ tiêu (STT – Chỉ tiêu – Đơn vị – Kết quả – Mức yêu cầu), ghi chú, chữ ký 3 cấp (Thử nghiệm viên – Trưởng phòng – Giám đốc), 4 điều khoản cuối trang, phụ lục cấp phối.
- Mẫu in được ghép từ **khối**: Tiêu đề công ty · Khối thông tin mẫu · Khối bảng kết quả (mỗi chỉ tiêu tự sinh dòng) · Khối phụ lục (bảng sàng, từng viên) · Khối chữ ký · Khối điều khoản · Chân trang (số trang "Trang x/y", mã QR xác thực, số phiếu).
- **Hai loại tài liệu cho mỗi mẫu**: *Biên bản thử nghiệm* (toàn bộ số đo gốc, từng viên, có chỗ ký khách hàng/đại diện nhóm) và *Phiếu kết quả* (kết quả + mức yêu cầu + kết luận) + *Phụ lục*.
- Logo, tên công ty, địa chỉ, điều khoản cuối trang, câu "Được đối chiếu ráp mã…" → **cấu hình**, không cứng trong code.
- Kiểm tra cập nhật: bỏ mã LAS-XD nếu còn (NĐ 14/2026), thay bằng thông tin tự công bố nếu ASIA muốn.

### 10.2. Kỹ thuật
- Mẫu viết bằng HTML/CSS theo khổ A4, xuất PDF phía máy chủ → bản PDF **lưu vĩnh viễn**, không sinh lại (in lại = tải đúng bản cũ).
- Chữ ký: GĐ 1 dùng ảnh chữ ký đã scan (chỉ chèn sau khi người đó bấm duyệt); GĐ sau thay bằng ký số từ xa.
- Mã QR trỏ tới trang xác thực công khai: nhập/quét → hiện số phiếu, ngày phát hành, tình trạng (còn hiệu lực/đã bị thay thế) – chống làm giả phiếu.

---

## 11. TOÀN VẸN DỮ LIỆU, NHẬT KÝ, KHÓA PHIẾU
*(Đáp ứng tinh thần ISO/IEC 17025: 7.5 hồ sơ kỹ thuật, 7.8 báo cáo kết quả, 7.11 kiểm soát dữ liệu)*

1. **Nhật ký mọi thay đổi**: ai – lúc nào – sửa gì – giá trị cũ – giá trị mới – lý do (bắt buộc lý do khi sửa số đo sau khi đã nộp soát xét).
2. **Không xóa cứng**: dữ liệu nghiệp vụ chỉ "hủy" có lý do.
3. **Khóa sau duyệt**: số liệu, PDF bị khóa. Sửa = **phát hành bản thay thế** (R1, R2…), phiếu cũ đánh dấu "đã bị thay thế", QR của phiếu cũ báo điều này.
4. **Ghi lại bối cảnh**: phiên bản biểu mẫu, bảng tra, bộ mức yêu cầu, thiết bị + hạn hiệu chuẩn tại thời điểm thử, điều kiện môi trường.
5. **Số đo gốc bắt buộc**: không có ô "nhập kết quả" trực tiếp cho chỉ tiêu định lượng (trừ khi biểu mẫu khai rõ là chỉ tiêu đọc trực tiếp từ máy, ví dụ nhiệt độ Vicat).
6. **Đồng hồ máy chủ** là nguồn thời gian duy nhất (người dùng không tự sửa ngày giờ thử; ngày thử được nhập nhưng không được muộn hơn hiện tại, không sớm hơn ngày nhận).

---

## 12. THIẾT KẾ TRẢI NGHIỆM (UX)

### 12.1. Nguyên tắc
1. **Ít gõ nhất**: gợi ý, điền sẵn, chọn từ danh sách; thuộc tính sản phẩm quyết định mọi thứ phía sau.
2. **Nhanh như Excel** cho người nhập số liệu: lưới nhập, Tab/Enter di chuyển, **dán nguyên khối từ Excel**, tự lưu (không có nút "Lưu" để quên).
3. **Thấy kết quả ngay**: gõ số đo → kết quả, mức yêu cầu, đạt/không hiện ngay cạnh.
4. **Màu sắc có nghĩa nhất quán**: xanh = đạt/xong, đỏ = không đạt/quá hạn, vàng = cảnh báo/sắp hạn, xám = chưa làm.
5. **Một màn hình một việc**; thao tác hàng loạt cho người quản lý.
6. **Tìm mọi thứ bằng một ô** (Ctrl+K): gõ số phiếu, mã mẫu, tên khách, số tem.
7. **Điện thoại** cho TNV tại phòng thí nghiệm: quét QR, nhập số, chụp ảnh.
8. **Tiếng Việt chuẩn ngành**, định dạng số kiểu Việt Nam (dấu phẩy thập phân) nhưng chấp nhận cả dấu chấm khi gõ/dán.
9. Hỗ trợ **chế độ sáng/tối**, cỡ chữ rõ, đạt chuẩn dễ tiếp cận (tương phản, điều hướng bàn phím).

### 12.2. Bố cục chung
```
┌──────────────────────────────────────────────────────────────────────┐
│ [Logo ASIA]  🔍 Tìm số phiếu, mẫu, khách hàng… (Ctrl+K)   🔔3  👤 Văn │
├────────────┬─────────────────────────────────────────────────────────┤
│ Tổng quan  │                                                         │
│ Tiếp nhận  │                 NỘI DUNG MÀN HÌNH                       │
│ Bảng việc  │                                                         │
│ Việc của tôi│                                                        │
│ Soát xét   │                                                         │
│ Duyệt      │                                                         │
│ Tra cứu    │                                                         │
│ Mẫu lưu    │                                                         │
│ ─────────  │                                                         │
│ Danh mục   │                                                         │
│ Studio     │                                                         │
│ Quản trị   │                                                         │
└────────────┴─────────────────────────────────────────────────────────┘
```
Menu hiển thị **theo vai trò** (TNV chỉ thấy "Việc của tôi", "Tra cứu").

### 12.3. Danh sách màn hình GĐ 0–1
| # | Màn hình | Người dùng chính |
|---|---|---|
| S01 | Đăng nhập (+ xác thực 2 lớp) | Tất cả |
| S02 | Tổng quan (bảng điều khiển theo vai trò) | Tất cả |
| S03 | Danh sách phiếu yêu cầu | Tiếp nhận |
| S04 | **Tạo/sửa phiếu yêu cầu & khai mẫu** | Tiếp nhận |
| S05 | Nhận mẫu & in tem QR | Tiếp nhận |
| S06 | **Bảng việc (Kanban) & phân công** | Trưởng phòng |
| S07 | Việc của tôi | TNV |
| S08 | **Nhập số liệu thử nghiệm** | TNV |
| S09 | Điều kiện môi trường hằng ngày | TNV/Phụ trách phòng |
| S10 | **Soát xét mẫu** | Trưởng phòng |
| S11 | **Duyệt & phát hành (đơn lẻ / hàng loạt)** | Giám đốc |
| S12 | Chi tiết mẫu (dòng thời gian toàn bộ lịch sử) | Tất cả |
| S13 | Tra cứu nâng cao & xuất Excel | Tất cả |
| S14 | Mẫu lưu & hủy mẫu | Tiếp nhận |
| S15 | Danh mục: khách hàng, nhân viên, thiết bị, phòng, tiêu chuẩn | Quản trị |
| S16 | Danh mục chỉ tiêu & đơn giá | QL kỹ thuật/Kế toán |
| S17 | Loại sản phẩm & gói thử | QL kỹ thuật |
| S18 | **Studio: Biểu mẫu tính** (thiết kế + chạy thử + phát hành) | QL kỹ thuật |
| S19 | Studio: Bảng tra | QL kỹ thuật |
| S20 | Studio: Bộ mức yêu cầu | QL kỹ thuật |
| S21 | Studio: Mẫu in | QL kỹ thuật |
| S22 | Quản trị: người dùng, vai trò, ủy quyền | Quản trị |
| S23 | Quản trị: khuôn đánh số, lịch ngày nghỉ, cấu hình chung | Quản trị |
| S24 | Nhật ký hệ thống | Quản trị/GĐ |
| S25 | Trang xác thực phiếu (công khai, quét QR) | Bên ngoài |

### 12.4. Phác thảo các màn hình quan trọng

**S04 – Tạo phiếu yêu cầu & khai mẫu**
```
┌ PHIẾU YÊU CẦU  18901.26/VLXD.ASIA-GREENCERT (tự sinh) ──────── [Lưu nháp] [Xác nhận] ┐
│ Khách hàng: [GreenCert ▾]  Người liên hệ: [Nguyễn A ▾]  Kênh: (•)Email ( )Trực tiếp ( )Grab│
│ Số tham chiếu của khách: [16868.26/VLXD]   Biên bản giao mẫu: [39224.GC/BBGM-GS1]        │
│ Mục đích: [Chứng nhận hợp quy ▾]   Đính kèm: 📎 email.pdf  📎 bbgm.jpg                    │
├─ MẪU 1 ─────────────────────────────────────────────────────────────────────────────────┤
│ Loại sản phẩm: [Gạch đất sét nung – gạch rỗng ▾]                                         │
│   Số lỗ [6]  Kích thước [200]×[95]×[125] mm   Mác [M50 ▾]   Có trát? [Có ▾]               │
│ Tên mẫu (tự ghép): Gạch đất sét nung, 6 lỗ, 200×95×125 (mm), M50            [✎ sửa]      │
│ Nguồn gốc: [Cty TNHH VLXD Mỹ Cúc]  Nơi lấy mẫu: [Thôn Thủ Thiện Hạ, Tây Sơn, Gia Lai]     │
│ Số tem: [13962GC]   Số lượng: [15 viên]                                                  │
│ Chỉ tiêu (gói "Gạch đất sét nung – QCVN 16"): ☑ Nén  ☑ Uốn  ☑ Hút nước  ☐ Kích thước     │
│ Căn cứ đánh giá: [QCVN 16:2023/BXD (TT 41/2026) ▾]                                       │
│ Hạn trả dự kiến: 18/04/2026 (5 ngày làm việc)   Tạm tính: 650.000 đ                       │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ [+ Thêm mẫu]  [⧉ Nhân bản mẫu này]  (mẫu tương tự chỉ sửa kích thước/mác)                │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```
→ Một phiếu nhiều mẫu; "Nhân bản" giúp nhập 10 mẫu gạch cùng lô trong 1 phút.

**S06 – Bảng việc (Kanban)**
```
 Lọc: [Tất cả nhóm ▾] [Khách ▾] [TNV ▾]  🔴 3 quá hạn  🟡 5 sắp hạn
┌ Chờ phân công (12) ┬ Đang thử (20) ─┬ Chờ soát xét (7) ┬ Chờ duyệt (4) ┬ Đã phát hành ┐
│ M26-004512 🟡       │ M26-004498 🔴   │ M26-004470        │ ...            │ ...          │
│ Gạch 6 lỗ M50       │ Đá 5-20         │ Cát nghiền thô    │                │              │
│ GreenCert · hạn 18/4│ TNV: Công · 3/4 │ ✅ 4/4 đạt         │                │              │
│ [Giao cho ▾]        │ ▓▓▓▓▓░ 75%      │                   │                │              │
```
Kéo thẻ sang cột/người để phân công; chọn nhiều thẻ → phân công hàng loạt.

**S08 – Nhập số liệu (màn hình quan trọng nhất)**
```
┌ M26-004512 · Gạch đặc 215×96×56 · Mác 7,5 · Cường độ chịu nén (TCVN 6355-2:2009) · BM v2 ┐
│ Thiết bị: [Máy nén 2000kN – MN01 ✅ hạn HC 12/2026 ▾]  Phòng: Lab 1 · 27,4°C · 66% (đã ghi)│
│ Ngày thử: [15/04/2026]                                                                  │
├──────┬──────────┬──────────┬──────────┬────────────┬──────────────┬────────────────────┤
│ Viên │ Dài (mm) │ Rộng (mm)│ D.tích   │ Lực (kN)   │ Cường độ MPa │                    │
│  1   │ [105   ] │ [95    ] │  9.975   │ [78,96  ]  │   7,92       │                    │
│  2   │ [106   ] │ [94    ] │  9.964   │ [83,21  ]  │   8,35       │                    │
│  3   │ [103   ] │ [94    ] │  9.682   │ [74,02  ]  │   7,65       │                    │
│  4   │ [103   ] │ [95    ] │  9.785   │ [89,88  ]  │   9,19  ⚠    │ lệch +13% so với TB│
│  5   │ [105   ] │ [93    ] │  9.765   │ [74,81  ]  │   7,66       │                    │
├──────┴──────────┴──────────┴──────────┴────────────┴──────────────┴────────────────────┤
│ KẾT QUẢ:  TB = 8,15 MPa   Min = 7,65 MPa                                                │
│ YÊU CẦU (QCVN 16:2023 – Mác 7,5):  TB ≥ 7,5 ✅   Min ≥ 5,0 ✅                 → ĐẠT     │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ Ghi chú: [                                   ]   📷 Ảnh mẫu sau nén                      │
│ Tự lưu lúc 10:42 ✓                       [◀ Chỉ tiêu trước] [Xong chỉ tiêu này ▶ Uốn]   │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```
- Ô xám = tự tính; ô trắng = nhập. Dán khối số từ Excel vào lưới được.
- Gõ ngoài giới hạn hợp lý (ví dụ lực 7896 thay vì 78,96) → viền đỏ, hỏi lại.
- Trên điện thoại: hiển thị từng viên dạng thẻ, bàn phím số.

**S10 – Soát xét**: hai cột – trái là bảng kết quả từng chỉ tiêu (đạt/không đạt, ô bất thường được tô), phải là **xem trước PDF thật**. Nút: `Chấp nhận` · `Trả lại (chọn ô + lý do)`.

**S11 – Duyệt hàng loạt**: danh sách phiếu chờ duyệt, lọc "chỉ phiếu toàn đạt, không cảnh báo" → chọn tất cả → `Duyệt & phát hành 15 phiếu`. Phiếu có cảnh báo/không đạt phải mở xem từng phiếu.

**S18 – Studio biểu mẫu tính**
```
┌ Biểu mẫu: Cường độ nén gạch bê tông (TCVN 6477:2016) · v3 (Nháp) ──── [Chạy thử] [Phát hành] ┐
│ ① Thông tin  ② Tham số từ tiếp nhận  ③ Hằng số/Bảng tra  ④ Trường nhập  ⑤ Công thức  ⑥ Kết quả │
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│ ⑤ CÔNG THỨC                                                                                    │
│  dien_tich[i] = dai[i] * rong[i]                          mm²   ✓                              │
│  K            = NOI_SUY_2D(he_so_hinh_dang, cao_dn, rong_dn)    ✓ (thử: 135×95 → 0,78)         │
│  cuong_do[i]  = luc[i] / dien_tich[i] * K * 1000          MPa   ✓                              │
│  cuong_do_tb  = TRUNG_BINH(cuong_do)                      MPa   ✓                              │
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│ CA KIỂM TRA (từ Excel mẫu số 10 – 11075.26):  cuong_do_tb mong đợi 6,008 → tính được 6,008 ✅   │
└───────────────────────────────────────────────────────────────────────────────────────────────┘
```

**S02 – Tổng quan** (Giám đốc): số mẫu nhận/trả trong tuần–tháng, số quá hạn, thời gian trả trung bình, khối lượng theo nhóm vật liệu và theo khách hàng, việc theo từng TNV, thiết bị sắp hết hạn hiệu chuẩn.

### 12.5. Phím tắt chính
`Ctrl+K` tìm · `N` tạo phiếu mới · `Tab/Enter` sang ô · `Ctrl+Enter` xong chỉ tiêu · `Alt+→/←` chỉ tiêu kế/trước · `?` xem toàn bộ phím tắt.

---

## 13. QUẢN LÝ THAY ĐỔI: THÊM / BỚT / CẬP NHẬT QUY ĐỊNH MỚI
Đây là các tình huống sẽ xảy ra thường xuyên và **cách xử lý không cần lập trình**:

| Tình huống | Ai làm | Thao tác trong phần mềm | Ảnh hưởng |
|---|---|---|---|
| Quy chuẩn mới thay đổi mức yêu cầu (như TT 41/2026) | QL kỹ thuật | Studio → Bộ mức yêu cầu → **Nhân bản thành phiên bản mới** → sửa ngưỡng → đặt ngày hiệu lực → GĐ duyệt | Mẫu nhận từ ngày hiệu lực dùng bộ mới; phiếu cũ giữ nguyên. Màn hình **xem trước tác động**: "47 mẫu đang thử sẽ… (giữ bộ cũ / chuyển bộ mới?)" |
| Tiêu chuẩn thử nghiệm đổi phương pháp tính | QL kỹ thuật | Studio → Biểu mẫu → phiên bản mới → sửa công thức → **chạy ca kiểm tra** → phát hành | Như trên |
| Thêm chỉ tiêu mới cho nhóm có sẵn | QL kỹ thuật | Thêm chỉ tiêu (mã, giá, thời gian) → tạo biểu mẫu (nhân bản biểu mẫu tương tự) → gắn vào gói thử | Có ngay khi tiếp nhận |
| Thêm nhóm vật liệu mới (thép, bê tông, nhựa đường…) | QL kỹ thuật (+ AI ở GĐ 2) | Tạo loại sản phẩm & thuộc tính → tạo các biểu mẫu → bộ mức yêu cầu → mẫu in → gói thử | Không cần cập nhật phần mềm |
| Đổi đơn giá | Kế toán/GĐ | Danh mục chỉ tiêu → đơn giá mới + ngày áp dụng | Phiếu tạo sau ngày đó |
| Đổi mẫu phiếu, logo, điều khoản | QL kỹ thuật | Studio → Mẫu in → phiên bản mới | Phiếu phát hành sau đó |
| Thay thiết bị / thêm TNV | Quản trị | Danh mục | Phân công & chọn thiết bị cập nhật ngay; (GĐ 4) nhắc công bố lại năng lực |
| Đổi cách đánh số | Quản trị | Khuôn đánh số | Áp dụng cho số mới |

**Quy trình kiểm soát thay đổi** (bắt buộc với biểu mẫu, bảng tra, mức yêu cầu): Nháp → Chạy thử → Người thứ hai rà soát → GĐ duyệt phát hành → Hiệu lực. Mọi bước có nhật ký – đây cũng là bằng chứng "kiểm soát phương pháp" khi đánh giá ISO/IEC 17025.

---

## 14. YÊU CẦU PHI CHỨC NĂNG
| Hạng mục | Yêu cầu |
|---|---|
| Người dùng đồng thời | 20 (thiết kế chịu được 100) |
| Tốc độ | Mở màn hình < 1 giây; tính lại công thức < 100 ms; sinh 1 PDF < 5 giây; duyệt hàng loạt 50 phiếu chạy nền |
| Khả dụng | Giờ làm việc ≥ 99,5 %; bảo trì ngoài giờ |
| Bảo mật | HTTPS; mật khẩu mạnh + **xác thực 2 lớp** cho GĐ, Trưởng phòng, Quản trị; tự khóa khi đăng nhập sai nhiều lần; phiên tự hết hạn; phân quyền kiểm tra ở máy chủ (không chỉ ẩn nút); nhật ký đăng nhập |
| Sao lưu | Cơ sở dữ liệu: sao lưu liên tục + bản đầy đủ hằng ngày; tệp PDF/ảnh: hằng ngày; **bản sao ra nơi khác ngoài VPS**; giữ 30 ngày + bản hằng tháng 12 tháng; **diễn tập khôi phục mỗi quý** |
| Lưu trữ hồ sơ | Thời hạn lưu hồ sơ thử nghiệm theo quy định nội bộ ASIA (ASIA xác nhận, gợi ý ≥ 5 năm); dung lượng ~5 GB/năm cho PDF → VPS ≥ 100 GB hoặc kho tệp riêng |
| Môi trường | 3 môi trường: **Phát triển** (máy lập trình) → **Thử nghiệm** (VPS, dữ liệu giả) → **Chính thức** |
| Trình duyệt | Chrome, Edge, Safari, Firefox bản hiện hành; điện thoại Android/iOS |
| Dữ liệu cá nhân | Tối thiểu hóa; chính sách bảo vệ dữ liệu; phân quyền; nhật ký truy cập (Luật 91/2025, NĐ 356/2025) |
| Theo dõi lỗi | Ghi lỗi tập trung; cảnh báo khi máy chủ có sự cố; báo cáo dung lượng |

---

## 15. KẾ HOẠCH KIỂM THỬ
1. **Kiểm thử công thức (quan trọng nhất)**: mỗi biểu mẫu có ca kiểm tra lấy từ Excel ASIA (Phụ lục 03b mục cuối). Chạy tự động mỗi khi sửa phần mềm; sai 1 ca → không cho đưa lên chính thức.
2. **Kiểm thử bộ mức yêu cầu**: mỗi quy tắc có ca "đạt", "không đạt", "đúng ngưỡng" (ví dụ đúng 5,0 khi yêu cầu ≥ 5,0).
3. **Kiểm thử quy trình**: đi hết vòng đời 1 mẫu cho từng vai trò; kiểm tra người không có quyền bị chặn.
4. **Kiểm thử mẫu in**: so PDF sinh ra với phiếu thật của ASIA (bố cục, dấu tiếng Việt, ngắt trang).
5. **Kiểm thử khả dụng**: 2–3 người thật của ASIA (1 tiếp nhận, 1 TNV, 1 trưởng phòng) làm thử trên bản demo, đo thời gian nhập 1 mẫu so với Excel.
6. **Chạy song song** 2–4 tuần: cùng một mẫu làm trên Excel và phần mềm, đối chiếu kết quả.

---

## 16. KẾ HOẠCH TRIỂN KHAI & NGHIỆM THU

### 16.1. Các bước (làm với Claude Code, mỗi bước lưu mốc Git + bản chạy thử để xem)
| Bước | Nội dung | Có gì để ASIA xem |
|---|---|---|
| B0 | **Demo giao diện bấm thử** (dữ liệu giả) các màn hình S04, S06, S08, S10, S11, S18 | Góp ý trải nghiệm trước khi làm thật |
| B1 | Nền móng: dự án, cơ sở dữ liệu, đăng nhập, phân quyền, nhật ký, triển khai môi trường thử nghiệm trên VPS | Đăng nhập được, quản lý người dùng/vai trò |
| B2 | Danh mục (khách hàng, nhân viên, thiết bị, phòng, tiêu chuẩn, đơn vị) + nhập danh mục chỉ tiêu từ bảng đơn giá | Danh mục đầy đủ |
| B3 | **Bộ máy công thức + Studio** (biểu mẫu, bảng tra, mức yêu cầu, chạy thử, phiên bản) | Tự cấu hình 1 phép thử và chạy thử |
| B4 | Cấu hình **Gạch xây + Cốt liệu lớn** đầy đủ, ca kiểm tra khớp Excel | Bảng đối chiếu khớp 100 % |
| B5 | Tiếp nhận – phân công – nhập số liệu – điều kiện môi trường | Đi được từ nhận mẫu tới nhập xong |
| B6 | Soát xét – duyệt – mẫu in PDF – QR xác thực – trả kết quả – mẫu lưu | Phiếu PDF đúng mẫu ASIA |
| B7 | Tra cứu, tổng quan, thông báo, xuất Excel | Bảng điều khiển |
| B8 | Cấu hình 5 nhóm còn lại (Cốt liệu mịn, Gạch BT, Vữa keo, Ống HDPE/PVC) | Đủ 7 nhóm |
| B9 | Kiểm thử tổng thể, bảo mật, sao lưu – khôi phục, đào tạo, **chạy song song** | Sẵn sàng chạy thật |
| B10 | Đưa lên chính thức | — |

### 16.2. Tiêu chí nghiệm thu GĐ 0–1
- [ ] 100 % ca kiểm tra công thức của 7 nhóm khớp Excel (hoặc khác biệt đã được ASIA xác nhận là sửa lỗi).
- [ ] Đi hết vòng đời mẫu cho cả 7 nhóm, PDF đúng mẫu ASIA.
- [ ] QL kỹ thuật **tự thêm được** 1 chỉ tiêu mới và **tự cập nhật** 1 bộ mức yêu cầu mà không cần lập trình viên (thử thực tế).
- [ ] Phân quyền: người không có quyền không xem/sửa được; không tự duyệt phiếu của mình.
- [ ] Sửa số liệu sau duyệt chỉ qua phát hành bản thay thế; nhật ký đầy đủ.
- [ ] Nhập 1 mẫu gạch (3 chỉ tiêu) nhanh hơn hoặc bằng Excel.
- [ ] Khôi phục được toàn bộ hệ thống từ bản sao lưu.
- [ ] Kiểm tra bảo mật cơ bản đạt (nên có chuyên gia hạ tầng/bảo mật rà soát).

---

## 17. CÁC ĐIỂM CẦN ASIA XÁC NHẬN
1. Các lỗi L1–L16 (mục 3.3) – đặc biệt **độ hút nước gạch đất sét (L1)**, **hệ số hình dạng gạch bê tông (L14)**, **mác ghi cứng (L13)** và **quy tắc tính vữa keo (L4, L5, L16)**.
2. Quy tắc ra quyết định đạt/không đạt: so trên giá trị đã làm tròn hay đầy đủ; số chữ số thập phân công bố từng chỉ tiêu.
3. Thời gian thực hiện chuẩn (ngày) của từng chỉ tiêu để tính hạn trả; lịch ngày nghỉ.
4. Khuôn đánh số hiện dùng (phiếu YC, mã mẫu, số phiếu KQ, hợp đồng).
5. Một bộ **phiếu thật đã ký** của mỗi nhóm (7 nhóm) + logo + điều khoản cuối trang chính thức.
6. Danh sách thiết bị (mã, tên, hạn hiệu chuẩn), danh sách phòng thử.
7. Danh sách 20 người dùng & vai trò; ai là QL kỹ thuật (người cấu hình Studio).
8. Thời hạn lưu mẫu và lưu hồ sơ.
9. Phiếu còn in mã LAS-XD không / đã tự công bố năng lực theo NĐ 14/2026 chưa.
