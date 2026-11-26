# PHỤ LỤC 03b – ĐẶC TẢ PHÉP THỬ 7 NHÓM VẬT LIỆU
*Đi kèm Tài liệu 03 v2.1 · 26/11/2026 · Nguồn: phân tích công thức trong 7 file Excel của ASIA + tra TCVN 6355-2, 6355-4, 6477, 7572-1, 7899-2 (nguồn ở Tài liệu 03 mục 20). Số lượng mẫu & phân viên: xem Tài liệu 03 mục 4.3; làm tròn: mục 5.3.*

> **Cách đọc:**
> - 🟦 **Tiếp nhận** = thuộc tính khai 1 lần khi nhận mẫu (lớp 1)
> - 🟩 **Cấu hình** = hằng số/bảng tra/mức yêu cầu do QL kỹ thuật thiết lập (lớp 2)
> - 🟨 **Nhập** = số đo gốc do thử nghiệm viên nhập (lớp 3)
> - ⚙️ **Công thức** = máy tự tính
> - 🧪 **Ca kiểm tra** = số liệu thật lấy từ Excel ASIA, phần mềm phải tính ra đúng như vậy
>
> Mọi ngưỡng ghi dưới đây lấy từ file Excel hiện tại – **QL kỹ thuật ASIA phải đối chiếu với văn bản gốc hiện hành** khi nhập vào Studio. Các điểm có ⚠️ là chỗ cần ASIA xác nhận (xem Tài liệu 03 mục 3.3).

---

## A. THÔNG TIN CHUNG MỌI MẪU (🟦 Tiếp nhận)
Số phiếu yêu cầu · Số tham chiếu của khách · Khách hàng · Địa chỉ · Biên bản giao mẫu · Số tem niêm phong · **Tên mẫu nguyên văn khách khai** (hệ thống chỉ cảnh báo khi mâu thuẫn với thuộc tính) · Nguồn gốc (nhà sản xuất) · Địa chỉ lấy mẫu · Dòng ghi chú in theo khách (ví dụ "Được đối chiếu ráp mã sau khi có kết quả thử nghiệm" – chỉ là chữ in, ASIA không mã hóa mẫu) · Số viên/khối lượng nhận · Mục đích thử (chứng nhận hợp quy/…) · Số chứng nhận · Người lấy mẫu · Ngày nhận · Mô tả mẫu (số lượng, khối lượng, tình trạng niêm phong) · Có mẫu lưu hay không.

**Tự động:** Ngày báo cáo = ngày duyệt · Hạn trả = ngày nhận + thời gian chuẩn (ngày làm việc) · Thử nghiệm viên, Trưởng phòng, Giám đốc in phiếu = người thực tế đã thực hiện/soát xét/duyệt.

---

## B. CỐT LIỆU LỚN (đá dăm, sỏi, sỏi dăm) – TCVN 7572:2006, đánh giá TCVN 7570:2006 / QCVN 16

**🟦 Thuộc tính loại sản phẩm:** Loại (đá dăm / sỏi / sỏi dăm) · Cỡ hạt (5-10, 5-20, 5-40, 5-70, 10-40, 10-70, 20-70) · Loại đá gốc (trầm tích / phún xuất xâm nhập / phún xuất phun trào – để tra mác) · Cấp bê tông dự kiến (không bắt buộc).

### B1. Thành phần hạt (TCVN 7572-2)
- 🟩 Bảng **bộ sàng theo cỡ hạt** (ví dụ 5-10: 10 / 5 / <5; 5-20: 20 / 10 / 5 / <5; 10-40, 20-70: 70/40/20/10/5…) và **bao cấp phối** (sót tích lũy %):
  | Cỡ hạt | Dmax | ½(Dmin+Dmax) | Dmin | < Dmin |
  |---|---|---|---|---|
  | 5-10 | 0–10 | – | 90–100 | 100 |
  | 5-20 | 0–10 | 40–70 | 90–100 | 100 |
  | 10-40, 20-70… | theo bảng TCVN 7570 (đã có trong file) | | | |
