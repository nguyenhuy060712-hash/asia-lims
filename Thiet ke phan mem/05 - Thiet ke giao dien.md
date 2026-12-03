# PHẦN MỀM QUẢN LÝ PHÒNG THÍ NGHIỆM – CÔNG TY ASIA
## Tài liệu 05: THIẾT KẾ GIAO DIỆN & TRẢI NGHIỆM (UI/UX)

*Phiên bản 2.0 · 02/12/2026 · Đi kèm Tài liệu 03 v2.2 · Trạng thái: hệ thiết kế bản 2 đã duyệt và đã áp vào phần mềm*

> **Bản 2 (02/12/2026):** học phong cách Salesforce SLDS 2 (Cosmos) nhưng **tự viết bộ màu, chữ và biểu tượng** – không cài thư viện SLDS, không dùng font, biểu tượng hay logo của Salesforce. Mục 2 và mục 4 dưới đây là bản đang dùng; khung trang mục 3 thay bằng mục 2.7. Chỉ đổi phần nhìn, không đổi nghiệp vụ.

> Mục tiêu: một phần mềm **trông và dùng như sản phẩm chuyên nghiệp** – rõ ràng, nhanh, đáng tin – cho người làm thí nghiệm, không phải một "form nhập liệu". Tài liệu này là **chuẩn bắt buộc**: mọi màn hình khi code phải tuân theo; nghiệm thu giao diện theo checklist mục 12.

---

> **Bản 3 (03/12/2026) – cỡ chữ, độ đậm, màu chữ theo số liệu gốc SLDS 2 Cosmos** (đọc từ gói `@salesforce-ux/design-system-2` 2.264.2, tra 03/12/2026; chỉ học giá trị, không chép mã, không dùng logo/biểu tượng). **Chỗ nào mục 2.1–2.3 bên dưới khác bảng này thì theo bảng này.**
>
> | Thành phần | Cỡ (px) | Độ đậm | Màu sáng |
> |---|---|---|---|
> | Tên trang | 28 | 400 | #03234D |
> | Số hồ sơ (phiếu, mẫu) | 24 | 400 | #03234D |
> | Tiêu đề thẻ | 20 | 400 | #03234D |
> | Con số chỉ số | 32 | 400 | #03234D (đỏ/vàng/xanh khi báo hạn) |
> | Nội dung, ô nhập | 16 | 400 | #2E2E2E |
> | Ô trong bảng | 15 | 400 | #000000 |
> | Nhãn ô nhập, nhãn thông tin | 14 | 600 | #2E2E2E |
> | Tiêu đề cột | 14 | 600 | #5C5C5C |
> | Menu trái, thẻ chọn (tab) | 16 | 600 | #5C5C5C, đang chọn #0250D9 |
> | Nút, nhãn trạng thái | 16 / 14 | 400 | nút chính trắng trên #066AFE; nút phụ #0250D9 |
> | Chữ phụ, gợi ý | 14 | 400 | #5C5C5C |
>
> - Màu báo: đạt #056764 · cảnh báo #8C4B02 · quá hạn, không đạt #8A033E. Nền trang #F3F3F3, thẻ bo 20 px.
> - Phông hệ thống như Cosmos (Windows: Segoe UI) thay Be Vietnam Pro. JetBrains Mono chỉ còn cho tem.
> - Salesforce dùng cỡ gốc 13 px; ASIA thấy nhỏ nên lấy 16 px làm chữ chính, giữ thứ bậc của họ. **Đổi cỡ toàn phần mềm: sửa dòng `--fs-sm … --fs-num` ở đầu `globals.css`.**

## MỤC LỤC
1. Định hướng thiết kế
2. Hệ thống thiết kế (màu, chữ, khoảng cách, biểu tượng)
3. Khung ứng dụng & điều hướng
4. Bộ thành phần giao diện
5. Mẫu tương tác chuẩn
6. Thiết kế chi tiết các màn hình chính
7. Trạng thái: rỗng, đang tải, lỗi, mất mạng
8. Ngôn ngữ hiển thị (microcopy) tiếng Việt
9. Thiết bị: máy tính, máy tính bảng tại phòng thí nghiệm, điện thoại
10. Khả năng tiếp cận
11. Quy trình thiết kế & kiểm thử trải nghiệm
12. Checklist nghiệm thu giao diện

---

## 1. ĐỊNH HƯỚNG THIẾT KẾ

