# Tài liệu 09 – THIẾT KẾ LẠI TRẢI NGHIỆM PHẦN THÍ NGHIỆM (bản 2)
*27/11/2026 – đề xuất để Giám đốc duyệt, **chưa code**. Bản 2 phân tích sâu bài toán “một phiếu – nhiều chỉ tiêu – mỗi chỉ tiêu một tiến độ” và mọi tình huống có thể làm tắc việc, dựa trên số liệu cấu hình thật và mã nguồn hiện tại.*

---

## 0. TÓM TẮT CHO GIÁM ĐỐC (đọc 2 phút)

1. **Đơn vị công việc thật là “một chỉ tiêu của một mẫu”** (gọi tắt là **việc**), không phải phiếu, cũng không phải mẫu. Một phiếu keo dán gạch có việc xong trong 1 giờ (thời gian mở) và việc mất 28–30 ngày (bám dính F1–F4). Vì vậy: **mỗi việc có thanh tiến trình riêng**, mẫu và phiếu chỉ **tổng hợp** tiến độ (ví dụ “7/9 việc xong, dự kiến xong hết 26/12”).
2. Phần mềm hiện tại **đang gộp theo mẫu ở hai chỗ quan trọng** – soát xét và phát hành phiếu – nên sẽ tắc: chỉ tiêu xong rồi phải chờ chỉ tiêu chậm nhất mới được kiểm, mới được phát hành. Tìm thấy **9 điểm tắc** trong mã hiện tại (mục 2).
3. Đề xuất: **kiểm từng việc ngay khi xong**, **phát hành được từng phần** (phiếu từng phần + phiếu bổ sung, có QR liên kết), thêm trạng thái **“Tạm dừng – chờ …”** cho việc bị kẹt vì lý do bên ngoài (chờ khách gửi thêm mẫu, máy hỏng, chờ thầu phụ) để không bị tính trễ oan và luôn có người chịu trách nhiệm gỡ.
4. Giao diện: **trang phiếu = bàn làm việc** (thanh tiến trình tổng + ma trận mẫu × chỉ tiêu), **bảng công việc kanban theo việc**, **“Việc của tôi” gom theo phép thử** để thử nhiều mẫu của nhiều phiếu cùng lúc.
5. Cần Giám đốc quyết **8 điểm** (mục 12) trước khi code. Ước tính **≈ 14 ngày công**, chia 6 giai đoạn, giai đoạn nào xong dùng thử được ngay.

---

## 1. HIỂU ĐÚNG BÀI TOÁN – SỐ LIỆU THẬT

### 1.1. Ba tầng dữ liệu (đã có trong phần mềm, chỉ đổi cách hiện)
```
PHIẾU YÊU CẦU (khách, ngày nhận, hạn trả, tiền)
 └─ MẪU (mã M26-…, thuộc tính, số lượng nhận)          ← phiếu kết quả hiện in theo mẫu
     └─ VIỆC = một chỉ tiêu của mẫu (nén, uốn, hút nước…) ← đơn vị tiến độ thật
         ├─ Lần thử 1, 2 (thử lại dùng mẫu dự phòng)
         └─ Công đoạn: chuẩn bị (sấy/ngâm/dưỡng hộ) → thử
```

### 1.2. Thời gian thực hiện từng việc (đọc từ cấu hình đang dùng)
| Nhóm | Việc nhanh (≤ 1 ngày) | Việc chậm | Chênh lệch trong cùng một phiếu |
|---|---|---|---|
| Gạch đất sét nung | kích thước, khuyết tật | nén, uốn: 3 ngày (ngâm/dưỡng) · hút nước: 2 ngày (sấy + ngâm) | 0 → 3 ngày |
| Gạch bê tông | kích thước, độ rỗng, thấm (3 giờ) | nén 1 ngày · hút nước 2 ngày | 0 → 2 ngày |
| Cốt liệu lớn | nén dập, thoi dẹt, Cl⁻, kiềm | thành phần hạt 1 ngày · bùn bụi sét 2 ngày | 0 → 2 ngày |
| Cốt liệu mịn | bùn, Cl⁻, kiềm | thành phần hạt 1 ngày · tạp chất hữu cơ 1 ngày | 0 → 1 ngày |
| **Keo dán gạch** | **thời gian mở: vài giờ** | **bám dính F1 28 · F2 27 · F3 29 · F4 30 ngày** | **0 → 30 ngày** |
| Ống HDPE | kích thước, màu, Vicat, cháy… | hồi phục 11 giờ · hấp thụ nước 5 giờ · **thủy tĩnh 100–165 giờ (cấu hình chưa khai công đoạn – cần QLKT bổ sung)** | 0 → 7 ngày |
| Thuê thầu phụ (mọi nhóm) | – | phụ thuộc thầu phụ, thường 5–15 ngày | không kiểm soát được |