- 🟨 Lượng sót trên từng sàng (g) – hàng sàng tự hiện theo cỡ hạt đã khai.
- ⚙️ `tong = TONG(sot_g)` · `sot_pt[i] = sot_g[i] / tong × 100` · `tich_luy = CONG_DON(sot_pt)`
- Kết quả: bảng phụ lục; so từng sàng với bao cấp phối.

### B2. Hàm lượng bùn, bụi, sét (TCVN 7572-8) ⚠️L2
- 🟨 2 lần thử: khối lượng trước rửa `m1[j]`, sau rửa và sấy `m2[j]` (g)
- ⚙️ `bbs[j] = (m1[j] − m2[j]) / m1[j] × 100` · `bbs_tb = TRUNG_BINH(bbs)`
- 🟩 Mức yêu cầu theo cấp BT: > B30 ≤ 1,0 · B15–B30 ≤ 2,0 · < B15 ≤ 3,0

### B3. Hàm lượng hạt thoi dẹt (TCVN 7572-13)
- 🟨 Theo từng cỡ hạt (phần sót riêng ≥ 5 %): khối lượng mẫu thử `G[k]`, khối lượng hạt thoi dẹt `H[k]`
- ⚙️ `td[k] = H[k] / G[k] × 100` · `td_tong = TONG(td[k] × a[k]) / TONG(a[k])` với `a[k]` là % sót riêng của cỡ hạt đó (khi chỉ 1 cỡ đạt ≥ 5 % thì `td_tong = td[k]`)
- 🟩 > B30 ≤ 15 · ≤ B30 ≤ 35

### B4. Độ hao mòn Los Angeles (TCVN 7572-12)
- 🟩 Bảng cấp phối thử A/B/C/D: cỡ sàng, khối lượng yêu cầu, số bi (A 12, B 11, C 8, D 6), số vòng 500
- 🟨 Loại cấp phối thử chọn; khối lượng mẫu ban đầu `m0`; khối lượng còn lại trên sàng 1,7 mm `m1`
- ⚙️ `LA = (m0 − m1) / m0 × 100`
- 🟩 ≤ 50 (theo mục đích sử dụng – cấu hình)

### B5. Hàm lượng ion Cl⁻ tan trong axit (TCVN 7572-15)
- 🟨 Khối lượng mẫu `m` (g), thể tích AgNO₃ `V1` (ml), nồng độ `N1`, thể tích NH₄SCN `V2`, nồng độ `N2`
- ⚙️ `Cl = 0,0355 × (V1×N1 − V2×N2) / m × 100`
- 🟩 BT ứng suất trước / BTCT ≤ 0,01 · BT thường, vữa ≤ 0,05

### B6. Khả năng phản ứng kiềm – silic (TCVN 7572-14, phương pháp hóa)
- 🟨 3 lần: khối lượng chén + SiO₂ `g1`, chén + tạp chất `g2`; thể tích HCl `V2`, `V3`, nồng độ `C`
- ⚙️ `Sc[j] = 3330 × (g1[j] − g2[j])` · `Rc[j] = (20 × C / 20) × (V3[j] − V2[j]) × 1000` · lấy trung bình
- ⚙️ **Kết luận tự động** theo biểu đồ Sc–Rc của tiêu chuẩn (vùng vô hại / có hại / tiềm ẩn) → 🟩 cấu hình đường ranh giới dạng bảng điểm
- *(Hiện Excel gõ cứng "Trong vùng CL vô hại" ⚠️L8)*

### B7. Độ nén dập trong xi lanh ở trạng thái bão hòa (TCVN 7572-11) + Mác đá
- 🟩 Đường kính xi lanh 75 mm (hoặc 150), tải trọng 50 kN (theo cỡ hạt), sàng kiểm tra 1,25 mm (theo cỡ hạt)
- 🟨 Khối lượng mẫu `m1`, khối lượng còn lại trên sàng `m2`
- ⚙️ `Nd = (m1 − m2) / m1 × 100`
- ⚙️ `mac_da = TRA_KHOANG(bang_mac_da[loai_da_goc], Nd)` – 🟩 Bảng 6 TCVN 7570
- Sỏi: 🟩 mức yêu cầu theo cấp BT (> B25 < 8; B15–B25 < 12; < B15 < 16; sỏi dăm < 10 / < 14 / < 18)