### 1.1. Tính cách sản phẩm
| Tính từ | Thể hiện thế nào |
|---|---|
| **Chính xác** | Số căn phải, cùng độ rộng chữ số; đơn vị luôn hiện; làm tròn đúng; không có số "trôi" |
| **Đáng tin** | Mọi kết quả có nguồn gốc (bấm vào thấy công thức, số đo, phiên bản cấu hình, nhãn xác minh); không có thao tác "âm thầm" |
| **Điềm tĩnh** | Nền trung tính, màu chỉ dùng để báo trạng thái; không trang trí thừa, không hiệu ứng lòe loẹt |
| **Nhanh** | Phản hồi tức thì, phím tắt, thao tác hàng loạt, tự lưu |
| **Dẫn đường** | Mỗi màn hình trả lời "việc tiếp theo của tôi là gì"; trạng thái tự chuyển |

### 1.2. Năm nguyên tắc
1. **Dữ liệu là nhân vật chính** – khung giao diện lùi lại, bảng số và kết quả nổi lên.
2. **Một màn hình – một việc chính** – có một nút hành động chính rõ ràng (màu đậm), còn lại là phụ.
3. **Ngoại lệ nổi bật, bình thường im lặng** – cái đạt không cần màu xanh chói; cái cần chú ý mới có màu.
4. **Không bắt người dùng nhớ** – gợi ý, điền sẵn, hiện mức yêu cầu ngay cạnh ô nhập.
5. **Mọi thứ có thể hoàn tác hoặc có lý do** – xóa/sửa quan trọng phải có xác nhận hoặc lý do; thao tác nhỏ có "Hoàn tác".

### 1.3. Tham chiếu chất lượng
Mức hoàn thiện ngang các phần mềm doanh nghiệp hiện đại hàng đầu (bảng dữ liệu dày đặc nhưng thoáng, điều hướng bằng bàn phím, bảng lệnh Ctrl+K). Không sao chép giao diện của sản phẩm nào; bộ nhận diện theo **logo và màu của ASIA**.

---

## 2. HỆ THỐNG THIẾT KẾ (DESIGN SYSTEM) – BẢN 2
Mọi giá trị là **"token"** (biến dùng chung) trong `app/src/app/globals.css` – đổi một chỗ, toàn phần mềm đổi theo. Màn hình mới **không đặt cứng màu hay cỡ chữ**; dùng token hoặc class có sẵn.

### 2.1. Màu sắc
Quy ước tên: `--x` = màu đặc (nút, vạch, ô) · `--x-soft` = nền nhãn · `--x-fg` = **chữ** (luôn đủ tương phản ≥ 4,5:1 trên nền nhãn, nền thẻ, nền trang).

| Token | Sáng | Tối | Dùng cho |
|---|---|---|---|
| `--brand` / `--brand-hover` | #0B5CAB / #014486 | #78B0F2 / #9CC6F7 | Nút chính, liên kết, mục đang chọn, bước đang ở |
| `--brand-soft` | #EEF4FF | #16304F | Nền nhạt: menu đang chọn, nhãn "Đang thử" |
| `--bg` / `--surface` | #F3F6F9 / #FFFFFF | #11151A / #1A1F26 | Nền trang / thẻ |
| `--line` / `--line-2` | #E5E5E5 / #C9C9C9 | #333C47 / #4D5866 | Viền thẻ / viền nút và ô nhập |
| `--fg` / `--fg-2` / `--fg-3` | #181818 / #444444 / #5C5C5C | #ECEEF1 / #C6CCD4 / #A3ABB6 | Chữ chính / tiêu đề cột, nhãn / chữ phụ |
| `--todo` | #ECEBEA | #2C333D | Bước chưa tới |

**Màu trạng thái và hạn:**
| Ý nghĩa | Màu đặc | Nhãn (nền / chữ) | Tối: màu đặc · nền / chữ |
|---|---|---|---|
| Đạt · xong · còn hạn (`--ok`) | #2E844A | #EBF7E6 / #22683E | #5FCB7F · #153222 / #8FE0A5 |
| Hôm nay · cảnh báo · có kết quả chờ kiểm (`--warn`) | #DD7A01 | #FEF1D9 / #8C4B02 | #F5A33C · #3A270C / #FFC77D |
| Quá hạn · không đạt · bị trả lại (`--bad`) | #BA0517 | #FEDED8 / #8E030F | #FF8A82 · #451A1C / #FFB0A9 |
| Tạm dừng · nháp · đã hủy (`--pause`) | #747474 | #F3F3F3 / #444444 | #A0A6AE · #2C323A / #C9CED5 |
| Thuê ngoài (`--cure`) | #7F3FD6 | #F3ECFD / #6B2FBF | #A98AF0 · #2D2145 / #CDB4FB |

