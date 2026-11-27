# Tài liệu 09 – THIẾT KẾ LẠI TRẢI NGHIỆM PHẦN THÍ NGHIỆM
*27/11/2026 – bản đề xuất để Giám đốc duyệt, **chưa code**. Tham khảo cách Odoo làm: mỗi hồ sơ có thanh tiến trình, nút “bước tiếp theo”, bảng thẻ kéo thả, nhật ký bên phải.*

---

## 1. VẤN ĐỀ HIỆN TẠI (nhìn bằng mắt người dùng)

| # | Người dùng gặp gì | Vì sao |
|---|---|---|
| 1 | **Không biết đang ở bước nào.** Mở một phiếu yêu cầu thấy bảng mẫu, bảng chỉ tiêu, nhưng không thấy “phiếu này đã đi tới đâu, còn bao nhiêu việc” | Không có thanh tiến trình; trạng thái là chữ rời rạc (mẫu 8 trạng thái, chỉ tiêu 9 trạng thái) |
| 2 | **Việc nằm rải rác ở nhiều menu.** Tiếp nhận, Hôm nay, Mẫu & giao việc, Phiên thử, Soát xét, Duyệt, Mẫu lưu, Thầu phụ… Muốn làm bước tiếp phải nhớ bước đó ở menu nào | Thiết kế theo **chức năng** (mỗi việc một màn hình), không theo **hồ sơ** (mọi việc của một phiếu ở một chỗ) |
| 3 | **Menu quá dài** – tài khoản đủ quyền thấy hơn 25 mục | Mỗi chức năng một mục menu |
| 4 | **Quy trình cứng.** Muốn nhập số phải “Mở phiên thử” (chọn thiết bị, nhiệt độ) dù chỉ thử 1 mẫu; soát xét và duyệt là 2 bước, 2 người, 2 màn hình riêng | Thiết kế cho phòng nhiều người, chia vai rõ |
| 5 | **Từ ngữ kỹ thuật:** “chỉ định thử”, “phiên thử”, “công đoạn”, “phân viên” | Từ nội bộ của người thiết kế |
| 6 | **Không thấy bức tranh chung:** bao nhiêu mẫu đang nằm ở bước nào, ai đang ôm việc, việc nào sắp trễ | “Hôm nay” chỉ là danh sách; không có bảng tổng quan theo bước |
| 7 | **Một người làm nhiều việc phải nhảy màn hình**: nhận mẫu xong → sang Hôm nay → Mở phiên → nhập → sang Soát xét… | Mỗi bước một nơi |

**Kết luận:** phần mềm đã đủ chức năng và đúng chuyên môn, nhưng **cách sắp xếp làm người dùng phải tự ghép quy trình trong đầu.** Cần đổi từ “mỗi việc một màn hình” sang **“mỗi hồ sơ một màn hình, có thanh tiến trình và nút bước tiếp theo”.**

---

## 2. NGUYÊN TẮC THIẾT KẾ MỚI

1. **Một hồ sơ – một màn hình.** Mọi việc của một phiếu yêu cầu (nhận, thử, kiểm, duyệt, trả, thu tiền) làm ngay trên trang phiếu đó. Không phải đi tìm menu.
2. **Luôn thấy mình đang ở đâu.** Thanh tiến trình trên đầu (như Odoo): các bước đã qua tô xanh, bước hiện tại nổi bật, bước sau mờ.
3. **Luôn có một nút chính “Bước tiếp theo”** – to, một màu, ở cùng vị trí. Người dùng không cần nghĩ “giờ làm gì”.
4. **Quy trình mềm:** ai có quyền thì bấm được bước đó, **không ép chuyển người**. Một người có thể nhận mẫu → thử → nhập số liên tục. Chỉ giữ **một chốt bắt buộc**: người **duyệt phát hành** phải khác người **nhập số** (yêu cầu tối thiểu để phiếu đáng tin – xem mục 6).
5. **Ít menu, ít chữ lạ.** Gọi đúng tên việc: “Thử”, “Kiểm tra”, “Duyệt”, “Trả kết quả”.
6. **Thấy toàn cảnh trong 3 giây:** bảng thẻ theo bước (kanban) + ma trận mẫu × chỉ tiêu có chấm màu.
7. **Đúng chuẩn vẫn giữ nguyên bên dưới:** nhật ký, số liệu gốc, lịch sử sửa, phiên bản cấu hình, cờ nghi ngờ… không bỏ gì, chỉ **sắp xếp lại cách hiện**.

---

## 3. QUY TRÌNH: 6 BƯỚC DỄ HIỂU (thay cho 8 + 9 trạng thái)

```
 ① Nháp ─▶ ② Đã nhận mẫu ─▶ ③ Đang thử ─▶ ④ Kiểm tra & duyệt ─▶ ⑤ Đã phát hành ─▶ ⑥ Đã trả & thu tiền
```