### 🧪 Ca kiểm tra cốt liệu lớn
| Mẫu (Excel) | Đầu vào | Kết quả mong đợi |
|---|---|---|
| Đá 5-10 (sheet 10.10, STT 62) – sàng | 216 / 2957 / 158 g | Tích lũy 6,48 / 95,26 / 100 % |
| — bùn bụi sét | M1: 642 g → 636,29 g; M2: 708 g → 701,27 g | 0,89 / 0,95 → TB 0,92 % |
| — thoi dẹt | G = 304, H = 39 | 12,83 % |
| — Los Angeles (D) | 5040 → 4483 g | 11,05 % |
| — Cl⁻ | m 5; V1 20; N 0,1; V2 19,86 | 0,00994 % |
| — nén dập | 429 → 375 g | 12,59 % |
| Đá 5-20 (sheet 10.10) – sàng | 251 / 2941 / 2882 / 201 g | 4,00 / 50,87 / 96,80 / 100 % |
| — kết quả khác | | LA 14,47 %; thoi dẹt 12,96 %; nén dập 11,38 %; bùn 1,25 % (đạt cho B15–B30, **không đạt** cho > B30) |

---

## C. CỐT LIỆU MỊN (cát tự nhiên, cát nghiền) – TCVN 7572, đánh giá TCVN 9205:2012 / TCVN 7570 / QCVN 16

**🟦 Thuộc tính:** Loại (cát tự nhiên / cát nghiền) · Phân loại (thô / mịn) · Mục đích (bê tông / vữa) · Cấp BT dự kiến.

### C1. Thành phần hạt + Mô đun độ lớn (TCVN 7572-2)
- 🟩 Sàng: 5 · 2,5 · 1,25 · 0,63 · 0,315 · 0,14 mm · < 0,14
- 🟩 Bao cấp phối (sót tích lũy %) theo loại – ví dụ cát nghiền thô: 2,5 → 0–25; 1,25 → 15–50; 0,63 → 35–70; 0,315 → 65–90; 0,14 → 80–95. Cát mịn: 0–15; 5–35; 10–65; 65–85 (theo file)
- 🟨 Lượng sót từng sàng (g)
- ⚙️ `sot_pt`, `tich_luy` như B1 · `Mk = (A2,5 + A1,25 + A0,63 + A0,315 + A0,14) / 100` · `lot_140 = sot_pt[<0,14]`
- 🟩 Hạt lọt sàng 140 µm: cát nghiền thô ≤ 16 %, cát mịn ≤ 25 % (theo file – đối chiếu TCVN 9205)

### C2. Hàm lượng bùn bụi sét / hạt sét / sét cục (TCVN 7572-8)
- Như B2; 🟩 mức theo cấp BT/vữa (> B30 ≤ 1,5; ≤ B30 ≤ 3,0; vữa ≤ 10 – theo file; hạt sét ≤ 2)
- Sét cục: 🟨 kết quả dạng chọn/định lượng; 🟩 > B30 "không được có"; ≤ B30 ≤ 0,25 %; vữa ≤ 0,5 %

### C3. Tạp chất hữu cơ (TCVN 7572-9)
- 🟨 Chọn: "Nhạt hơn màu chuẩn" / "Bằng màu chuẩn" / "Thẫm hơn màu chuẩn" · 🟩 "Không thẫm hơn màu chuẩn"

### C4. Cl⁻, C5. Phản ứng kiềm – như B5, B6

### 🧪 Ca kiểm tra cốt liệu mịn
| Mẫu | Lượng sót (g): 5 / 2,5 / 1,25 / 0,63 / 0,315 / 0,14 / <0,14 | Kết quả mong đợi |
|---|---|---|
| Cát nghiền mịn (STT 3, 12953.26) | 0 / 0 / 12,25 / 187,25 / 255,84 / 315,25 / 225,25 (tổng 995,84) | Lọt 140 µm = 22,62 %; Mk = 1,44 |
| Cát nghiền thô (STT 5, 18012.26) | 0 / 218 / 1497 / 2969 / 3270 / 1007 / 620 (tổng 9581) | Lọt 140 µm = 6,47 %; Mk = 2,46; hạt sét 0,84; Cl⁻ 0,014 |