**Màu theo loại hồ sơ** (ô biểu tượng đầu trang, ô số ở thẻ Liên quan): Phiếu `--o-phieu` #3A49DA · Mẫu `--o-mau` #0B827C · Chỉ tiêu `--o-chi-tieu` #C25A00 · Khách `--o-khach` #7F3FD6 (chế độ tối: Phiếu #5867E8, Khách #8D52E0).

**Quy tắc:** màu trạng thái luôn kèm **ký hiệu + chữ**; chữ dùng `--x-fg`, không dùng màu đặc `--warn` cho chữ.

### 2.2. Chữ
Phông **Be Vietnam Pro** (400/500/600/700), mã số dùng **JetBrains Mono**; Next.js lưu sẵn trên máy chủ. Chữ số trong bảng đều độ rộng, căn phải.

| Cỡ / dòng | Đậm | Dùng |
|---|---|---|
| 28 / 36 | 700 | Con số chỉ số (`.kpi .v`) |
| 24 / 32 | 700 | Tên trang (`h1`) |
| 20 / 28 | 700 | Tên / số hồ sơ ở đầu trang hồ sơ |
| 16 / 24 | 600 | Tiêu đề thẻ (`h2`) |
| 14 / 20 | 400 | Chữ thân |
| 13 / 20 | 400 | Bảng, nhãn ô nhập, chữ phụ (`.sm`) |
| 12 / 16 | 600 | Nhãn nhỏ viết hoa (`.eyebrow`), nhãn trạng thái |

Màn cảm ứng: chữ thân 16, nút và ô nhập cao ≥ 44 px.

### 2.3. Khoảng cách, bo góc, đổ bóng
- Bước **4 px**: 4 · 8 · 12 · 16 · 20 · 24 · 32. Xếp dọc dùng class `stack-4/8/12/16`.
- Bo góc: 8 (ô nhập) · 16 (thẻ) · tròn hẳn (nút, nhãn).
- Thẻ: bóng `0 1px 3px rgba(24,24,24,.08)` + viền 1 px. Menu, khung bên: bóng đậm hơn.

### 2.4. Biểu tượng
SVG nét 2 px **tự vẽ**, một tệp duy nhất `app/src/components/icons.tsx` (`Icon`, `ObjIcon`). Không dùng hình emoji trong nút và menu (riêng 🟢🟡🔴⚫ là tên mức xác minh căn cứ nên giữ trong câu chữ).

### 2.5. Chuyển động
Ngắn (150 ms), chỉ khi rê chuột / mở nhóm menu. Tôn trọng cài đặt "giảm chuyển động".

### 2.6. Chế độ sáng/tối
Theo hệ điều hành. Bản in (tem, phiếu ghi giấy, báo giá) luôn dùng bộ màu sáng.

### 2.7. Khuôn trang
- **Khung:** thanh trên 56 px (logo, ô tìm tròn, quét mã, chuông, hướng dẫn, tài khoản, đăng xuất); menu trái 240 px, mục đang chọn nền xanh nhạt + vạch xanh 3 px bên trái.
- **Trang hồ sơ (Phiếu, Mẫu, Chỉ tiêu) – `RecordHead`:** ô biểu tượng màu theo loại + tên + nhãn · nút việc tiếp theo và ⋯ · hàng thông tin chính · **thanh tiến trình mũi tên** (xanh lá = đã qua, xanh dương = đang ở, xám = chưa tới). **Cột phải:** thẻ **Liên quan** (`RelatedCard` – nút đếm hồ sơ liên quan, thay hàng nút đếm cũ) rồi Nhật ký. Màn hẹp: Liên quan lên trên, Nhật ký xuống dưới; điện thoại chỉ bước đang ở hiện chữ.
- **Việc của tôi:** 4 ô số (Quá hạn · Hạn hôm nay · Còn hạn · Bị trả lại, thử lại; vai khác xem số của việc chờ mình), dòng việc có vạch màu theo hạn ở mép trái; Chỉ số phòng ở cột phải cho người quản lý.
- **Danh sách:** tên trang có ô biểu tượng · bộ lọc dạng viên thuốc · bảng có tiêu đề cột đứng yên khi cuộn.

---

## 3. KHUNG ỨNG DỤNG & ĐIỀU HƯỚNG