| Bước | Nghĩa với người dùng | Nút “bước tiếp theo” | Ai bấm được |
|---|---|---|---|
| ① Nháp | Đang khai mẫu, chọn chỉ tiêu, báo giá | **Nhận mẫu** (cấp số phiếu, in tem) | Tiếp nhận |
| ② Đã nhận mẫu | Mẫu đã vào phòng, chờ chuẩn bị/thử | **Bắt đầu thử** (hoặc bắt đầu sấy/ngâm) | Thử nghiệm viên |
| ③ Đang thử | Có chỉ tiêu đang chuẩn bị/đang nhập | **Nhập kết quả** (mở thẳng bảng nhập của chỉ tiêu tới hạn) | Thử nghiệm viên |
| ④ Kiểm tra & duyệt | Đủ số liệu, chờ người có thẩm quyền xem | **Duyệt & phát hành** (hoặc **Trả lại để sửa**) | Trưởng phòng / Giám đốc – **khác người nhập số** |
| ⑤ Đã phát hành | Có PDF, QR | **Gửi/Trả kết quả** | Tiếp nhận |
| ⑥ Đã trả & thu tiền | Xong | (Thu tiền nếu còn nợ) | Kế toán / Tiếp nhận |

- Trạng thái chi tiết bên trong (đang sấy, phải thử lại, thuê ngoài…) **vẫn giữ**, chỉ hiện ở dạng **nhãn nhỏ** trên từng chỉ tiêu, không làm rối thanh tiến trình.
- Phiếu có nhiều mẫu: thanh tiến trình của **phiếu** = bước của mẫu **chậm nhất**; bên cạnh ghi “3/5 mẫu đã xong”.
- Đi lùi được (Odoo cho phép): “Trả lại để sửa” từ ④ về ③, “Mở lại – bản thay thế” từ ⑤ về ④ – luôn hỏi lý do.

---

## 4. CÁC MÀN HÌNH MỚI

### 4.1. Trang phiếu yêu cầu = “bàn làm việc” chính (thay 6 màn hình rời)
```
┌──────────────────────────────────────────────────────────────────────────────┐
│ 00012.26/VLXD.ASIA-ICB · Công ty Chứng nhận ICB · nhận 26/11 · hạn 03/12     │
│ [ Nhận mẫu ✓ ]›[ Đã nhận ✓ ]›[■ ĐANG THỬ ■]›[ Kiểm & duyệt ]›[ Phát hành ]›[ Trả ]│
│                                     [ ▶ Nhập kết quả (2 chỉ tiêu tới hạn) ]  ⋯ │
├───────────────────────────────────────────────┬──────────────────────────────┤
│ TIẾN TRÌNH  (mẫu × chỉ tiêu)                  │ NHẬT KÝ & TRAO ĐỔI           │
│            Nén   Uốn   Hút nước  Kích thước   │ 10:02 TNV Lan nhập số Nén M1 │
│ M26-0012   ●     ●     ◐ sấy 4h  ●            │ 09:40 Lan bắt đầu sấy        │
│ M26-0013   ●     ○     ○         ●            │ 26/11 Hoa nhận mẫu, in tem   │
│ ● xong  ◐ đang làm  ○ chưa  ⚠ thử lại  ✕ hủy   │ [ Ghi chú… ] [ 📎 ]          │
├───────────────────────────────────────────────┤                              │
│ Tab:  Mẫu | Chỉ tiêu & giá | Kết quả | Tiền | Tệp                            │
└───────────────────────────────────────────────┴──────────────────────────────┘
```
- Bấm một chấm trong ma trận → mở ngay **ô nhập số** của mẫu–chỉ tiêu đó (khung trượt bên phải), không chuyển trang.
- Cột phải là **nhật ký kiểu Odoo (chatter)**: mọi việc đã làm, ai làm, ghi chú trao đổi, tệp đính kèm – thay cho “Dòng thời gian” và “Giao nhận mẫu” đang nằm rải rác.
- Menu “⋯”: thêm/hủy mẫu–chỉ tiêu, in tem, biên bản thử nghiệm, hủy phiếu (ít dùng nên giấu vào đây).