---

## D. GẠCH XÂY ĐẤT SÉT NUNG – TCVN 6355-2,3,4:2009; đánh giá QCVN 16:2023/BXD

**🟦 Thuộc tính:** Kiểu (đặc / rỗng) · Số lỗ · Kích thước danh nghĩa D×R×C (mm) · Mác (M35, M50, M75, M100, M125, M150, M200…) · Số chứng nhận.
**Tên mẫu:** giữ nguyên văn khách khai; mẫu gợi ý "Gạch đất sét nung, {kiểu} {số lỗ} lỗ, kích thước {D}×{R}×{C} (mm), {Mác}" chỉ dùng để **kiểm tra mâu thuẫn** (ví dụ tên ghi M75 nhưng mác chọn M50).
**Số mẫu:** 5 nén · 5 uốn · 5 hút nước (hoặc dùng 5 nửa viên sau nén) · 2 dự phòng · 3 lưu → đề nghị nhận 20 viên (Tài liệu 03 mục 4.3).

### D1. Cường độ chịu nén (TCVN 6355-2:2009) ⚠️L17
- 🟩 Số viên: 5 (nguyên viên; gạch rỗng 4 lỗ/phi tiêu chuẩn: 5 nửa viên) · Lớp làm phẳng: hồ/vữa xi măng TCVN 6260 đạt ≥ 16 MPa ở 3 ngày → **công đoạn chờ lớp làm phẳng** (thời gian QLKT khai theo bản gốc)
- 🟨 Mỗi viên: kích thước **hai mặt ép** `a1,b1` và `a2,b2` (mm), lực phá hủy `P[i]` (kN)
- ⚙️ `S[i] = (a1[i]×b1[i] + a2[i]×b2[i]) / 2` · `R[i] = P[i] × 1000 / S[i]` (MPa)
- ⚙️ **Loại mẫu lệch**: 1 viên lệch > 35 % so với TB 5 viên → loại, lấy TB 4 viên còn lại; ≥ 2 viên lệch → **thử lại** bằng mẫu khác (dùng viên dự phòng)
- ⚙️ `R_tb` làm tròn **0,1 MPa** · `R_min = NHO_NHAT(R_hop_le)`
- 🟩 Bảng theo mác (từ file): Mác 5 → TB ≥ 5 / min ≥ 3,5 · 7,5 → 7,5 / 5 · 10 → 10 / 7,5 · 12,5 → 12,5 / 10 · 15 → 15 / 12,5 · 20 → 20 / 15

### D2. Cường độ chịu uốn (TCVN 6355-3)
- 🟨 Mỗi viên: rộng `b`, cao `h` (mm), khoảng cách gối `L` (mm, mặc định 150 hoặc theo chiều dài – 🟩 quy định 150–200), lực `P` (kN)
- ⚙️ `Ru[i] = 3 × P[i] × L / (2 × b[i] × h[i]²) × 1000` · TB, min
- 🟩 Theo mác: 5 → 1,6/0,8 · 7,5 → 1,8/0,9 · 10 → 2,2/1,1 · 12,5 → 2,5/1,2 · 15 → 2,8/1,4 · 20 → 3,4/1,7
- ⚙️ Cảnh báo tự động: "Chiều dài mẫu không phù hợp để thử theo TCVN 6355-3" khi L ngoài 150–200 mm (đang ghi tay trong file)

### D3. Độ hút nước (TCVN 6355-4:2009) ✅L1 đã chốt theo tiêu chuẩn
- 🟩 Công đoạn: **sấy 105–110 °C** đến khối lượng không đổi (thường ≥ 24 h; 2 lần cân cách ≥ 3 h, chênh ≤ 0,2 %) → để nguội → **ngâm nước 27 ± 2 °C, 24 h** (mực nước cao hơn mẫu ≥ 20 mm) → lau mặt bằng khăn ẩm, cân trong ≤ 3 phút. Cân chính xác 1 g
- 🟨 Mỗi viên: `m0` = khối lượng mẫu sau khi sấy khô, `m1` = khối lượng mẫu sau khi ngâm nước (g) *(Excel ghi nhầm tiêu đề "khối lượng mẫu bão hòa")*
- ⚙️ `X[i] = (m1[i] − m0[i]) / m0[i] × 100` — **chia khối lượng mẫu khô** (TCVN 6355-4 mục 2, 6) · `X_tb` = TB 5 mẫu, **chính xác 0,1 %**
- 🟩 TB ≤ 16 % (theo file – đối chiếu QCVN)