### 3.1. Bố cục khung
```
┌───────────────────────────────────────────────────────────────────────────────────────┐
│ ▣ ASIA LIMS   │ 🔍 Tìm hoặc gõ lệnh…  Ctrl+K │            🟡 2 cờ  🔔 5   ☀/☾   VC ▾   │ ← thanh trên 56 px
├───────────────┼───────────────────────────────────────────────────────────────────────┤
│ ● Hôm nay   12│ Trang chủ › Phiên thử › PT26-00321                                     │ ← đường dẫn
│ ○ Tiếp nhận   │ ┌───────────────────────────────────────────────────────────────────┐ │
│ ○ Mẫu         │ │ TIÊU ĐỀ TRANG                     [Hành động phụ] [HÀNH ĐỘNG CHÍNH]│ │ ← đầu trang
│ ○ Phiên thử  3│ │ dòng mô tả / trạng thái                                            │ │
│ ○ Soát xét  46│ ├───────────────────────────────────────────────────────────────────┤ │
│ ○ Duyệt     15│ │                                                                     │ │
│ ○ Tra cứu     │ │                     VÙNG NỘI DUNG                                   │ │
│ ○ Công nợ     │ │                                                                     │ │
│ ─── Quản lý ──│ │                                                                     │ │
│ ○ Danh mục    │ │                                                                     │ │
│ ○ Cấu hình  ● │ └───────────────────────────────────────────────────────────────────┘ │
│ ○ Quản trị    │                                                                         │
│ [«] Thu gọn   │                                                     ┌─ Ngăn kéo phải ─┐ │ ← chi tiết mở bên phải
└───────────────┴─────────────────────────────────────────────────────└─────────────────┘─┘
```
- **Thanh bên trái** 240 px, thu gọn còn 64 px (chỉ biểu tượng); số đếm việc cạnh mục (Soát xét 46).
- **Menu theo vai trò** – TNV chỉ thấy Hôm nay, Phiên thử, Tra cứu.
- **Ngăn kéo bên phải** (drawer) để xem chi tiết mà không rời danh sách.
- **Đầu trang chuẩn**: tiêu đề + trạng thái + tối đa 1 nút chính + các nút phụ gom vào "⋯".

### 3.2. Bảng lệnh Ctrl+K
Gõ bất kỳ: số phiếu, mã mẫu, số tem, tên khách, tên chỉ tiêu, hoặc lệnh ("tạo phiếu", "mở phiên thử nén gạch", "ghi môi trường") → kết quả nhóm theo loại, Enter để mở. Lịch sử gần đây hiện sẵn khi mở.

### 3.3. Thông báo
Chuông: việc mới được giao, phiếu bị trả lại, cờ Chặn, sắp hạn, cấu hình hết hạn xác minh. Mỗi thông báo bấm vào đi thẳng tới chỗ cần xử lý. Tóm tắt cuối ngày cho GĐ.

---

## 4. BỘ THÀNH PHẦN GIAO DIỆN
| Thành phần | Quy chuẩn |
|---|---|
| **Nút** | Bo tròn hẳn, 4 cấp: *Chính* (nền xanh, 1 nút/vùng) · *Phụ* (viền xám, chữ xanh) · *Nhẹ* (chữ) · *Nguy hiểm* (viền đỏ, chữ đỏ, luôn kèm xác nhận). Cao 36 px (máy tính), 44 px (máy tính bảng). Có trạng thái đang xử lý (vòng quay trong nút, khóa bấm lặp) |
| **Ô nhập số** | Căn phải, hiện đơn vị phía sau (kN, g, mm); chấp nhận dấu phẩy và chấm; tự định dạng khi rời ô (1.234,5); cảnh báo dải hợp lý ngay dưới ô |
| **Ô chọn có tìm** | Gõ 2–3 ký tự là gợi ý; mục gần dùng lên đầu; cho tạo mới tại chỗ (khách hàng mới) |
| **Lưới nhập liệu (data grid)** | Thành phần quan trọng nhất – xem 4.1 |
| **Thẻ trạng thái (badge)** | Dạng viên thuốc. Biểu tượng + chữ + màu ngữ nghĩa; 1 bảng màu duy nhất cho toàn hệ thống (mục 2.1) |
| **Chip cờ nghi ngờ** | 3 mức: ⓘ Thông tin · ⚠ Cảnh báo · ⛔ Chặn; bấm mở ngăn kéo giải thích + nút gỡ cờ (kèm lý do) |
| **Nhãn xác minh** | 🟢 🟡 🔴 ⚫ cạnh mỗi thành phần cấu hình và trong popover "Nguồn gốc kết quả" |
| **Dòng thời gian** | Lịch sử mẫu: tiếp nhận → phân công → công đoạn → nhập → soát xét → duyệt → trả; mỗi mốc có người, giờ |
| **Thẻ đếm ngược công đoạn** | Màu tím, "Ngâm nước · còn 6 giờ 20 phút · xong 16/04 10:00" |
| **Bước tiến (stepper)** | Cho quy trình nhiều bước (tạo phiếu, phát hành cấu hình) |
| **Ngăn kéo / Hộp thoại** | Ngăn kéo để xem/sửa chi tiết; hộp thoại chỉ cho xác nhận ngắn. Không lồng hộp thoại |
| **Thông báo nổi (toast)** | Góc dưới phải, tự tắt 5 giây; có nút "Hoàn tác" cho thao tác đảo ngược được |
| **Khung xem PDF** | Hiển thị phiếu thật cạnh dữ liệu; phóng to, chuyển trang, tải về |
| **Bộ lọc & "Chế độ xem đã lưu"** | Lọc nhiều điều kiện, lưu thành chế độ xem cá nhân hoặc dùng chung ("Mẫu gạch quá hạn của tôi") |
| **Thẻ số liệu (KPI)** | Số lớn + so với kỳ trước (▲▼ %) + biểu đồ nhỏ 30 ngày |
| **Quét mã QR** | Nút máy ảnh mở khung quét; quét liên tục để thêm nhiều mẫu vào phiên thử |