**Hệ quả:** nếu chờ “cả mẫu xong mới kiểm, mới phát hành” thì phiếu keo dán gạch treo 1 tháng, khách không nhận được kết quả thời gian mở dù đã có từ ngày đầu; kết quả đã nhập 30 ngày mới có người kiểm – khi đó người thử đã quên chi tiết.

---

## 2. CHÍN ĐIỂM TẮC TRONG PHẦN MỀM HIỆN TẠI (rà mã nguồn)

| # | Chỗ tắc | Vị trí mã | Tình huống thật | Hậu quả |
|---|---|---|---|---|
| T1 | **Soát xét theo cả mẫu**: chỉ soát xét khi mẫu ở trạng thái “chờ soát xét” = mọi việc đã nhập | `report-core.ts` `acceptReview` dòng 58–60 | Keo: thời gian mở nhập ngày 1, F1 nhập ngày 28 | Kết quả ngày 1 chờ 27 ngày mới được kiểm |
| T2 | **Bốn mắt tính theo cả mẫu**: người soát xét đã nhập **bất kỳ** việc nào của mẫu thì không được soát xét **cả mẫu** | `acceptReview` dòng 62–63 | Trưởng phòng tự thử 1 chỉ tiêu cho kịp, 4 chỉ tiêu kia do TNV làm | Không ai soát xét được mẫu đó nếu phòng chỉ có 1 người đủ quyền kiểm → **tắc hẳn** |
| T3 | **Phát hành theo cả mẫu**: chỉ phát hành khi mọi việc đã soát xét | `issueReport` dòng 234–236; `refreshSampleStatus` | Khách cần gấp kết quả nén, hút nước còn đang ngâm | Không có cách trả trước phần đã xong |
| T4 | **Việc thuê ngoài chưa có kết quả giữ mẫu ở “đang thực hiện”** | `refreshSampleStatus` dòng 380 | Thầu phụ trễ 2 tuần | Cả mẫu không phát hành được |
| T5 | **Người nhận kết quả thầu phụ bị tính là “người nhập”** | `b13-core.ts` `receiveFromSubcontractor` dòng 61 | Trưởng phòng nhận phiếu thầu phụ rồi soát xét | Bị chặn bốn mắt dù không tự thử (cộng hưởng với T2) |
| T6 | **Không có trạng thái “tạm dừng”**: việc phải thử lại mà hết mẫu, máy hỏng, chờ khách xác nhận… vẫn ở “tới hạn thử” | sơ đồ trạng thái `ASG_STATUS` | Chờ khách gửi thêm 5 viên | Bị tính trễ oan, nằm mãi trong danh sách “tới hạn”, không ai biết đang chờ ai |
| T7 | **Cấu hình 🔴 chỉ bị phát hiện lúc duyệt** | `sampleIssues` dòng 41–44 | Nhận mẫu, thử xong 3 ngày mới biết biểu mẫu chưa được duyệt | Không phát hành được, khách đã được hẹn ngày |
| T8 | **Hạn trả chỉ có một ngày cho cả phiếu** | `request.dueOn` | Phiếu keo: thời gian mở hứa 2 ngày, bám dính 30 ngày | Không cảnh báo đúng việc nào trễ; hoặc báo trễ oan, hoặc không báo |
| T9 | **Một phiếu chỉ một nhóm vật liệu** | `request.groupNo` | Khách gửi cùng lúc gạch + cát + đá cho một công trình | Phải lập 3 phiếu, 3 số, 3 lần thu tiền |

> Các điểm này **chưa gây lỗi** vì phần mềm chưa chạy thật, nhưng chắc chắn sẽ gặp trong tuần đầu với keo dán gạch, thầu phụ và phòng ít người.

---

## 3. NGUYÊN TẮC THIẾT KẾ (bản 2)