### 🧪 Ca kiểm tra gạch đất sét (sheet "67", 18901.26)
| Chỉ tiêu | Đầu vào | Mong đợi |
|---|---|---|
| Nén | a×b (Excel chỉ có 1 mặt → ca kiểm tra nhập mặt 2 = mặt 1): 105×95, 106×94, 103×94, 103×95, 105×93; P: 78,96 / 83,21 / 74,02 / 89,88 / 74,81 kN | R: 7,92 / 8,35 / 7,65 / 9,19 / 7,66 · không viên nào lệch > 35 % · **TB 8,2 MPa** (đầy đủ 8,15) · min 7,65 |
| Uốn | b×h: 95×55, 94×55, 96×54, 94×56, 94×55; L 150; P: 2,88 / 2,74 / 2,06 / 3,18 / 3,33 | **TB 2,23** |
| Hút nước | m1/m0: 2100/1903, 2115/1912, 2088/1899, 2130/1926, 2132/1926 | **Theo TCVN 6355-4: 10,4 %** (Excel cũ ra 9,5 % do chia khối lượng sau ngâm) |
| Kết luận | Mác ghi trong sheet = 10 | TB 8,15 < 10 → **Không đạt** nếu mác 10 ⚠️L13 |

---

## E. GẠCH BÊ TÔNG – TCVN 6477:2016 (gạch tự chèn: TCVN 6476); QCVN 16

**🟦 Thuộc tính:** Kiểu (đặc / rỗng / block / tự chèn) · Số lỗ · Kích thước D×R×C · Mác (3,5 / 5 / 7,5 / 10 / 12,5 / 15 / 20) · Xây có trát / không trát · Loại mặt thấm (1: 0,0045 m² / 2: 0,018 m²).

### E1. Khuyết tật ngoại quan
- 🟨 5 viên × 5 tiêu chí: độ cong vênh (mm), số vết sứt góc 5–10 mm, vết sứt > 10 mm, vết nứt ≤ 20 mm, vết nứt > 20 mm (số hoặc "Không có")
- 🟩 Cong vênh ≤ 3 · sứt nhỏ ≤ 2 · sứt lớn: không cho phép · nứt ≤ 20 mm: ≤ 1 · nứt > 20 mm: không cho phép

### E2. Độ rỗng ⚠️L15
- 🟨 Kích thước viên đo (cm) · khối lượng thể tích xốp của cát `ρ` (g/cm³) · khối lượng cát lấp lỗ rỗng `mc[j]` (3 viên)
- ⚙️ `V_vien = D × R × C` (từ kích thước **đo**) · `rong[j] = (mc[j] / ρ) / V_vien × 100` · TB
- 🟩 ≤ 65 %

### E3. Cường độ chịu nén có hệ số hình dạng ⚠️L14
- 🟩 **Bảng hệ số hình dạng K** (TCVN 6477 Phụ lục A) – 2 chiều: chiều cao mẫu (40, 50, 65, 100, 150, 200, 250, 300 mm) × chiều rộng (50, 100, 150, 200, ≥250 mm):
  | Cao \ Rộng | 50 | 100 | 150 | 200 | ≥250 |
  |---|---|---|---|---|---|
  | 40 | 0,80 | 0,70 | – | – | – |
  | 50 | 0,85 | 0,75 | 0,70 | – | – |
  | 65 | 0,95 | 0,85 | 0,75 | 0,70 | 0,65 |
  | 100 | 1,15 | 1,00 | 0,90 | 0,80 | 0,75 |
  | 150 | 1,30 | 1,20 | 1,10 | 1,00 | 0,95 |
  | 200 | 1,45 | 1,35 | 1,25 | 1,15 | 1,10 |
  | 250 | 1,55 | 1,45 | 1,35 | 1,25 | 1,15 |
  *(lấy từ file; QL kỹ thuật đối chiếu văn bản gốc)*