### 4.1. Lưới nhập liệu (dùng cho Phiên thử, Tiếp nhận hàng loạt, bảng cấu hình)
- **Cột cố định** bên trái (mã mẫu, viên), cuộn ngang phần còn lại; **đầu cột dính** khi cuộn dọc.
- **Bàn phím như Excel**: Tab/Shift+Tab ngang, Enter/Shift+Enter dọc, mũi tên di chuyển, F2 sửa, Esc hủy, Ctrl+Z hoàn tác.
- **Dán khối từ Excel/Google Sheets**: dán nhiều hàng × cột một lần; hiện xem trước "Sẽ điền 15 ô" trước khi áp dụng.
- **Ô nhập** nền trắng; **ô tự tính** nền xám nhạt, chữ nghiêng nhẹ, không sửa được; bấm vào ô tính → popover công thức + giá trị đầu vào.
- **Trạng thái ô**: bình thường · đang lưu (chấm mờ) · đã lưu · lỗi (viền đỏ + lời nhắc) · cảnh báo (viền vàng) · bị loại theo tiêu chuẩn (gạch ngang + chú thích "Loại – lệch 38 % > 35 %").
- **Hàng tổng hợp** (TB, min) dính dưới nhóm mẫu; cột "So yêu cầu" luôn hiện.
- Hiệu năng: mượt với 500 hàng (phiên thử lớn).

---

## 5. MẪU TƯƠNG TÁC CHUẨN
| Mẫu | Quy chuẩn |
|---|---|
| **Tự lưu** | Lưu sau mỗi ô (≤ 1 giây); chỉ báo "Đã lưu 10:42 ✓" ở đầu trang; không có nút "Lưu" ở màn hình nhập |
| **Mất mạng** | Dải vàng trên cùng "Mất kết nối – dữ liệu đang giữ trên máy, sẽ đồng bộ khi có mạng"; khi có mạng lại: "Đã đồng bộ 12 thay đổi" |
| **Xung đột** | Hai người sửa cùng ô: hiện cả hai giá trị, người sau chọn; ghi nhật ký |
| **Thao tác hàng loạt** | Chọn nhiều hàng → thanh hành động nổi dưới đáy ("Đã chọn 13 · Chấp nhận · Phân công cho… · Xuất Excel") |
| **Xác nhận nguy hiểm** | Hủy phiếu, phát hành bản thay thế, gỡ cờ Chặn: hộp thoại nêu rõ hậu quả + ô lý do bắt buộc; nút đỏ ghi đúng hành động ("Hủy phiếu 18901.26"), không ghi "OK" |
| **Hoàn tác** | Thao tác nhỏ (đổi phân công, xóa dòng nháp) có "Hoàn tác" 5 giây thay vì hỏi lại |
| **Nguồn gốc kết quả** | Mọi số kết quả: di chuột/chạm giữ → "Tính từ: 5 viên · công thức BM v2 · TCVN 6355-2 🟡 · thiết bị MN01" |
| **Phím tắt** | `?` mở bảng phím tắt; gợi ý phím tắt hiện cạnh nút khi di chuột |
| **Trạng thái tự chuyển** | Không có nút "Chuyển trạng thái"; hệ thống chuyển và báo nhẹ ("Mẫu M26-004512 đã sang Chờ soát xét") |

---

## 6. THIẾT KẾ CHI TIẾT CÁC MÀN HÌNH CHÍNH
*(Bố cục đã phác thảo trong Tài liệu 03 mục 13.4; dưới đây là quy chuẩn chi tiết vùng, trạng thái, hành vi.)*