1. **Tiến độ đo theo việc, hiển thị theo phiếu.** Việc có thanh tiến trình riêng; mẫu/phiếu hiện “x/y việc xong” + ngày dự kiến xong hết.
2. **Không để việc nhanh chờ việc chậm.** Kiểm ngay từng việc; phát hành được từng phần khi khách cần.
3. **Mọi việc đang đứng phải có lý do và người gỡ.** Không có việc “nằm im không rõ vì sao” – hoặc đang chờ thời gian (sấy/ngâm, có giờ xong), hoặc đang chờ người (có tên), hoặc **tạm dừng – chờ cái gì** (có lý do, có người theo dõi).
4. **Báo sớm, đừng báo muộn.** Cái gì sẽ chặn phát hành (cấu hình 🔴, thiếu người duyệt, thiếu mẫu dự phòng, thiết bị sắp hết hạn) phải cảnh báo **ngay lúc nhận mẫu**, không đợi đến lúc duyệt.
5. **Quy trình mềm, chốt kiểm soát ít mà chắc.** Ai có quyền thì tự chuyển bước; chỉ giữ chốt “người duyệt ≠ người thử **chính việc đó**” (tính theo từng việc, không theo cả mẫu).
6. **Một nút chính “bước tiếp theo”** ở mọi cấp (việc, mẫu, phiếu).
7. **Không mất gì của chuẩn ISO đã có**: số liệu gốc, lịch sử sửa, nhật ký, phiên bản cấu hình, mã băm, bản thay thế.

---

## 4. VÒNG ĐỜI CỦA MỘT VIỆC (đơn vị tiến độ)

### 4.1. Sáu bước chính – hiện trên thanh tiến trình của việc
```
 Chờ chuẩn bị ─▶ Chuẩn bị (sấy/ngâm/dưỡng, đếm giờ) ─▶ Tới hạn thử ─▶ Đã có kết quả ─▶ Đã kiểm ─▶ Đã phát hành
```
| Bước | Nghĩa | Nút “bước tiếp theo” | Ai | Tự chuyển khi |
|---|---|---|---|---|
| Chờ chuẩn bị | Mẫu đã nhận, chưa bắt đầu | **Bắt đầu chuẩn bị** (ghi giờ bắt đầu) | TNV | Việc không có công đoạn chuẩn bị → bỏ qua, vào thẳng “Tới hạn thử” |
| Chuẩn bị | Đang sấy/ngâm/dưỡng hộ, hiện **giờ xong dự kiến** | **Kết thúc công đoạn** (sớm hơn quy định → bắt buộc lý do = sai lệch PP, như hiện nay) | TNV | Hết công đoạn cuối → Tới hạn thử |
| Tới hạn thử | Đủ điều kiện thử | **Nhập kết quả** | TNV | – |
| Đã có kết quả | Đã “Xong”, chờ kiểm | **Kiểm & chấp nhận** / **Trả lại** | Người kiểm ≠ người thử việc này | Cách C (mục 9) thì bỏ bước này |
| Đã kiểm | Sẵn sàng in phiếu | (nằm chờ phát hành – theo mẫu hoặc từng phần) | – | – |
| Đã phát hành | Đã có trên phiếu kết quả có hiệu lực | – | – | – |

### 4.2. Nhánh phụ – hiện thành **nhãn** trên việc, không làm rối thanh tiến trình
| Nhánh | Khi nào | Nhãn | Thoát ra bằng |
|---|---|---|---|
| **Phải thử lại** | Kết quả lệch quá giới hạn (máy tự phát hiện) | ⚠ Thử lại lần 2 | Lần thử mới tự tạo ở “Tới hạn thử”; nếu thiếu mẫu dự phòng → tự sang **Tạm dừng – chờ mẫu** |
| **Thuê ngoài** | Chỉ tiêu ngoài năng lực | 🚚 Đã gửi thầu phụ · hẹn ngày … | Nhận kết quả → “Đã có kết quả” (người kiểm **được** là người nhận, vì không tự thử – sửa T5) |
| **Tạm dừng – chờ …** (MỚI) | chờ khách gửi thêm mẫu · chờ khách xác nhận · thiết bị hỏng/hết hạn hiệu chuẩn · chờ hóa chất · khác | ⏸ Chờ khách gửi mẫu (từ 28/11, Hoa theo dõi) | **Tiếp tục** (quay lại đúng bước cũ) hoặc **Hủy việc** (lý do) hoặc **Chuyển thầu phụ** |
| **Hủy** | Khách rút yêu cầu, mẫu không thử được | ✕ Hủy – lý do | – (giữ lịch sử, không tính tiền) |

Quy tắc tạm dừng:
- **Bắt buộc chọn lý do + người theo dõi**; đồng hồ “trễ hạn” **dừng** trong thời gian tạm dừng (hạn mới = hạn cũ + số ngày dừng), nhưng **vẫn hiện** trong mục “Đang tạm dừng” của Trưởng phòng – không giấu.
- Tạm dừng quá **3 ngày làm việc** → nhắc người theo dõi và Trưởng phòng mỗi sáng.
- Tạm dừng vì **thiết bị** → mọi việc dùng thiết bị đó tự hiện cảnh báo; gỡ khi ghi hiệu chuẩn/sửa xong.