- ⚙️ `K = NOI_SUY_2D(bang_K, cao, rong)` – nội suy tuyến tính cả hai chiều
- 🟨 3 viên: dài, rộng (mm), lực phá hủy (kN)
- ⚙️ `R[i] = P[i] / (a[i] × b[i]) × K × 1000` · TB, min
- 🟩 Theo mác: 3,5 → 3,5/3,1 · 5 → 5/4,5 · 7,5 → 7,5/6,7 · 10 → 10/9 · 12,5 → 12,5/11,2 · 15 → 15/13,5 · 20 → 20/18

### E4. Độ thấm nước
- 🟨 3 viên: thể tích nước thấm `V` (ml), thời gian `t` (h, mặc định 2)
- 🟩 Diện tích mặt thấm theo loại: 0,0045 / 0,018 m²
- ⚙️ `T[i] = V[i] / (A × t) / 1000` (L/m².h) · TB
- 🟩 Xây có trát: TB ≤ 16 L/m².h (không trát: theo bảng)

### E5. Độ hút nước (TCVN 6355-4)
- Như D3 (chia khối lượng khô) · 🟩 theo mác: 3,5–5 ≤ 14 %; 7,5–15 ≤ 12 %

### 🧪 Ca kiểm tra gạch bê tông (sheet "10", 11075.26 – rỗng 6 lỗ 200×135×95, mác 5)
| Chỉ tiêu | Đầu vào | Mong đợi |
|---|---|---|
| K | cao 95, rộng 135 | Excel dùng 0,78; nội suy đủ 2 chiều = 0,91 ⚠️L14 |
| Nén | 199×134 P184; 198×135 P210; 195×132 P215 | Với K 0,78: 5,38 / 6,13 / 6,52 → **TB 6,01**, min 5,38 · Với K 0,91: TB ≈ 7,01 |
| Độ rỗng | ρ 1,434; cát 498 / 385 / 374 g; V (Excel) 2394 cm³ | 14,51 / 11,21 / 10,89 → TB 12,21 % (V đúng 2436,75 cm³ cho kết quả khác ⚠️L15) |
| Thấm | V 89 / 102 / 100 ml; A 0,0045; t 2 | 9,89 / 11,33 / 11,11 → **TB 10,78** |
| Hút nước | 4710/4303; 4685/4288; 4832/4365 | 9,46 / 9,26 / 10,70 → **TB 9,81 %** |

---

## F. VỮA / KEO DÁN GẠCH – TCVN 7899-2:2008 (phương pháp), TCVN 7899-1:2008 (yêu cầu)

**🟦 Thuộc tính:** Loại (C1 / C2, có thêm F, T, E, S1/S2 nếu có) · Tỷ lệ nước trộn (lít/bao, kg bao) · Nhãn hiệu, ký hiệu.

### Chung cho F1–F4 (cường độ bám dính khi kéo)
- 🟩 Đường kính đầu kéo D = 50 mm → `A = PI × D² / 4 = 1963,5 mm²` ⚠️L4
- 🟨 10 mẫu: **lực kéo đứt** `F[i]` (N) + kiểu phá hoại (tùy chọn: AF-S, AF-T, CF-A, CF-S, CF-T, BT)
- ⚙️ `σ[i] = F[i] / A` (N/mm²) · **TCVN 7899-2** ✅L5: TB 10 mẫu → loại giá trị ngoài **±20 %** TB → còn ≥ 5 giá trị: tính TB mới; < 5: **thử lại** · `σ_tb` làm tròn 0,1 N/mm² · ghi kiểu phá hoại từng mẫu
- Điều kiện dưỡng hộ (in phiếu): F1 28 ngày tiêu chuẩn · F2 7 ngày tiêu chuẩn + 20 ngày ngâm nước · F3 14 ngày tiêu chuẩn + 14 ngày sấy 70 °C · F4 7 ngày + 21 ngày ngâm + 25 chu kỳ đóng băng–tan băng
- 🟩 C1: ≥ 0,5 N/mm² (cả 4) · C2: ≥ 1,0 N/mm² (cả 4) – theo file

