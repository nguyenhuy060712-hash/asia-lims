# PHẦN MỀM QUẢN LÝ PHÒNG THÍ NGHIỆM – CÔNG TY ASIA
## Tài liệu 01: Phân tích hiện trạng & Đề xuất phương án thiết kế

*Ngày lập: 26/11/2026 · Giai đoạn: Nghiên cứu – Phân tích (chưa code)*

---

## 1. Tài liệu đã nghiên cứu

Thư mục `Cac Ban thu nghiem/` có 7 file Excel:

| File | Nội dung | Ghi chú |
|---|---|---|
| Don gia thi nghiem LAS-XD.xls | Bảng đơn giá ~240 phép thử, chia 24 nhóm vật liệu; 3 phiên bản (01/01/26, 15/04/26, "chốt") | Có cột so sánh giá với 6 đơn vị khác (Viện VLXD, IBST-LAS03, ITST, Vingroup, Minh Sơn, BTD) |
| cốt liệu lớn.xlsm | Thử nghiệm đá dăm, sỏi (5-10, 5-20, 10-40, 20-70) | 1 sheet nhập liệu + cặp sheet "Biên bản" + "Kết quả" cho mỗi mẫu, ~30 sheet ẩn |
| cốt liệu mịn.xls | Thử nghiệm cát | |
| gạch xây.xlsx | Gạch đất sét nung (nén, uốn, hút nước) | ~35 sheet ẩn |
| KQTN GẠCH BÊ TÔNG.xlsx | Gạch bê tông, gạch tự chèn | ~43 sheet ẩn |
| VỮA KEO.xlsm | Vữa/keo dán gạch | input → output |
| ống HDPEx.xlsx | Ống nhựa HDPE luồn cáp ngầm | mỗi mẫu 1 sheet (14→25) |

## 2. Hiểu về ASIA

- **Tên:** Công ty CP Xây dựng và Kiểm định Chất lượng Công trình (ASIA), có phòng thí nghiệm chuyên ngành xây dựng (LAS-XD).
- **Khách hàng chính:** các **tổ chức chứng nhận hợp quy** (GreenCert, Chứng nhận Quốc tế ICB…) gửi mẫu vật liệu để thử theo **QCVN 16:2023/BXD**; ngoài ra có doanh nghiệp gửi mẫu trực tiếp (ví dụ Đại Thành Holding). Số phiếu dạng `18901.26/VLXD.ASIA-GREENCERT`, hợp đồng dạng `01/2026/HĐLK.ASIA-ICB`.
- **Dịch vụ:** thử nghiệm tại phòng (xi măng, cát, đá, bê tông, vữa, nước, đất, phụ gia, gạch các loại, thép, vải địa, nhựa đường, bê tông nhựa…) và **thử nghiệm hiện trường** (độ chặt, siêu âm, súng bật nẩy, thử cọc PIT/PDA, điện trở nối đất…).
- **Bộ máy ký phiếu:** Thử nghiệm viên → Trưởng phòng → Giám đốc (3 chữ ký trên mỗi phiếu kết quả).

## 3. Quy trình làm việc hiện tại (suy ra từ file)

```
Khách gửi mẫu + Biên bản giao mẫu + Tem niêm phong
        │
        ▼
① Nhập 1 dòng vào sheet "import / Nhập thông tin" của file vật liệu tương ứng
   (STT, ngày nhận, ngày trả, khách hàng, địa chỉ, tên mẫu, nguồn gốc, nơi lấy mẫu,
    số tem, số biên bản, số phiếu yêu cầu, SỐ ĐO THÔ, tên thử nghiệm viên, giám đốc)
        │
        ▼
② Copy 1 cặp sheet "Biên bản thử nghiệm" + "Kết quả thử nghiệm", gõ STT → Excel tự kéo
   thông tin bằng VLOOKUP, tính kết quả, so với mức yêu cầu của tiêu chuẩn
        │
        ▼
③ In Biên bản thử nghiệm (số liệu gốc) + Phiếu kết quả (+ phụ lục) → ký 3 cấp → trả khách
        │
        ▼
④ Báo giá: tra bảng đơn giá (gõ mã TT → ra tên phép thử, đơn giá, thành tiền)
```

## 4. Các vấn đề phát hiện

### 4.1. Vấn đề vận hành
1. **Mỗi loại vật liệu là một file riêng, mỗi mẫu là một sheet copy** → file phình to (gạch bê tông có 43 sheet ẩn), dễ lỗi `#REF!` (đã gặp trong file HDPE, gạch), có cả liên kết sang file khác đã mất.
2. **Thông tin khách hàng gõ lại nhiều lần** ở nhiều file → dễ sai chính tả, không thống kê được theo khách hàng.
3. **Không có nơi theo dõi tổng thể**: mẫu nào đang thử, ai làm, sắp trễ hạn chưa, đã ký chưa, đã thu tiền chưa.
4. **Ngày trả kết quả tính cứng** (= ngày nhận + 5), ngày thử nghiệm = ngày nhận mẫu.
5. **Bảng đơn giá có nhiều phiên bản**, đánh số lẫn lộn (có dòng 42, 13.1, 14.1 nằm sai nhóm) → khó dùng làm danh mục chuẩn.
6. **Không tra cứu lại được** nhanh theo số phiếu, khách hàng, sản phẩm, thời gian.