### 4.2. Bảng công việc (kanban) – thấy toàn phòng trong 3 giây
```
 Đã nhận mẫu (6)   Đang chuẩn bị (4)   Tới hạn thử (9)   Chờ duyệt (5)   Phát hành – chờ trả (3)
 ┌────────────┐    ┌────────────┐      ┌────────────┐    ┌────────────┐   ┌────────────┐
 │M26-0012 🔴 │    │M26-0009    │      │M26-0010    │    │M26-0007    │   │M26-0003    │
 │Gạch M75    │    │Sấy còn 2h  │      │Nén · Uốn   │    │⚠ 1 cảnh báo│   │ICB · email │
 │ICB · hạn 3/12   │ 👤 Lan     │      │ 👤 chưa giao│    │ 👤 Lan nhập │   │ 💰 còn nợ  │
 └────────────┘    └────────────┘      └────────────┘    └────────────┘   └────────────┘
```
- Mỗi thẻ là **một mẫu** (có thể đổi sang xem theo phiếu). Đỏ = sắp/đã trễ hạn.
- **Kéo thẻ sang cột bên phải = làm bước tiếp theo** (phần mềm vẫn kiểm điều kiện: đủ số liệu chưa, người duyệt có khác người nhập không; không đủ thì báo rõ thiếu gì).
- Lọc nhanh: **Việc của tôi** · Theo nhóm vật liệu · Sắp trễ · Theo khách.
- Bấm ảnh đại diện trên thẻ để **giao việc** (thay màn hình “Mẫu & giao việc”).

### 4.3. “Việc của tôi” (thay Hôm nay) – trang mở đầu sau đăng nhập
Ba khối, xếp theo thứ tự làm:
1. **Cần làm ngay** – tới hạn thử, sấy/ngâm đã đủ giờ, bị trả lại (kèm lý do), chờ tôi duyệt.
2. **Đang chạy** – mẫu đang sấy/ngâm/dưỡng hộ, đếm ngược giờ xong.
3. **Sắp tới** – mẫu sẽ tới hạn ngày mai.
Mỗi dòng có **một nút** đúng việc (“Nhập số”, “Kết thúc sấy”, “Duyệt”), bấm là làm, không phải tìm.

### 4.4. Nhập kết quả – bỏ bước “Mở phiên thử” bắt buộc
- Từ bất cứ đâu bấm “Nhập số” → mở bảng nhập ngay.
- **Thiết bị và nhiệt độ – độ ẩm tự điền** theo lần gần nhất trong ngày; chỉ hỏi khi chưa có hoặc thiết bị hết hạn hiệu chuẩn. Một dòng nhỏ “Máy nén 2000 kN · 27,5 °C / 70 % – đổi” thay cho cả màn hình mở phiên.
- Thử **nhiều mẫu cùng lúc** vẫn được: chọn nhiều chấm trong ma trận/nhiều thẻ → bảng nhập xếp các mẫu liên tiếp (chính là “phiên thử” hiện nay, nhưng tự tạo ngầm).
- Ghi giấy rồi nhập lại: giữ nguyên tính năng in phiếu giấy và chụp ảnh.

### 4.5. Kiểm tra & duyệt gộp làm một màn hình
- Mỗi mẫu một thẻ: kết quả cạnh mức yêu cầu, cờ cảnh báo, số liệu gốc mở ra được.
- Nút: **Duyệt & phát hành** · **Trả lại để sửa** (bắt buộc lý do).
- Muốn giữ 2 tầng (Trưởng phòng kiểm → Giám đốc duyệt) thì bật trong Cấu hình chung (mục 6).

### 4.6. Menu gọn lại: từ ~25 còn 7 mục chính
| Menu mới | Gồm những gì hiện có |
|---|---|
| **Việc của tôi** | Hôm nay, chuông thông báo |
| **Phiếu yêu cầu** | Tiếp nhận, trang phiếu (bàn làm việc), thêm/hủy mẫu |
| **Bảng công việc** | Mẫu & giao việc, Phiên thử, Soát xét, Duyệt, Thầu phụ (một cột riêng) |
| **Tra cứu** | Tra cứu, mẫu lưu, công nợ (theo quyền) |
| **Danh mục** | Khách hàng, chỉ tiêu & giá, thiết bị, văn bản |
| **Chất lượng & kỹ thuật** | Cấu hình, sổ xác minh, truy vết, không phù hợp, báo cáo năm |
| **Quản trị** | Người dùng, vai trò, cấu hình chung, nhật ký |

---

## 5. ĐI THỬ MỘT NGÀY – SO SÁNH TRƯỚC / SAU

**Chị Hoa (tiếp nhận kiêm thử nghiệm) nhận 2 mẫu gạch rồi tự thử nén:**

| Hiện tại | Sau thiết kế lại |
|---|---|
| Tiếp nhận › Tạo phiếu › khai mẫu › chọn chỉ tiêu › Xác nhận › In tem | Phiếu yêu cầu › Tạo › khai mẫu (lưới) › **[Nhận mẫu]** – in tem tự bật |
| Sang **Hôm nay** › tìm nhóm “cường độ nén” › **Mở phiên thử** › chọn thiết bị, gõ nhiệt độ › Mở | Vẫn ở trang phiếu, nút chính đổi thành **[Bắt đầu thử]** → **[Nhập kết quả]** – thiết bị/nhiệt độ tự điền |
| Nhập số › Xong mẫu › Kết thúc phiên | Nhập số › **Xong** – thanh tiến trình nhảy sang “Kiểm tra & duyệt” |
| Báo Trưởng phòng sang menu **Soát xét**, rồi Giám đốc sang menu **Duyệt** | Trưởng phòng thấy thẻ ở cột “Chờ duyệt” trên bảng công việc (hoặc chuông) › **[Duyệt & phát hành]** |
| Sang trang mẫu › ghi nhận đã trả | Nút chính đổi thành **[Gửi/Trả kết quả]** ngay trên phiếu |
| **≈ 9 màn hình, 4 menu** | **2 màn hình (phiếu + bảng công việc), 0 lần đi tìm menu** |