### F5. Thời gian mở ✅L16 đã chốt
- 🟨 Các mốc thời gian đặt gạch (10, 15, 20, 25, 30 … phút) và cường độ bám dính tương ứng
- ⚙️ `thoi_gian_mo` = **khoảng thời gian lớn nhất mà cường độ bám dính khi kéo ≥ 0,5 N/mm²** (TCVN 7899-1/-2). Nếu mốc lớn nhất đã thử vẫn đạt → ghi "≥ {mốc lớn nhất} phút"
- 🟩 Thường ≥ 20 phút; loại F (đóng rắn nhanh) ≥ 10 phút; loại E (kéo dài) ≥ 30 phút

### Điều kiện môi trường bắt buộc: nhiệt độ (23 ± 2) °C… → 🟩 khai giới hạn; ghi số đo thực (đang in cứng "27 ± 2 °C; 65 ± 5 %")

### 🧪 Ca kiểm tra vữa keo (sheet input, 10515.26 – C2)
| Chỉ tiêu | Đầu vào (Excel đang nhập là N/mm²) | Mong đợi |
|---|---|---|
| F1 chuẩn | 1,548 1,683 1,925 1,547 1,812 1,976 1,734 1,861 1,948 1,705 | TB 1,774 (chưa loại ngoại lai) |
| F2 ngâm nước | 1,382 1,519 1,463 1,574 1,326 1,488 1,554 1,407 1,596 1,345 | TB 1,465 |
| F3 gia nhiệt | 1,283 1,417 1,156 1,369 1,224 1,438 1,327 1,192 1,408 1,256 | TB 1,307 |
| F4 đóng băng | 1,127 1,184 1,063 1,152 1,098 1,176 1,041 1,139 1,087 1,193 | TB 1,126 |
| F5 thời gian mở | 10′ 1,752 · 15′ 1,545 · 20′ 1,247 · 25′ 1,099 · 30′ 0,912 | **≥ 30 phút** (Excel cũ ghi 25) |
| Quy tắc ±20 % | F1–F4 ở trên | Không giá trị nào ngoài ±20 % → TB công bố: F1 1,8 · F2 1,5 · F3 1,3 · F4 1,1 N/mm² |

---

## G. ỐNG NHỰA HDPE GÂN XOẮN LUỒN CÁP – TCVN 8699:2011 (và TCVN 6145, 6147-1, 6149) ; PVC-U

**🟦 Thuộc tính:** Loại ống (HDPE gân xoắn / PVC-U) · Đường kính danh nghĩa (ví dụ 195) · Số lô · Màu yêu cầu.
*(Hiện mỗi mẫu 1 sheet, không có sheet nhập chung – chuyển sang phần mềm là cải thiện lớn nhất của nhóm này.)*