### 4.3. Đi lùi (luôn hỏi lý do, luôn ghi lịch sử)
| Từ → về | Khi nào | Đã có |
|---|---|---|
| Đã có kết quả → Tới hạn thử | Người thử tự phát hiện nhầm (“Sửa số liệu…”) | ✓ (Đợt A) |
| Đã kiểm → Tới hạn thử | Người kiểm trả lại | ✓ (sửa lại để trả từng việc, không trả cả mẫu) |
| Đã phát hành → Đã kiểm | Phát hiện sai sau phát hành → bản thay thế | ✓ |
| Chuẩn bị → Chờ chuẩn bị | Bắt đầu sấy nhầm mẫu | MỚI: “Hủy bắt đầu” trong 30 phút, sau đó phải ghi lý do |

---

## 5. TỔNG HỢP LÊN MẪU VÀ PHIẾU (không cứng, chỉ để nhìn)

### 5.1. Tiến độ mẫu / phiếu
- Hiện bằng **thanh nhiều đoạn**: mỗi đoạn một việc, tô theo bước (xám chưa làm · tím đang chuẩn bị · xanh dương tới hạn · vàng chờ kiểm · xanh lá xong · cam tạm dừng · đỏ trễ).
- Dòng chữ đi kèm: **“7/9 việc xong · 1 đang ngâm (xong 15:00 mai) · 1 tạm dừng chờ khách · dự kiến xong hết 26/12”**.
- “Bước” của phiếu trên thanh tiến trình lớn = **bước của việc chậm nhất còn hiệu lực** (bỏ qua việc hủy), kèm nhãn “đã phát hành 1 phần” nếu có.

### 5.2. Hạn trả theo từng việc (sửa T8)
- Mỗi việc có **ngày dự kiến xong** = ngày nhận + thời gian chuẩn của chỉ tiêu (danh mục) hoặc tổng công đoạn + 1 ngày kiểm, theo ngày làm việc (đã có công thức, chỉ đổi từ “lấy lớn nhất cho cả phiếu” sang “tính riêng từng việc”).
- Phiếu có **hạn hứa với khách** (như hiện nay, = lớn nhất) **và** cho phép tiếp nhận ghi **hạn từng phần** khi khách cần (ví dụ “thời gian mở: trả 29/11; bám dính: 26/12”).
- Cảnh báo trễ tính **theo việc**: “M26-0012 · hút nước trễ 1 ngày”, không báo cả phiếu trễ oan.

### 5.3. Phiếu nhiều nhóm vật liệu (T9) – cần Giám đốc chọn (mục 12)
- **Cách 1 (khuyến nghị, ít sửa):** giữ “một phiếu một nhóm”, thêm nút **“Nhận cùng đợt”**: tạo nhiều phiếu một lúc cho cùng khách/công trình, gom chung **một mã đợt**, **một lần thu tiền**, **một email trả kết quả**. Số phiếu yêu cầu vẫn riêng từng nhóm (đúng mẫu ASIA đang dùng).
- Cách 2: một phiếu nhiều nhóm – phải sửa sâu (đánh số, bảng giá, số mẫu cần nhận theo nhóm, mẫu in) → không khuyến nghị lúc này.

---

## 6. KIỂM TRA THEO TỪNG VIỆC (sửa T1, T2, T5)

- **Kiểm ngay khi việc có kết quả**, không chờ cả mẫu. Hàng đợi kiểm hiện từng việc, **gom theo mẫu** cho dễ nhìn (một thẻ mẫu, bên trong các việc đã có kết quả có ô chọn).
- **Bốn mắt tính theo từng việc:** người kiểm chỉ bị chặn ở **việc chính mình thử**. Trưởng phòng tự thử nén vẫn kiểm được uốn, hút nước do người khác thử; việc nén thì Giám đốc (hoặc người khác) kiểm.
- **Phát hiện sớm “không có ai kiểm được”**: khi giao việc cho một người, nếu người đó cũng là người duy nhất có quyền kiểm → cảnh báo ngay “việc này sẽ cần Giám đốc kiểm”.
- **Nhận kết quả thầu phụ** ghi là “người nhận”, **không** phải “người thử” → không bị chặn bốn mắt (sửa T5).
- Trả lại để sửa: **trả từng việc**, các việc khác của mẫu giữ nguyên “Đã kiểm”.

---

## 7. PHÁT HÀNH PHIẾU KẾT QUẢ (sửa T3, T4)