---

## 6. CHỐT KIỂM SOÁT – CẦN GIÁM ĐỐC CHỌN

Phòng ít người, nhưng phiếu kết quả vẫn phải đáng tin với khách và với Sở Xây dựng. ISO/IEC 17025 (mục 7.8.1.1) yêu cầu kết quả **được xem xét và phê duyệt trước khi phát hành**, không bắt buộc số người cụ thể.

| Cách | Mô tả | Ưu | Nhược |
|---|---|---|---|
| **A. Hai người (khuyến nghị)** | Người nhập số ≠ người duyệt phát hành. Bước “soát xét” gộp vào duyệt | Gọn, vẫn có người thứ hai nhìn lại – đủ đáng tin | Luôn cần ít nhất 2 người có mặt |
| B. Ba người (như hiện nay) | Nhập ≠ soát xét ≠ duyệt | Chặt nhất | Chậm, rối với phòng ít người |
| C. Một người làm hết | Tự nhập, tự duyệt | Nhanh nhất | Không ai kiểm lại; khó bảo vệ khi khách khiếu nại hoặc khi đánh giá năng lực – **không khuyến nghị** |

Đề xuất: đặt **A làm mặc định**, cho Giám đốc bật **B** trong Cấu hình chung khi phòng đông người hơn.

---

## 7. NHỮNG GÌ GIỮ NGUYÊN (không làm hỏng khi đổi giao diện)
- Toàn bộ quy tắc ở máy chủ: phân quyền, nhật ký, số liệu gốc + lịch sử sửa + lý do, phiên bản cấu hình, chặn căn cứ 🔴, mã băm PDF, bản thay thế.
- Các tính năng vừa làm ở Đợt A: lưới khai mẫu, nháp tạm khi mất mạng, thêm/hủy sau tiếp nhận, biên bản thử nghiệm, báo cáo năm.
- Phần mềm vẫn biết “phiên thử” (thiết bị, môi trường của từng lần thử) – chỉ là **tự tạo ngầm**, người dùng không phải thao tác riêng.

---

## 8. LỘ TRÌNH ĐỀ XUẤT (sau khi được duyệt mới code)

| Giai đoạn | Nội dung | Kết quả thấy được | Công (ngày) |
|---|---|---|---|
| **UX-1** | Thanh tiến trình 6 bước + nút “bước tiếp theo” + ma trận mẫu × chỉ tiêu + nhật ký bên phải trên **trang phiếu yêu cầu** | Mở một phiếu là biết đang ở đâu, bấm một nút để đi tiếp | 3 |
| **UX-2** | Nhập kết quả không cần mở phiên (tự điền thiết bị/môi trường), mở ngay từ ma trận | Bỏ 1 màn hình và 4–5 thao tác mỗi lần thử | 2 |
| **UX-3** | Bảng công việc kanban (kéo thả = bước tiếp theo, giao việc trên thẻ, lọc “của tôi”) | Thấy toàn phòng; thay 4 menu | 3 |
| **UX-4** | “Việc của tôi” mới + menu gọn 7 mục + đổi từ ngữ | Vào là biết việc của mình | 1,5 |
| **UX-5** | Gộp soát xét + duyệt theo cách A/B (cấu hình), chạy thử với 3 người thật của ASIA, sửa theo góp ý | Đúng thói quen thật của phòng | 1,5 |
| | **Tổng** | | **≈ 11 ngày công** |

Làm theo thứ tự trên: **UX-1 cho hiệu quả lớn nhất**, có thể dừng sau mỗi giai đoạn để anh/chị dùng thử rồi mới làm tiếp.

---

## 9. CẦN ANH/CHỊ QUYẾT
1. Duyệt hướng thiết kế này (trang phiếu là trung tâm + thanh tiến trình + bảng công việc)?
2. Chốt kiểm soát: **A (2 người)**, B (3 người) hay C (1 người)?
3. Thẻ trên bảng công việc theo **mẫu** (khuyến nghị – vì mỗi mẫu đi nhanh chậm khác nhau) hay theo **phiếu yêu cầu**?
4. Làm cả 5 giai đoạn liền, hay làm **UX-1** trước rồi dùng thử?