### 6.1. Hôm nay (TNV, Trưởng phòng)
- **Đầu trang**: lời chào + ngày + 3 thẻ số: *Đến hạn thử* · *Đang sấy/ngâm* · *Quá hạn*.
- **Cột trái (2/3)**: các nhóm việc theo thứ tự ưu tiên – *Cần thử lại* (đỏ) → *Đến ngày thử* → *Cần chuẩn bị/đưa vào ngâm* → *Đang chờ* (thẻ tím đếm ngược). Mỗi nhóm gom theo chỉ tiêu, nút "Mở phiên thử" / "In phiếu ghi giấy".
- **Cột phải (1/3)**: *Môi trường hôm nay* (phòng/thiết bị đã ghi ✓ / chưa ghi – nút Ghi ngay) · *Thiết bị sắp hết hạn* · *Cờ đang mở của tôi*.
- Trưởng phòng có thêm bộ lọc theo TNV và nhóm vật liệu.
- Rỗng: "Hôm nay không có việc đến hạn 🎉 – Xem việc ngày mai".

### 6.2. Tiếp nhận – tạo phiếu yêu cầu
- **Bước 1 Khách hàng** (ô chọn có tìm) → thẻ tóm tắt cài đặt khách (sửa riêng cho phiếu này).
- **Bước 2 Mẫu**: lưới hàng loạt (mỗi hàng 1 mẫu), cột thay đổi theo loại sản phẩm; dán từ Excel; nút nhân bản hàng; cột "Viên nhận / cần" có thanh tiến độ màu; cột cờ (K04, K05).
- **Bước 3 Chỉ tiêu & giá**: danh sách theo gói; giá áp dụng sửa tại chỗ (vượt giới hạn → cờ K11); bật thuê ngoài.
- **Thanh tóm tắt dính đáy**: số mẫu · tổng tiền · hạn trả dự kiến · nút **Xác nhận tiếp nhận** (khóa khi còn cờ Chặn, di chuột hiện lý do).
- Sau xác nhận: màn hình "Đã tiếp nhận" + nút **In tem (20)** + **Gửi xác nhận cho khách**.

### 6.3. Phiên thử (máy tính & máy tính bảng)
- **Đầu trang**: tên chỉ tiêu, tiêu chuẩn (có nhãn xác minh), phiên bản biểu mẫu; chọn **Cách nhập** (Trực tiếp / Từ phiếu giấy + ảnh).
- **Dải bối cảnh**: thiết bị (thẻ có hạn HC), môi trường (đã ghi ✓ / ghi ngay), ngày thử, số mẫu trong mẻ, nút **Quét thêm mẫu**.
- **Lưới nhập** (mục 4.1) nhóm theo mẫu; cột phải cố định "TB / So yêu cầu / Cờ".
- **Bảng phụ bên phải (thu gọn được)**: mẫu đang chọn – thuộc tính, mức yêu cầu áp dụng, công thức, ảnh.
- **Chân trang**: tiến độ "Xong 7/12" + **Xong mẻ** (khóa khi còn cờ Chặn).
- **Máy tính bảng**: mỗi mẫu một thẻ lớn, ô nhập 48 px, bàn phím số, vuốt sang mẫu kế; quét tem để nhảy đúng mẫu.

### 6.4. Soát xét theo ngoại lệ
- **Ba làn**: ✅ Toàn đạt không cờ · ⚠ Có cờ/cảnh báo · ❌ Không đạt.
- Làn ✅: danh sách gọn + "Xem nhanh" (bảng kết quả tóm tắt từng mẫu) + **Chấp nhận tất cả** (xác nhận số lượng).
- Mở 1 mẫu: **màn chia đôi** – trái: bảng kết quả, các cờ (phải xử lý từng cờ), nhãn xác minh 🟡 cần tick; phải: **xem trước PDF thật**. Nút: **Chấp nhận** · **Trả lại** (chọn ô + lý do → TNV thấy đúng ô bị đánh dấu).
- Phím: J/K mẫu kế/trước, A chấp nhận, R trả lại.

### 6.5. Duyệt (máy tính & điện thoại)
- Danh sách phiếu chờ duyệt, bộ lọc mặc định "đã soát xét, không cờ".
- Điện thoại: thẻ phiếu (mã, loại, khách, ✓ toàn đạt), chọn tất cả → **Duyệt & phát hành N phiếu** → xác nhận bằng mã PIN/sinh trắc học của điện thoại (bước xác thực lại cho hành động quan trọng).
- Phiếu có cờ/không đạt phải mở xem PDF trước khi duyệt.
- Sau duyệt: tiến trình nền "Đang sinh 13 PDF…" → thông báo hoàn tất.