### 7.1. Ba cách phát hành – phần mềm hỗ trợ cả ba, Giám đốc chọn mặc định
| Cách | Khi nào | Số phiếu | Ghi trên phiếu |
|---|---|---|---|
| **Đủ mẫu** (mặc định như hiện nay) | Mọi việc còn hiệu lực đã kiểm | `KQ26-004512` | – |
| **Từng phần** | Khách cần gấp / có việc chậm (keo 28 ngày, thầu phụ) | `KQ26-004512` gồm các việc đã kiểm | “Phiếu từng phần – các chỉ tiêu: … sẽ được báo ở phiếu bổ sung” |
| **Bổ sung** | Các việc còn lại xong sau | `KQ26-004512-B1` (B2…) | “Bổ sung cho phiếu KQ26-004512” – chỉ chứa việc mới |

- **QR xác thực** của mỗi phiếu hiện danh sách phiếu liên quan (từng phần ↔ bổ sung ↔ bản thay thế).
- Việc nào **đã nằm trên phiếu có hiệu lực** thì khóa; sửa → **bản thay thế** của đúng phiếu chứa việc đó (đã có cơ chế -R1).
- Phát hành từng phần cần **người có quyền duyệt bấm chọn rõ** “phát hành từng phần” + ghi lý do (khách yêu cầu / chờ thầu phụ…) – không tự động, để tránh khách nhận phiếu thiếu mà không biết.
- **Kết luận** (khi khách yêu cầu in kết luận): phiếu từng phần chỉ kết luận cho các chỉ tiêu có trên phiếu; ghi rõ “kết luận chung sẽ có khi đủ chỉ tiêu”.
- Hủy việc thuê ngoài/không làm được → phiếu đủ mẫu ghi “Chỉ tiêu … không thực hiện được – lý do …” (ISO 7.8: báo rõ thay vì im lặng).

> Cần QLKT/Giám đốc xác nhận cách đánh số “-B1” và câu chữ in (mục 12, câu 3).

### 7.2. Trả kết quả & tiền
- Trả theo **phiếu kết quả** (đã có “ghi nhận đã trả”); một phiếu yêu cầu có thể trả nhiều lần (từng phần + bổ sung).
- Chính sách “chưa thu tiền thì chưa trả kết quả”: **cảnh báo, không chặn** (người trả bấm “vẫn trả” + lý do), vì khách quen thường trả sau.

---

## 8. GIAO DIỆN – CÁC MÀN HÌNH

### 8.1. Trang phiếu yêu cầu = bàn làm việc của tiếp nhận / người phụ trách phiếu
```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│ 00012.26/VLXD.ASIA-ICB · ICB · nhận 26/11 · hứa trả 03/12 (bám dính 26/12)          │
│ [Nháp ✓]›[Đã nhận ✓]›[■ ĐANG THỬ ■]›[Kiểm]›[Phát hành · 1 phần]›[Đã trả]             │
│ 7/9 việc xong · 1 đang dưỡng hộ (xong 24/12) · 1 tạm dừng: chờ khách gửi mẫu (Hoa)   │
│                                [ ▶ Phát hành phần đã kiểm (5 việc) ]   [⋯]          │
├────────────────────────────────────────────────────────┬────────────────────────────┤
│ MA TRẬN  (bấm ô = mở chi tiết việc ở khung bên)         │ NHẬT KÝ & TRAO ĐỔI          │
│          TG mở  F1      F2      F3     F4               │ 10:02 Lan nhập TG mở M1     │
│ M26-0012  ●✓    ◐ 3/28  ◐ 3/27  ◐      ⏸ chờ máy        │ 09:40 Hoa: khách đồng ý trả │
│ M26-0013  ●✓    ◐       ◐       ◐      ◐                │        từng phần (đính email)│
│ ● đã kiểm ◐ đang (ngày/tổng) ▲ tới hạn ◆ chờ kiểm ⏸ dừng ⚠ thử lại ✕ hủy              │
├────────────────────────────────────────────────────────┤ [Ghi chú…] [📎]            │
│ Tab: Mẫu · Chỉ tiêu & giá · Kết quả · Phiếu đã phát hành · Tiền · Tệp                │
└────────────────────────────────────────────────────────┴────────────────────────────┘
```
- Nút chính đổi theo tình hình, ưu tiên theo thứ tự: **Nhận mẫu** → **Phát hành** (có việc đã kiểm chưa phát hành) → **Gỡ tạm dừng** (có việc dừng do mình theo dõi) → **Trả kết quả** (có phiếu chưa trả) → **Thu tiền**.
- Khung chi tiết việc (bấm một ô): thanh tiến trình 6 bước của việc, người làm, giờ xong công đoạn, nút đúng bước (Bắt đầu / Kết thúc công đoạn / Nhập số / Kiểm / Tạm dừng / Hủy), lịch sử số liệu.