### 4.2. ⚠️ Rủi ro tuân thủ (quan trọng – cần trao đổi khéo với ASIA)
Phòng thí nghiệm LAS-XD / ISO/IEC 17025 yêu cầu **số liệu gốc phải là số đo thật và truy vết được**. Trong file hiện có một số điểm sẽ bị đánh giá viên bắt lỗi:
- **Nhiệt độ, độ ẩm phòng thí nghiệm được sinh ngẫu nhiên** bằng công thức `RAND()` (file ống HDPE) thay vì ghi số đo thực.
- **Hàm lượng bùn bụi sét nhập thẳng kết quả %**, rồi tính *ngược* ra khối lượng mẫu sau rửa (file cốt liệu lớn) – đúng ra phải cân khối lượng trước, tính ra %.
- **Một số kết luận gõ cứng** (ví dụ "Trong vùng cốt liệu vô hại") thay vì tính từ số liệu.
- **Không có lịch sử chỉnh sửa**: sau khi in, ai sửa số liệu cũng không ai biết.

➡️ Phần mềm mới nên **làm đúng chiều: nhập số đo → máy tự tính → tự kết luận**, ghi lại mọi chỉnh sửa, và **khóa phiếu sau khi ký**. Đây vừa là giá trị lớn cho ASIA (an toàn khi bị thanh tra/đánh giá lại), vừa là điểm bán hàng.
> Khuyến nghị: nhờ người am hiểu ISO/IEC 17025 và quy định LAS-XD hiện hành rà soát yêu cầu này trước khi ra mắt.

## 5. Ý tưởng thiết kế cốt lõi

### 5.1. Một chỗ duy nhất cho mọi dữ liệu
Thay 7+ file Excel bằng **một hệ thống chung**: khách hàng, phiếu yêu cầu, mẫu, kết quả… nhập 1 lần, dùng mọi nơi.

### 5.2. "Phép thử là cấu hình, không phải code" (ý quan trọng nhất)
Mỗi phép thử (ví dụ *Cường độ nén gạch – TCVN 6355-2*) được mô tả bằng một **mẫu biểu**:
- Các ô cần nhập (kích thước, lực phá hủy của 5 viên…)
- Công thức tính (cường độ = lực / diện tích; trung bình 5 mẫu…)
- Mức yêu cầu theo tiêu chuẩn (theo mác gạch: M7.5 → TB ≥ 7,5, nhỏ nhất ≥ 5…)
- Đơn vị, tiêu chuẩn, đơn giá, thời gian thực hiện

➡️ Thêm vật liệu mới / sửa tiêu chuẩn **không cần lập trình lại**, nhân viên kỹ thuật tự khai báo. Các file Excel hiện có chính là "nguyên liệu" để chuyển thành các mẫu biểu này.

### 5.3. Dữ liệu tối giản (theo cách AI dễ hiểu)

| Đối tượng | Ý nghĩa |
|---|---|
| **Khách hàng** | Tổ chức chứng nhận / doanh nghiệp, địa chỉ, mã viết tắt (GREENCERT, ICB…) |
| **Phiếu yêu cầu** | Số phiếu, khách hàng, ngày nhận, hạn trả, biên bản giao mẫu |
| **Mẫu** | Tên mẫu, sản phẩm, nguồn gốc, nơi lấy mẫu, số tem, ảnh mẫu |
| **Danh mục phép thử** | Mẫu biểu (mục 5.2) + đơn giá + tiêu chuẩn |
| **Chỉ định thử** | Mẫu X cần làm những phép thử nào, giao cho ai, trạng thái |
| **Số liệu & kết quả** | Số đo thô, kết quả tính, đạt/không đạt, điều kiện môi trường, lịch sử sửa |
| **Phiếu kết quả** | Bản PDF đã ký, mã QR tra cứu, phiên bản |
| **Người dùng** | Thử nghiệm viên, trưởng phòng, giám đốc, kế toán, tiếp nhận |

### 5.4. Tận dụng AI (đúng tinh thần "ít ô nhập")
- **Chụp/tải Biên bản giao mẫu, phiếu yêu cầu** → AI tự đọc và điền khách hàng, tên mẫu, nguồn gốc, số tem.
- **Gõ tên sản phẩm** (ví dụ "Gạch đất sét nung 6 lỗ M50") → AI gợi ý các phép thử bắt buộc theo QCVN 16:2023 và báo giá luôn.
- **Cảnh báo số liệu bất thường** (giá trị lệch quá xa so với các viên còn lại, hoặc lệch so với lịch sử).
- **Trợ lý hỏi đáp** tiêu chuẩn, tra cứu kết quả cũ bằng câu hỏi tự nhiên.