### 6.6. Chi tiết mẫu
- Đầu trang: mã mẫu, tên nguyên văn, khách, trạng thái, hạn trả.
- Tab: **Tổng quan** (chỉ tiêu + trạng thái + kết quả) · **Số liệu** (theo phiên thử) · **Phân viên** (sơ đồ viên: thử/dự phòng/lưu/đã dùng) · **Tài liệu** (PDF các phiên bản) · **Lịch sử** (dòng thời gian + nhật ký) · **Cờ**.

### 6.7. Cấu hình & Sổ xác minh
- Cây bên trái: Biểu mẫu · Bảng tra · Mức yêu cầu · Số mẫu · Mẫu in · Văn bản theo dõi.
- Mỗi mục: tiêu đề + phiên bản + trạng thái + **nhãn xác minh tổng** (thấp nhất trong các thành phần).
- Chế độ xem bảng sửa được (bảng tra, mức yêu cầu); chế độ xem công thức dạng đọc (tiếng Việt, có đơn vị).
- **So sánh phiên bản**: hai cột, ô thay đổi tô màu.
- **Chạy ca kiểm tra**: danh sách ca, ✓/✗, chênh lệch.
- **Xác minh**: mỗi thành phần có nút "Xác minh" → nhập nguồn (văn bản, điều/mục, tải ảnh trang) → chọn mức → lưu.
- **Tồn đọng xác minh**: bảng V01–V21 lọc theo mức, hạn, người phụ trách.

### 6.8. Tổng quan Giám đốc
- Hàng KPI: mẫu nhận/trả tháng · thời gian trả TB · % trễ · phiếu phát hành lại · công nợ > 30 ngày.
- Biểu đồ: khối lượng theo tuần (cột), theo nhóm vật liệu, theo khách hàng (top 10); thời gian trả theo tuần (đường).
- Danh sách cảnh báo đỏ: quá hạn, cờ Chặn tồn, cấu hình quá hạn xác minh, thiết bị hết hạn.
- Mọi số bấm vào được → danh sách chi tiết đã lọc sẵn.

---

## 7. TRẠNG THÁI RỖNG, ĐANG TẢI, LỖI, MẤT MẠNG
| Trạng thái | Quy chuẩn |
|---|---|
| **Rỗng** | Giải thích ngắn vì sao rỗng + 1 hành động ("Chưa có phiếu nào hôm nay · Tạo phiếu yêu cầu") |
| **Đang tải** | Khung xương (skeleton) đúng hình dạng nội dung; không quay vòng toàn màn hình; > 3 giây hiện chữ "Đang tải dữ liệu tháng 11…" |
| **Lỗi** | Nói rõ chuyện gì, người dùng làm gì được ("Không lưu được ô Lực viên 3 do mất kết nối · Thử lại"); không hiện mã lỗi kỹ thuật cho người dùng (mã lỗi ở mục "Chi tiết" cho quản trị) |
| **Không có quyền** | "Bạn chưa có quyền duyệt phiếu. Liên hệ Quản trị" – không để nút bấm được rồi mới báo lỗi |
| **Mất mạng** | Mục 5 |

---

## 8. NGÔN NGỮ HIỂN THỊ (MICROCOPY)
- **Tiếng Việt chuẩn ngành**, dùng đúng thuật ngữ trên phiếu ASIA và tiêu chuẩn: "Thử nghiệm viên", "Mức yêu cầu", "Biên bản thử nghiệm", "Độ hút nước", "Lực phá hủy".
- **Câu ngắn, chủ động**: "Ghi nhiệt độ – độ ẩm Lab 1" thay vì "Vui lòng tiến hành ghi nhận thông số môi trường".
- **Nút là động từ + đối tượng**: "Duyệt 13 phiếu", "Trả lại mẫu", không "OK"/"Xác nhận" chung chung.
- **Số**: dấu phẩy thập phân, dấu chấm hàng nghìn (1.234,5); số chữ số thập phân theo độ chính xác báo cáo.
- **Ngày giờ**: dd/mm/yyyy, 24 giờ (15/04/2026 10:42); thời gian tương đối khi gần ("2 giờ trước").
- **Đơn vị**: luôn có, đúng ký hiệu (MPa, kN, %, L/m².h, N/mm², °C).
- **Thông báo lỗi**: Chuyện gì + Vì sao + Làm gì.
- **Từ điển thuật ngữ** dùng chung giữa giao diện, PDF và tài liệu hướng dẫn (lưu trong kho cấu hình).

---