### 8.2. Bảng công việc (kanban) – **thẻ = việc**, gom theo mẫu
- Vì mỗi việc đi một tốc độ, **thẻ phải là việc**; để khỏi rối, thẻ của cùng một mẫu **xếp liền nhau và cùng viền màu**, có thể bấm “gom theo mẫu/phiếu” (swimlane).
- 6 cột theo vòng đời mục 4.1 + cột **Tạm dừng** (cột cam ở cuối).
- **Kéo thẻ = bước tiếp theo**; phần mềm vẫn kiểm điều kiện (đủ số liệu, đủ thời gian công đoạn, bốn mắt) và **nói rõ thiếu gì** nếu không cho qua.
- Chọn nhiều thẻ cùng phép thử → **“Thử cùng lúc”** (mở một bảng nhập cho nhiều mẫu, kể cả khác phiếu – thay “Mở phiên thử”).
- Lọc: Của tôi · Theo phép thử · Theo phiếu/khách · Sắp trễ · Tạm dừng.

### 8.3. Việc của tôi (trang đầu sau đăng nhập) – **gom theo phép thử**, không theo phiếu
Người thử làm việc theo máy/phép thử (cả buổi nén gạch của 5 phiếu), nên:
1. **Làm ngay** – theo phép thử: “Nén gạch · 6 mẫu của 3 phiếu [Thử cùng lúc]”, “Kết thúc sấy · 4 mẫu đủ giờ [Kết thúc]”, “Bị trả lại · 1 [Sửa]”.
2. **Đang chạy** – sấy/ngâm/dưỡng, đếm ngược.
3. **Chờ tôi** – việc tôi cần kiểm, phiếu tôi cần phát hành, tạm dừng tôi theo dõi.
4. **Sắp tới** – ngày mai.

### 8.4. Nhập kết quả – không còn bước “Mở phiên thử” riêng
- Thiết bị + nhiệt độ – độ ẩm **tự điền theo lần gần nhất trong ngày** của phép thử đó; hiện một dòng “Máy nén 2000 kN · 27,5 °C/70 % – Đổi”. Chỉ bắt chọn khi chưa có hoặc thiết bị hết hạn (giữ K06, K07).
- Ngầm vẫn tạo “phiên thử” để truy vết (thiết bị, môi trường, người, giờ) – người dùng không phải thao tác.

### 8.5. Menu: còn 7 mục
| Menu mới | Gồm |
|---|---|
| Việc của tôi | Hôm nay, chuông |
| Phiếu yêu cầu | Tiếp nhận, bàn làm việc của phiếu, nhận cùng đợt |
| Bảng công việc | Mẫu & giao việc, phiên thử, soát xét, duyệt, thầu phụ, tạm dừng |
| Tra cứu | Tra cứu, mẫu lưu, công nợ (theo quyền) |
| Danh mục | Khách hàng, chỉ tiêu & giá, thiết bị, văn bản |
| Chất lượng & kỹ thuật | Cấu hình, sổ xác minh, truy vết, không phù hợp, báo cáo năm |
| Quản trị | Người dùng, vai trò, cấu hình chung, nhật ký |

---

## 9. CHỐT KIỂM SOÁT – ÁP THEO TỪNG VIỆC
ISO/IEC 17025 mục 7.8.1.1: kết quả phải được **xem xét và phê duyệt trước khi phát hành**; không bắt buộc số người.

| Cách | Kiểm (từng việc) | Phát hành (phiếu) | Hợp với |
|---|---|---|---|
| **A (khuyến nghị)** | Người kiểm ≠ người thử việc đó | Người có quyền duyệt (có thể chính là người kiểm) | Phòng 3–8 người như ASIA |
| B (như hiện nay) | Người kiểm ≠ người thử | Người duyệt ≠ người kiểm ≠ người thử | Phòng đông |
| C | Bỏ bước kiểm riêng | Người duyệt ≠ người thử | Phòng 2 người – **ít người kiểm lại, không khuyến nghị** |

Cấu hình trong “Cấu hình chung”, Giám đốc đổi được; đổi có ghi nhật ký.

---

## 10. DANH SÁCH TÌNH HUỐNG KHÓ & CÁCH XỬ LÝ (để không tắc khi làm thật)