| # | Chỉ tiêu | 🟨 Nhập | ⚙️ Công thức / Kết luận | 🟩 Yêu cầu (theo file) |
|---|---|---|---|---|
| G1 | Màu sắc | Chọn màu | So danh sách | Cam hoặc trắng |
| G2 | Ngoại quan | Chọn/mô tả | So | Nhẵn, không vết xước |
| G3 | Đường kính ngoài | n lần đo (mm) | TB | theo DN (ví dụ 195) ± dung sai – 🟩 cấu hình |
| G4 | Độ dày thành | n lần đo | TB / min | ≥ 2,8 mm (DN195) |
| G5 | Bước ren | đo | TB | 45 (± dung sai) |
| G6 | Độ cao bước ren | đo | TB | 22 (± dung sai) |
| G7 | Tính uốn cong | Đạt/không, bán kính | — | theo TCVN 8699 |
| G8 | Độ bền nén | Lực (N), Đ.kính trước `d0`, sau `d1` | `bd = (d0 − d1)/d0 × 100` | ≤ 3,5 % |
| G9 | Nhiệt độ hóa mềm Vicat | Nhiệt độ (°C) – đọc từ máy | — | ≥ 76 °C |
| G10 | Điện áp đánh thủng 10 kV/mm 1 phút | Chọn: Không bị đánh thủng / Bị đánh thủng | — | Không bị đánh thủng |
| G11 | Hấp thụ nước 60 °C/5 h | Khối lượng trước/sau (g) | `(m1 − m0)/m0 × 100` | ≤ 5 % |
| G12 | Nén biến dạng 60 % – hồi phục sau 10 h | `d0`, `d2` | `hp = d2/d0 × 100` | ≥ 90 % |
| G13 | Thử cháy | Thời gian mồi (s), thời gian tắt (s) | — | Mồi 55 s; tắt ≤ 30 s |
| G14 | Bền màu trong dung dịch 60 °C/5 h | 4 dung dịch × Chọn: đổi/không đổi màu | — | Không đổi màu |
| G15 | Bền hóa chất 60 °C/5 h | 5 dung dịch × khối lượng trước/sau | `Δm %` | ± 0,5 % |
| G16 | Bền thủy tĩnh 80 °C (TCVN 6149) | Thời gian (h), áp suất | Đạt/không | theo bảng |
| — | Ngày thử | Ngày bắt đầu – kết thúc thực tế (đang = nhận + 17 cố định) | | |

### 🧪 Ca kiểm tra HDPE (sheet "25", lô 240470.01)
| Chỉ tiêu | Đầu vào | Mong đợi |
|---|---|---|
| G8 | d0 193,25; d1 187,47 | 2,99 % → Đạt (≤ 3,5) |
| G12 | d0 193,25; d2 182,5 | 94,44 % → Đạt (≥ 90) |
| G11 | — | 0,054 % → Đạt |

---

## H. DANH MỤC CHỈ TIÊU & ĐƠN GIÁ (từ "Don gia thi nghiem LAS-XD.xls")
- Dùng sheet **"Don gia chot"** làm chuẩn (ASIA xác nhận), nhập ~240 chỉ tiêu × 24 nhóm: **mã** (DA.xxxxx / TT.xxxxx / CQ.xxxxx / DB.xxxxx), tên, đơn vị tính (Mẫu / Tổ mẫu / Lần / Vị trí / Cấu kiện / Cọc / Mặt cắt / Tấn / Cấp phối), đơn giá, tiêu chuẩn thử (TCVN + AASHTO/ASTM), ghi chú ("Thỏa thuận", "Chưa bao gồm xe tải…").
- Các cột giá đối thủ (Viện VLXD, IBST, ITST, Vingroup, Minh Sơn, BTD) → lưu ở bảng **tham khảo giá thị trường** riêng (chỉ GĐ/Kinh doanh xem), không trộn vào danh mục.
- Chuẩn hóa lỗi đánh số (⚠️L11) khi nhập; chỉ tiêu nào chưa có biểu mẫu tính vẫn bán được (nhập kết quả dạng "đọc trực tiếp" cho tới khi cấu hình biểu mẫu).

## I. MẪU IN THEO NHÓM
| Nhóm | Phiếu kết quả | Phụ lục | Biên bản thử nghiệm |
|---|---|---|---|
| Cốt liệu lớn | Bảng chỉ tiêu + mác đá | Bảng phân tích thành phần hạt | Chi tiết 6 phép thử + chữ ký khách hàng |
| Cốt liệu mịn | Bảng chỉ tiêu + mô đun | Bảng cấp phối hạt | Chi tiết |
| Gạch xây | Nén / uốn / hút nước từng viên + TB + mức quy định | — | (đang gộp trong phiếu) |
| Gạch BT | Khuyết tật / độ rỗng / nén / thấm / hút nước | — | |
| Vữa keo | 5 nhóm bảng 10 mẫu | — | Sheet input hiện tại |
| Ống HDPE | Bảng 14–16 chỉ tiêu | — | |

*Tất cả dùng chung khối tiêu đề, thông tin mẫu, chữ ký, điều khoản – chỉ khác khối bảng kết quả, nên thêm nhóm mới không phải vẽ lại phiếu từ đầu.*