## 9. THIẾT BỊ
| Thiết bị | Người dùng | Thiết kế |
|---|---|---|
| **Máy tính (≥ 1280 px)** | Tiếp nhận, TP, GĐ, QLKT, Kế toán | Đầy đủ; mật độ gọn; phím tắt |
| **Máy tính bảng 10–11" (khuyến nghị đặt cạnh máy nén, cân)** | TNV | Ô và nút ≥ 44–48 px; chữ 16; một cột; quét QR bằng camera; dùng được khi đeo găng (nút to, cách xa) |
| **Điện thoại (≥ 360 px)** | GĐ (duyệt), TNV (tra cứu, quét), TP | Danh sách thẻ; thanh điều hướng dưới; chỉ các tác vụ phù hợp: duyệt, xem, quét, ghi môi trường |
| **Máy in nhãn** | Tiếp nhận | Mẫu tem 50×30 mm, xem trước khi in |
| **Máy in A4** | Tiếp nhận | PDF phiếu, phiếu ghi số liệu giấy |
Ứng dụng web **cài được lên màn hình chính** máy tính bảng/điện thoại như một ứng dụng (không cần qua kho ứng dụng).

---

## 10. KHẢ NĂNG TIẾP CẬN
- Đạt chuẩn **WCAG 2.2 mức AA** (tương phản, kích thước vùng bấm, điều hướng bàn phím, viền focus rõ).
- Không truyền đạt chỉ bằng màu (luôn kèm biểu tượng + chữ).
- Toàn bộ thao tác chính làm được bằng bàn phím.
- Nhãn ô nhập rõ ràng, đọc được bằng trình đọc màn hình.
- Phóng to trình duyệt 200 % không vỡ bố cục.

---

## 11. QUY TRÌNH THIẾT KẾ & KIỂM THỬ TRẢI NGHIỆM
| Bước | Việc | Đầu ra |
|---|---|---|
| D1 | Chốt bộ nhận diện: logo, màu ASIA → cập nhật token mục 2 | Bảng token chính thức |
| D2 | **Bản mẫu độ trung thực cao, bấm thử được** (dữ liệu giả) cho 6 màn hình: Hôm nay, Tiếp nhận, Phiên thử (máy tính + máy tính bảng), Soát xét, Duyệt (điện thoại), Cấu hình & Sổ xác minh | Đường dẫn xem trên trình duyệt |
| D3 | **Thử với người thật**: 1 tiếp nhận, 2 TNV, 1 TP, GĐ – mỗi người làm 3–5 nhiệm vụ thật (ví dụ "nhập phiên thử nén 5 mẫu gạch từ phiếu giấy") | Thời gian, lỗi, chỗ lúng túng |
| D4 | Sửa theo góp ý, thử lại nhiệm vụ khó | Bản mẫu v2 |
| D5 | Chốt mẫu phiếu PDF + tem | Mẫu in duyệt |
| D6 | Khi code: dựng **thư viện thành phần** trước (nút, ô nhập, lưới, badge…) rồi mới ghép màn hình → mọi màn hình đồng nhất | Thư viện thành phần |
| D7 | Mỗi màn hình hoàn thành: chụp ảnh so với bản mẫu, chạy kiểm tra tự động khả năng tiếp cận | Báo cáo kiểm tra |
**Chỉ số trải nghiệm mục tiêu:** nhập 1 phiên 5 mẫu gạch (nén) ≤ 3 phút từ phiếu giấy; tạo phiếu 10 mẫu bằng dán Excel ≤ 2 phút; GĐ duyệt 15 phiếu toàn đạt trên điện thoại ≤ 1 phút; người mới làm được nhiệm vụ cơ bản sau ≤ 30 phút hướng dẫn.

---

## 12. CHECKLIST NGHIỆM THU GIAO DIỆN (mỗi màn hình)
- [ ] Đúng token màu, chữ, khoảng cách; không có màu/kích thước "tự chế".
- [ ] Có đúng 1 hành động chính; nhãn nút là động từ + đối tượng.
- [ ] Số căn phải, chữ số đều độ rộng, có đơn vị, đúng số chữ số thập phân.
- [ ] Đủ các trạng thái: rỗng, đang tải, lỗi, không có quyền, mất mạng.
- [ ] Thao tác chính làm được bằng bàn phím; có phím tắt cho thao tác lặp lại.
- [ ] Màu trạng thái luôn kèm biểu tượng + chữ; tương phản đạt AA ở sáng và tối.
- [ ] Hiển thị đúng trên máy tính, máy tính bảng, điện thoại (theo bảng mục 9).
- [ ] Kết quả nào cũng xem được nguồn gốc (công thức, số đo, phiên bản, nhãn xác minh).
- [ ] Cờ nghi ngờ hiện đúng chỗ, gỡ được kèm lý do, chặn đúng hành động.
- [ ] Tự lưu hoạt động; mất mạng không mất dữ liệu.
- [ ] Đã thử với ít nhất 1 người dùng thật của vai trò liên quan.