| # | Tình huống | Xử lý theo thiết kế mới | Ai gỡ |
|---|---|---|---|
| 1 | Một chỉ tiêu 28 ngày, các chỉ tiêu khác xong ngày 2 | Kiểm từng việc; phát hành từng phần nếu khách cần; phần còn lại phiếu bổ sung | Người duyệt |
| 2 | Thử lại nhưng hết mẫu dự phòng | Tự sang **Tạm dừng – chờ khách gửi mẫu**, báo tiếp nhận; khách không gửi → hủy việc + phiếu ghi “không đủ mẫu thử lại” | Tiếp nhận |
| 3 | Thầu phụ trễ | Thẻ ở cột Thuê ngoài có ngày hẹn; quá hẹn → nhắc; phát hành từng phần | Người phụ trách thầu phụ |
| 4 | Máy nén hỏng / hết hạn hiệu chuẩn giữa chừng | Mọi việc dùng máy → Tạm dừng – chờ thiết bị (một nút cho cả lô); hoặc chuyển thầu phụ | QLKT |
| 5 | TNV nghỉ ốm, việc đã giao cho họ | Việc tới hạn mà người được giao vắng (không đăng nhập ≥ 1 ngày) → hiện “chưa ai làm” cho cả phòng; Trưởng phòng giao lại 1 thao tác | Trưởng phòng |
| 6 | Trưởng phòng là người duy nhất kiểm được nhưng tự thử | Bốn mắt theo việc: chỉ việc đó cần Giám đốc kiểm; cảnh báo ngay lúc giao việc | Giám đốc |
| 7 | Biểu mẫu tính chưa duyệt / căn cứ 🔴 | **Cảnh báo ngay lúc nhận mẫu** (“chỉ tiêu này chưa phát hành phiếu được – báo khách hạn có thể lùi”) và ở Việc của tôi của QLKT | QLKT, Giám đốc |
| 8 | Khách thêm chỉ tiêu khi đã phát hành từng phần | Thêm việc (đã có); kết quả vào phiếu bổ sung | Tiếp nhận |
| 9 | Khách hủy một chỉ tiêu đang dưỡng hộ | Hủy việc (đã có) – lý do; tiền tự giảm; nếu đã tốn vật tư → ghi chú tính phí | Tiếp nhận, Kế toán |
| 10 | Phát hiện nhập sai sau khi đã kiểm, chưa phát hành | Trả lại đúng việc đó; việc khác giữ “Đã kiểm” | Người kiểm |
| 11 | Phát hiện sai sau khi phát hành | Bản thay thế của đúng phiếu chứa việc đó (từng phần hay bổ sung) | Giám đốc |
| 12 | Hai người cùng mở nhập một việc | Khóa mềm: người sau thấy “Lan đang nhập (từ 10:02)” – chỉ xem, hoặc “Tiếp quản” có ghi nhật ký | – |
| 13 | Bắt đầu sấy nhầm mẫu | “Hủy bắt đầu” trong 30 phút; sau đó ghi lý do | TNV |
| 14 | Kết thúc công đoạn sớm hơn quy định | Bắt buộc lý do → sai lệch PP in trên phiếu (đã có K08) | TNV |
| 15 | Thử cùng lúc nhiều mẫu của nhiều phiếu, một mẫu bị lỗi | Mỗi mẫu “Xong” riêng; mẫu lỗi để lại, không chặn mẫu khác (đã có) | TNV |
| 16 | Mất mạng khi nhập | Giữ tạm trên máy, tự gửi lại (đã có – Đợt A) | – |
| 17 | Khách gửi gạch + cát + đá một lần | “Nhận cùng đợt” → nhiều phiếu, một mã đợt, thu tiền & trả kết quả gộp | Tiếp nhận |
| 18 | Khách đòi kết quả khi chưa thanh toán | Cảnh báo, không chặn; trả có lý do | Tiếp nhận |
| 19 | Hạn trả đã hứa không kịp (do tạm dừng) | Hạn tự lùi theo số ngày dừng; tiếp nhận thấy danh sách “cần báo khách lùi hạn” | Tiếp nhận |
| 20 | Cấu hình mới có hiệu lực giữa chừng | Việc giữ phiên bản theo ngày nhận mẫu (đã có – Đợt A) | – |
| 21 | Sửa thời gian công đoạn khi mẫu đang ngâm | Việc đang chạy giữ công đoạn đã chốt lúc nhận; chỉ mẫu mới áp dụng | – |
| 22 | Việc không có biểu mẫu tính (nhập kết quả trực tiếp) | Vẫn đi đủ 6 bước; nhãn “nhập trực tiếp – kiểm kỹ” (đã có) | – |

---