## 6. Phạm vi chức năng – chia giai đoạn

**Giai đoạn 1 – Lõi phòng thí nghiệm (ưu tiên)**
1. Danh mục: khách hàng, phép thử & đơn giá, nhân sự
2. Tiếp nhận mẫu: tạo phiếu yêu cầu, mã mẫu, in tem QR
3. Giao việc & theo dõi tiến độ (bảng trạng thái, cảnh báo sắp trễ hạn)
4. Nhập số liệu theo mẫu biểu → tự tính, tự kết luận
5. In Biên bản thử nghiệm + Phiếu kết quả (PDF, giữ đúng bố cục hiện tại của ASIA)
6. Duyệt 3 cấp (TNV → TP → GĐ), khóa phiếu, lưu lịch sử
7. Tra cứu, xuất Excel

*Làm thử trước với 2 nhóm: **Gạch xây** và **Cốt liệu lớn** (có đủ dữ liệu mẫu).*

**Giai đoạn 2 – Kinh doanh & quản trị**
- Báo giá, hợp đồng, công nợ, xuất hóa đơn
- Quản lý thiết bị (hạn hiệu chuẩn), điều kiện môi trường thực
- Cổng cho khách hàng: tra cứu/tải kết quả bằng QR
- Báo cáo: sản lượng theo khách hàng, theo nhóm vật liệu, theo nhân viên

**Giai đoạn 3 – AI**
- Các tính năng ở mục 5.4

## 7. Phương án công nghệ (định hướng)

| Phương án | Ưu | Nhược |
|---|---|---|
| **A. Web app tự xây** (chạy trên trình duyệt, dữ liệu trên máy chủ đám mây) | Đúng nghiệp vụ ASIA, sở hữu hoàn toàn, gắn AI sâu, có thể bán lại cho PTN khác | Cần thời gian xây dựng (GĐ1 ước 2–3 tháng) |
| B. Công cụ low-code (Google Sheets + AppSheet, Odoo…) | Nhanh, rẻ lúc đầu | Khó làm mẫu biểu tính toán phức tạp, khó in phiếu đúng mẫu, khó mở rộng |
| C. Mua phần mềm quản lý PTN có sẵn trên thị trường | Dùng được ngay | Ít tùy biến, phí hằng năm, thường chưa có AI, dữ liệu phụ thuộc nhà cung cấp |

**Khuyến nghị: Phương án A**, xây theo nguyên tắc "phép thử là cấu hình" để mở rộng không giới hạn.
> Công nghệ cụ thể (ngôn ngữ, cơ sở dữ liệu, mô hình AI, chữ ký số) **sẽ được tra cứu từ nguồn chính thức mới nhất tại thời điểm bắt đầu code**, không chốt sẵn từ bây giờ.

## 8. Câu hỏi cần hỏi ASIA

1. Có bao nhiêu người sẽ dùng? Vai trò từng người (tiếp nhận, thử nghiệm viên, trưởng phòng, giám đốc, kế toán)?
2. Mỗi tháng nhận khoảng bao nhiêu mẫu / bao nhiêu phiếu kết quả?
3. Có bao nhiêu nhóm vật liệu đang làm thường xuyên? Có thêm file Excel nào ngoài 7 file đã gửi (thép, bê tông, nhựa đường, hiện trường…)?
4. Mẫu phiếu kết quả: có mẫu chuẩn bắt buộc (logo, mã LAS-XD, số hiệu biểu mẫu ISO) không? Xin bản PDF/Word phiếu đã ký thật.
5. Có cần **chữ ký số** trên phiếu kết quả không, hay vẫn in ra ký tay?
6. Khách hàng (GreenCert, ICB…) gửi yêu cầu bằng cách nào? Có cần kết nối/gửi kết quả tự động cho họ không?
7. Hiện quản lý báo giá, hợp đồng, công nợ bằng gì?
8. Muốn dùng trên máy tính, điện thoại hay cả hai? Có cần chạy khi mất mạng không?
9. Muốn lưu dữ liệu trên đám mây hay máy chủ đặt tại công ty?
10. Dữ liệu cũ (các file Excel năm trước) có cần chuyển vào hệ thống mới không?
11. Ngân sách và thời hạn mong muốn?

## 9. Bước tiếp theo đề xuất

1. Gửi danh sách câu hỏi mục 8 cho ASIA; xin thêm file của các nhóm vật liệu còn thiếu + mẫu phiếu đã ký.
2. Lập **Tài liệu 02 – Thiết kế chi tiết**: luồng màn hình, danh mục phép thử chuẩn hóa (từ bảng đơn giá), mẫu biểu cho Gạch xây & Cốt liệu lớn.
3. Làm **bản demo giao diện** (bấm thử được, chưa có dữ liệu thật) để ASIA góp ý.
4. Chốt công nghệ (tra nguồn mới nhất) → chờ lệnh **Code**.