## 11. THAY ĐỔI DỮ LIỆU & MÃ NGUỒN CẦN LÀM (để ước lượng đúng, không phát sinh)
| Phần | Thay đổi | Ảnh hưởng dữ liệu cũ |
|---|---|---|
| Việc (assignment) | Thêm: tạm dừng (lý do, người theo dõi, từ lúc, bước trước khi dừng), ngày dự kiến xong, khóa đang nhập, phiếu kết quả đã chứa việc | Thêm cột, dữ liệu cũ tự điền giá trị trống |
| Kiểm | Chuyển từ “theo mẫu” sang “theo việc”; bốn mắt theo việc; người nhận thầu phụ ≠ người thử | Trạng thái cũ giữ nguyên ý nghĩa |
| Phiếu kết quả (report) | Thêm loại: đủ / từng phần / bổ sung; liên kết phiếu gốc; danh sách việc trên phiếu | Phiếu cũ = loại “đủ” |
| Trạng thái mẫu, phiếu yêu cầu | **Tính ra** từ các việc (không lưu cứng nữa) → không bao giờ lệch | Hàm chuyển đổi một lần |
| Đợt nhận | Bảng mới “đợt” gom nhiều phiếu yêu cầu | Không ảnh hưởng |
| Phiên thử | Tạo ngầm; tự điền thiết bị/môi trường | Phiên cũ giữ nguyên |
| Cấu hình | Bổ sung công đoạn thủy tĩnh ống HDPE (QLKT khai) | – |
| Kiểm thử tự động | Mỗi tình huống ở mục 10 thành một bài kiểm thử trước khi giao | – |

---

## 12. CẦN GIÁM ĐỐC QUYẾT (trước khi code)
1. Duyệt nguyên tắc **“việc là đơn vị tiến độ”**, kiểm theo từng việc?
2. Chốt kiểm soát: **A**, B hay C (mục 9)?
3. Cho phép **phát hành từng phần + phiếu bổ sung** (số `-B1`)? Câu chữ in trên phiếu từng phần chấp nhận như mục 7.1?
4. Khách gửi nhiều nhóm vật liệu một lần: **“Nhận cùng đợt”** (khuyến nghị) hay một phiếu nhiều nhóm?
5. Ngưỡng nhắc **tạm dừng quá 3 ngày** có hợp không? Ai mặc định theo dõi việc chờ khách (Tiếp nhận)?
6. Trả kết quả khi khách chưa thanh toán: **cảnh báo** (khuyến nghị) hay **chặn**?
7. Thẻ kanban theo **việc, gom theo mẫu** (khuyến nghị) – đồng ý?
8. Thứ tự làm (mục 13): làm liền hay **GĐ 1 trước rồi dùng thử**?

---

## 13. LỘ TRÌNH (sau khi được duyệt)
| GĐ | Nội dung | Gỡ điểm tắc | Kết quả dùng thử được | Công |
|---|---|---|---|---|
| **1. Lõi theo việc** | Kiểm theo việc + bốn mắt theo việc; tạm dừng; hạn theo việc; trạng thái mẫu/phiếu tính từ việc; người nhận thầu phụ ≠ người thử; cảnh báo 🔴 lúc nhận | T1, T2, T5, T6, T7, T8 | Không còn tắc kiểm/bốn mắt; việc kẹt có lý do | 3,5 |
| **2. Phát hành từng phần** | Phiếu từng phần / bổ sung, QR liên kết, câu chữ in | T3, T4 | Trả kết quả keo, thầu phụ đúng lúc | 2,5 |
| **3. Bàn làm việc phiếu** | Thanh tiến trình, ma trận, khung chi tiết việc, nhật ký & trao đổi, nút bước tiếp theo | – | Mở phiếu là hiểu ngay | 3 |
| **4. Việc của tôi + nhập không cần mở phiên** | Gom theo phép thử, thử cùng lúc, tự điền thiết bị/môi trường | – | Bớt 4–5 thao tác mỗi lần thử | 2 |
| **5. Bảng công việc kanban** | Thẻ = việc, kéo thả, giao việc, lọc, cột tạm dừng | – | Thấy toàn phòng | 2 |
| **6. Nhận cùng đợt + menu 7 mục + đổi từ ngữ + chạy thử với 3 người thật** | | T9 | Hoàn chỉnh | 1,5 |
| | **Tổng** | | | **≈ 14,5 ngày công** |

GĐ 1–2 là **phần lõi bắt buộc** (nếu không, vẫn tắc dù giao diện đẹp); GĐ 3–6 là trải nghiệm. Mỗi giai đoạn: kiểm thử tự động theo các tình huống mục 10, xem trên trình duyệt, lưu mốc Git.
