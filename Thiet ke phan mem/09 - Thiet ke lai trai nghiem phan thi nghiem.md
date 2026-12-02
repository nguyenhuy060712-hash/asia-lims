# Tài liệu 09 – ĐẶC TẢ TRẢI NGHIỆM NGƯỜI DÙNG PHẦN THÍ NGHIỆM (bản 3 – bản để duyệt và làm)
*27/11/2026 · Trạng thái: **đã duyệt khuyến nghị (mục 20)**, bổ sung chế độ một người làm trọn quy trình (mục 6.9) – chưa code · Thay thế bản 1 và 2 · Phạm vi: từ lúc khách gửi yêu cầu đến lúc trả kết quả, thu tiền và lưu/hủy mẫu.*

> **Cập nhật 02/12/2026 – Tài liệu 12 thay một phần tài liệu này.** Luồng việc (mục 6) và menu (mục 10.1) nay theo **3 tầng Phiếu · Mẫu · Chỉ tiêu** ở Tài liệu 12. Những gì dưới đây **không còn đúng**: 6 bước của việc (nay 4 bước Chờ thử → Có kết quả → Đã kiểm → Đã phát hành; bỏ Chờ/Đang chuẩn bị, không bấm giờ), giao việc (bỏ – ai rảnh thì làm), Bảng công việc kéo thả (M6), danh sách Mẻ thử, thẻ Kết quả, "Kiểm và duyệt" chung một mục, Mẫu lưu, màn hình Nhận cùng đợt (M11 – nay tick nhiều nhóm trong một màn hình nhận), thanh 6 bước của phiếu (nay Nháp / báo giá → Đang thử → Chờ trả → Đã trả → Hoàn tất). Các quy tắc còn lại (bốn mắt, phát hành từng phần/-B1/-R1, làm trọn quy trình + hậu kiểm, tạm dừng, thử lại, Ctrl+K, quét tem, nhật ký) **giữ nguyên**. Đường dẫn cũ tự chuyển sang chỗ mới.

Bản này viết để **duyệt một lần rồi làm đến khi đưa vào dùng**. Mỗi quy tắc đều có: ai làm, làm ở đâu, phần mềm kiểm điều kiện gì, sai thì báo gì, có lùi lại được không. Mục 15 đối chiếu từng màn hình và từng thao tác đang có để bảo đảm **không mất chức năng nào**. Mục 18 ghi rõ những gì **cố ý chưa làm**, để không bị hiểu là bỏ sót.

## Mục lục
1. Tóm tắt cho Giám đốc
2. Phương pháp và nguồn tham chiếu
3. Bài học từ phần mềm chuyên nghiệp
4. Người dùng và bối cảnh làm việc
5. Mô hình khái niệm và từ ngữ thống nhất
6. Vòng đời đầy đủ của từng đối tượng
7. Quy tắc tính tiến độ, hạn, trễ, tiền
8. Ma trận tình huống (102 tình huống)
9. Hành trình theo vai trò – trước và sau
10. Điều hướng, menu, tìm nhanh, quét tem
11. Đặc tả từng màn hình
12. Quy tắc giao diện chung
13. Thông báo và nhắc việc
14. Phân quyền theo thao tác
15. Đối chiếu chức năng cũ → mới (không để mất)
16. Thay đổi dữ liệu, chuyển đổi, hiệu năng
17. Kịch bản nghiệm thu và tiêu chí đưa vào dùng
18. Ngoài phạm vi (cố ý chưa làm)
19. Lộ trình, đào tạo, chạy song song
20. Các điểm Giám đốc cần quyết

---

## 1. TÓM TẮT CHO GIÁM ĐỐC

**Vấn đề.** Phần mềm hiện đủ chức năng và đúng chuyên môn, nhưng sắp xếp theo kiểu *mỗi việc một màn hình* (khoảng 25 mục menu). Người dùng phải tự ghép quy trình trong đầu và không thấy hồ sơ đang ở bước nào. Thêm vào đó, việc **soát xét và phát hành đang gộp theo cả mẫu**, trong khi các chỉ tiêu của cùng một mẫu chạy nhanh chậm rất khác nhau: keo dán gạch có chỉ tiêu xong trong vài giờ và chỉ tiêu mất 27–30 ngày. Rà mã nguồn thấy **9 điểm sẽ làm tắc việc** khi chạy thật (mục 3.4).

**Giải pháp gồm 6 điểm chính:**
1. **"Việc" là đơn vị tiến độ.** Việc = một chỉ tiêu của một mẫu. Mỗi việc có thanh tiến trình 6 bước riêng; mẫu và phiếu chỉ tổng hợp lại.
2. **Kiểm từng việc ngay khi có kết quả.** Nguyên tắc người kiểm phải khác người thử chỉ áp vào chính việc người đó thử. Đây cũng là cách phần mềm chuyên nghiệp SENAITE đang làm.
2b. **Làm theo vai trò hoặc một người làm trọn quy trình.** Công ty ít người: cùng một phần mềm, khi có đủ người thì chia vai (nhận – thử – kiểm – duyệt); khi chỉ có một người, người được Giám đốc cấp quyền **"Làm trọn quy trình"** đi liền một mạch từ nhận mẫu đến phát hành, có bước **tự kiểm bắt buộc** và **hậu kiểm** của Giám đốc/QLKT (mục 6.9).
3. **Phát hành đủ, từng phần hoặc bổ sung**, có mã QR liên kết các phiếu với nhau, đúng ISO/IEC 17025 mục 7.8.
4. **Trạng thái "Tạm dừng – chờ …"** có lý do và người theo dõi. Không còn việc nằm im không rõ vì sao.
5. **Giao diện kiểu Odoo:** mỗi phiếu là một bàn làm việc có thanh tiến trình, một nút "bước tiếp theo", ma trận mẫu × chỉ tiêu, nhật ký và trao đổi. Thêm bảng công việc dạng thẻ, "Việc của tôi" gom theo phép thử, và thử nhiều mẫu cùng lúc mà không phải "mở phiên".
6. **Menu còn 7 mục.** Thống nhất 8 từ ngữ cốt lõi, bỏ từ kỹ thuật khó hiểu.

**Làm thế nào để tin là đủ.** Có 102 tình huống trong ma trận ở mục 8, mỗi tình huống thành một bài kiểm thử tự động. Bảng đối chiếu ở mục 15 đi qua toàn bộ 50 màn hình và 63 thao tác hiện có. 41 kịch bản nghiệm thu với người thật ở mục 17. Phần mềm chỉ đưa vào dùng khi đạt các tiêu chí ở mục 17.3.

**Công sức.** Khoảng **19,5 ngày công** chia 7 giai đoạn (mục 19). Giám đốc đã duyệt các khuyến nghị (mục 20).

---

## 2. PHƯƠNG PHÁP VÀ NGUỒN THAM CHIẾU

| Bước | Làm gì | Đầu ra trong tài liệu |
|---|---|---|
| 1 | Đọc lại mã nguồn hiện tại: 50 màn hình, 63 thao tác, các hàm trạng thái | Mục 3.4 (điểm tắc), mục 15 (đối chiếu) |
| 2 | Đo thời gian từng phép thử từ 35 biểu mẫu tính đang dùng | Mục 4.3 |
| 3 | Tham chiếu phần mềm chuyên nghiệp: SENAITE LIMS (mã nguồn mở, chuyên cho phòng thí nghiệm) và Odoo (thanh trạng thái, nhật ký, nhắc việc, bảng thẻ) | Mục 3 |
| 4 | Đối chiếu ISO/IEC 17025:2017 các mục 6.2, 6.4, 6.6, 7.1, 7.4, 7.5, 7.8, 7.9, 7.10 | Ghi tại từng quy tắc |
| 5 | Xây chân dung người dùng, bối cảnh, thiết bị đang dùng | Mục 4 |
| 6 | Vẽ vòng đời từng đối tượng: trạng thái, chuyển bước, điều kiện, ai làm, có lùi được không | Mục 6 |
| 7 | Lập ma trận *sự kiện × đối tượng* để rà mọi tình huống, kể cả ngoại lệ, sửa sai và hai người cùng thao tác | Mục 8 |
| 8 | Đặc tả màn hình theo khuôn cố định: mục đích, người dùng, nội dung, nút, trạng thái rỗng, lỗi, không có quyền, trên máy tính bảng | Mục 11 |
| 9 | Kiểm thiết kế theo 10 nguyên tắc dễ dùng của Nielsen và quy tắc giao diện chung | Mục 12 |
| 10 | Viết kịch bản nghiệm thu theo dạng *cho trước – khi – thì* và tiêu chí đo được | Mục 17 |

**Nguồn:** tài liệu quy trình của SENAITE Core (senaitecore.readthedocs.io – trang kiểm thử quy trình, bản 2.x); tài liệu Odoo 18 về Nhắc việc (Activities) và Nhật ký (Chatter); ISO/IEC 17025:2017; Tài liệu 03, 05, 08 của dự án; tệp Excel thật của ASIA.

---

## 3. BÀI HỌC TỪ PHẦN MỀM CHUYÊN NGHIỆP

### 3.1. SENAITE (phần mềm quản lý phòng thí nghiệm)
| SENAITE làm | Ý nghĩa với ASIA | Áp dụng |
|---|---|---|
| Mỗi **chỉ tiêu (analysis)** có trạng thái riêng: chưa giao → đã giao → chờ kiểm → đã kiểm → đã phát hành; ngoài ra có *bị từ chối* và *rút lại* | Đúng bài toán: đơn vị tiến độ là chỉ tiêu, không phải mẫu | ✅ Lấy làm nền ("việc") |
| **Kiểm từng chỉ tiêu**; mẫu tự sang "đã kiểm" khi mọi chỉ tiêu đã kiểm | Không bắt kiểm cả mẫu một lần | ✅ |
| Cài đặt **"cho tự kiểm"** (mặc định tắt) và **"số lần kiểm cần có"** (1, 2, 3…) | Phòng ít người cần linh hoạt, nhưng mặc định phải chặt | ✅ Thành chốt kiểm soát A/B + quyền "Làm trọn quy trình" cấp cho từng người (mục 6.9) |
| **Rút lại** kết quả: bản cũ giữ nguyên, tạo bản mới để nhập lại | Giống "lần thử" và "lịch sử số liệu" ASIA đã có | ✅ Giữ |
| **Worksheet**: gom chỉ tiêu của nhiều mẫu, nhiều phiếu vào một tờ để thử cùng lúc | Thử nghiệm viên làm theo máy/phép thử, không theo phiếu | ✅ Thành "Mẻ thử" (tự tạo) |
| **Partition**: tách một mẫu thành mẫu con cho từng nhóm chỉ tiêu | ASIA đã có "phân viên" (viên 1–5 nén, 6–10 uốn) | ✅ Giữ dạng phân viên, không tách mẫu con |
| **Invalidate**: phiếu cũ thành "không hiệu lực", tạo bản -R01 | ASIA đã có bản thay thế -R1 | ✅ Giữ |
| **Không cho phát hành từng chỉ tiêu riêng lẻ** | Không hợp với keo dán gạch 30 ngày và thầu phụ | ➕ ASIA cần thêm *phiếu từng phần + phiếu bổ sung* (ISO 7.8.8 cho phép phát hành tài liệu bổ sung) |

### 3.2. Odoo
| Odoo làm | Áp dụng |
|---|---|
| **Thanh trạng thái** trên đầu mỗi hồ sơ, bấm để chuyển bước | ✅ Thanh tiến trình của phiếu và của việc |
| **Nhật ký (Chatter)** bên phải: lịch sử thay đổi, tin nhắn, ghi chú nội bộ, tệp | ✅ Thay "Dòng thời gian" và "Giao nhận mẫu" đang nằm rải rác |
| **Nhắc việc (Activities)**: việc cần làm có hạn và người nhận; xanh = còn hạn, cam = hôm nay, đỏ = quá hạn; có màn hình gom tất cả | ✅ Thành cơ chế "Tạm dừng – chờ …" và mục "Chờ tôi"; dùng đúng 3 màu này |
| **Bảng thẻ (kanban)** theo giai đoạn, kéo thả, lọc "của tôi" | ✅ Bảng công việc |
| **Nút thông minh** trên hồ sơ (ví dụ "3 phiếu kết quả", "Còn nợ 2,5 triệu") | ✅ Trên bàn làm việc của phiếu |

### 3.3. Nguyên tắc dễ dùng áp dụng (Nielsen, rút gọn)
1. Luôn cho biết đang ở đâu (thanh tiến trình, nhãn trạng thái).
2. Nói ngôn ngữ người dùng (bảng từ ngữ ở mục 5).
3. Cho lùi lại, làm lại (mục 6 – cột "lùi được").
4. Thống nhất: một kiểu nút, một kiểu màu, cùng vị trí trên mọi màn hình.
5. Chặn lỗi từ trước thay vì báo lỗi sau (cảnh báo sớm ngay lúc nhận mẫu).
6. Nhìn là thấy thay vì phải nhớ: nút "bước tiếp theo", không phải đi tìm menu.
7. Có lối tắt cho người quen việc: quét tem, phím tắt, thử cùng lúc.
8. Gọn: mỗi màn hình chỉ một nút chính.
9. Báo lỗi nói rõ sai gì và làm gì để sửa.
10. Có hướng dẫn ngay trên màn hình (dòng gợi ý), không bắt đọc tài liệu.

### 3.4. Chín điểm tắc trong phần mềm hiện tại (từ rà mã)
| # | Điểm tắc | Vị trí | Gỡ ở mục |
|---|---|---|---|
| T1 | Soát xét chỉ khi **mọi** chỉ tiêu của mẫu đã nhập | `report-core.ts` acceptReview | 6.1, 6.9 |
| T2 | Bốn mắt tính theo **cả mẫu** → Trưởng phòng tự thử 1 chỉ tiêu thì không ai kiểm được cả mẫu (phòng có 1 người đủ quyền kiểm thì tắc hẳn) | acceptReview | 6.9 |
| T3 | Phát hành chỉ khi **mọi** chỉ tiêu đã kiểm → không trả trước phần đã xong | issueReport, refreshSampleStatus | 6.6 |
| T4 | Thầu phụ chưa trả kết quả → cả mẫu không phát hành được | refreshSampleStatus | 6.6, 6.7 |
| T5 | Người nhận kết quả thầu phụ bị coi là "người thử" → bị chặn bốn mắt | b13-core receiveFromSubcontractor | 6.7 |
| T6 | Không có "tạm dừng" → việc kẹt bị tính trễ oan, không biết đang chờ ai | ASG_STATUS | 6.2 |
| T7 | Cấu hình chưa duyệt/căn cứ 🔴 chỉ lộ ra lúc duyệt phiếu | sampleIssues | 8 (C01–C03) |
| T8 | Hạn trả chỉ một ngày cho cả phiếu | request.dueOn | 7.2 |
| T9 | Một phiếu chỉ một nhóm vật liệu | request.groupNo | 6.12 (Đợt nhận) |

---

## 4. NGƯỜI DÙNG VÀ BỐI CẢNH

### 4.1. Chân dung (phòng khoảng 20 người, nhiều người kiêm nhiệm)
| Vai | Việc chính trong ngày | Thiết bị, nơi làm | Điều họ cần nhất | Điều làm họ khó chịu |
|---|---|---|---|---|
| **Tiếp nhận** (kiêm thu tiền, có khi kiêm thử nhanh) | 15–30 phiếu/ngày; nhận mẫu, báo giá, hẹn ngày, trả kết quả, trả lời điện thoại khách | Máy tính bàn, máy in tem | Khai nhanh, biết ngay "mẫu này bao giờ xong", trả lời khách trong 10 giây | Gõ lại thông tin, không biết mẫu đang ở đâu |
| **Thử nghiệm viên** | Chuẩn bị (sấy, ngâm, dưỡng), thử theo máy, ghi số | **Máy tính bảng cạnh máy**, tay đeo găng, bụi, ồn; đôi khi ghi giấy | Biết hôm nay thử gì, ở máy nào; nhập nhanh; không mất số | Nhảy nhiều màn hình; chữ nhỏ; mất mạng |
| **Trưởng phòng** (kiêm thử, kiêm kiểm) | Giao việc, kiểm kết quả, gỡ vướng | Máy tính + điện thoại | Thấy toàn phòng: ai ôm việc gì, việc nào kẹt, sắp trễ | Phải hỏi từng người |
| **Giám đốc** | Duyệt phát hành, duyệt cấu hình, xem chỉ số, quyết ngoại lệ | Điện thoại, máy tính | Duyệt nhanh, chỉ nhìn chỗ bất thường | Phải mở từng mẫu bình thường |
| **Quản lý kỹ thuật** | Cấu hình phép thử, xác minh căn cứ, thiết bị, sự không phù hợp | Máy tính | Biết cấu hình nào đang chặn phát hành; truy vết | Bị báo muộn |
| **Kế toán** | Giá, thu tiền, công nợ | Máy tính | Tiền đúng theo chỉ tiêu thực làm | Tiền lệch khi thêm/hủy chỉ tiêu |
| **Khách hàng** (không đăng nhập) | Gửi mẫu, hỏi tiến độ, nhận phiếu, quét QR xác thực | Điện thoại | Biết ngày trả, phiếu đúng, xác thực được | Phiếu thiếu mà không được báo |

### 4.2. Ràng buộc bối cảnh → yêu cầu thiết kế
| Bối cảnh | Yêu cầu |
|---|---|
| Ít người, kiêm nhiệm | Không ép chuyển người giữa các bước; ai có quyền thì làm tiếp được ngay trên cùng màn hình; **một người được phép làm trọn quy trình** khi không có người thứ hai (mục 6.9) |
| Máy tính bảng, đeo găng | Nút cao ít nhất 44 px; ô nhập to; nhập bằng bàn phím số; dán khối từ máy thử; có kiểu thẻ cho màn hình hẹp |
| Wifi xưởng chập chờn | Giữ nháp trên máy (đã có); báo rõ "chưa gửi được"; tự gửi lại |
| Ghi giấy cạnh máy | In phiếu ghi giấy theo mẻ (đã có); chụp ảnh phiếu (K13, đã có) |
| Nhiều khách quen, hỏi điện thoại | Tìm nhanh theo mã mẫu, số phiếu, tên khách, số điện thoại (Ctrl+K); quét QR trên tem |
| Phép thử dài (28–30 ngày) | Đếm ngược ngày, nhắc đến hạn, phát hành từng phần |

### 4.3. Thời gian thật của các phép thử (đọc từ cấu hình)
| Nhóm | Nhanh (≤ 1 ngày) | Chậm |
|---|---|---|
| Gạch đất sét nung | kích thước, khuyết tật | nén, uốn 3 ngày · hút nước 2 ngày |
| Gạch bê tông | kích thước, độ rỗng, thấm (3 giờ) | nén 1 ngày · hút nước 2 ngày |
| Cốt liệu lớn | nén dập, thoi dẹt, Cl⁻, kiềm | thành phần hạt 1 ngày · bùn bụi sét 2 ngày |
| Cốt liệu mịn | bùn, Cl⁻, kiềm | thành phần hạt, hữu cơ 1 ngày |
| Keo dán gạch | thời gian mở (vài giờ) | **bám dính F1 28 · F2 27 · F3 29 · F4 30 ngày** |
| Ống HDPE | kích thước, màu, Vicat, cháy, điện áp… | hồi phục 11 giờ · hấp thụ 5 giờ · **thủy tĩnh 100–165 giờ – cấu hình chưa khai, QLKT phải bổ sung trước khi dùng** |
| Thuê thầu phụ | – | 5–15 ngày, không kiểm soát được |

---

## 5. MÔ HÌNH KHÁI NIỆM VÀ TỪ NGỮ THỐNG NHẤT

```
ĐỢT NHẬN (tùy chọn, gom nhiều phiếu cùng khách, cùng lần gửi)
 └─ PHIẾU YÊU CẦU (một nhóm vật liệu; khách, ngày nhận, hạn, giá, tiền)
     ├─ MẪU (mã M26-…; thuộc tính; số lượng nhận; nơi lưu)
     │   └─ VIỆC = một chỉ tiêu của một mẫu   ← đơn vị tiến độ, giao việc, kiểm
     │       ├─ CÔNG ĐOẠN chuẩn bị (sấy, ngâm, dưỡng hộ…) có giờ bắt đầu/xong
     │       └─ LẦN THỬ 1, 2… (thử lại dùng mẫu dự phòng; lần cũ giữ nguyên)
     └─ PHIẾU KẾT QUẢ (đủ / từng phần / bổ sung / bản thay thế) – theo mẫu
MẺ THỬ = các việc cùng phép thử được thử cùng lúc (tự tạo; ghi thiết bị, môi trường, người, giờ)
```

| Từ dùng trên màn hình | Thay cho từ cũ | Nghĩa ngắn |
|---|---|---|
| **Phiếu yêu cầu** | Phiếu tiếp nhận | Khách yêu cầu thử gì, cho mẫu nào |
| **Mẫu** | (giữ) | Một mẫu vật liệu có mã riêng |
| **Việc** | Chỉ định thử | Một chỉ tiêu cần thử của một mẫu |
| **Chuẩn bị** | Công đoạn | Sấy, ngâm, dưỡng hộ trước khi thử |
| **Mẻ thử** | Phiên thử | Lần thử nhiều mẫu cùng lúc ở một máy |
| **Kiểm** | Soát xét | Người thứ hai xem lại kết quả |
| **Duyệt phát hành** | Duyệt | Người có thẩm quyền ký phiếu |
| **Tạm dừng – chờ …** | (mới) | Việc đứng vì lý do bên ngoài, có người theo dõi |
| **Phiếu kết quả** | (giữ) | PDF có QR gửi khách |
| **Phân viên** | (giữ) | Viên số mấy dùng cho chỉ tiêu nào |

Quy ước chữ: viết hoa chữ đầu câu, không viết hoa cả chữ; nút bắt đầu bằng động từ ("Nhận mẫu", "Bắt đầu sấy", "Nhập kết quả", "Kiểm", "Duyệt phát hành"); số theo kiểu Việt Nam (78,96 · 1.466,25); ngày dd/mm/yyyy; giờ 24 giờ.

---

## 6. VÒNG ĐỜI ĐẦY ĐỦ CỦA TỪNG ĐỐI TƯỢNG

Ký hiệu cột: **Ai** = vai trò được làm (theo quyền, mục 14); **Điều kiện** = phần mềm kiểm ở máy chủ; **Lùi** = có quay lại được không.

### 6.1. VIỆC – 6 bước chính
```
 ① Chờ chuẩn bị → ② Đang chuẩn bị → ③ Tới hạn thử → ④ Có kết quả → ⑤ Đã kiểm → ⑥ Đã phát hành
```
| Chuyển | Ai | Điều kiện | Phần mềm tự làm | Lùi |
|---|---|---|---|---|
| (tạo) → ① | Tiếp nhận (Nhận mẫu / Thêm chỉ tiêu) | Mẫu đã nhận; có biểu mẫu tính hoặc ghi rõ "nhập trực tiếp" | Chốt phiên bản biểu mẫu + mức yêu cầu theo ngày nhận; tính ngày dự kiến xong; gợi ý người làm | Hủy việc (lý do) |
| ① → ② | Thử nghiệm viên | Có công đoạn chuẩn bị; thiết bị chuẩn bị còn hạn (tủ sấy, bể ngâm) | Ghi giờ bắt đầu; hiện giờ xong dự kiến | Hủy bắt đầu trong 30 phút; sau đó ghi lý do |
| ① → ③ | Tự động | Không có công đoạn chuẩn bị | – | – |
| ② → ② (sang công đoạn sau) | Thử nghiệm viên | Công đoạn trước đủ giờ, hoặc ghi lý do kết thúc sớm (K08 – in là sai lệch phương pháp) | Ghi giờ | – |
| ② → ③ | Thử nghiệm viên | Công đoạn cuối xong | Báo "Tới hạn thử" cho người được giao | – |
| ③ → ④ | Thử nghiệm viên (Xong) | Đủ số đo; không có cờ chặn (K01); thiết bị đo còn hạn (K06); môi trường trong giới hạn hoặc đã ghi lý do (K07) | Máy chủ tính lại; lưu lịch sử số liệu; gắn mẻ thử; nếu lệch phải thử lại → tạo lần thử mới (mục 6.3) | Người thử "Sửa số liệu…" có lý do (K10) → về ③ |
| ④ → ⑤ | Người kiểm (mục 6.9) | Người kiểm ≠ người thử việc này, trừ người có quyền "Làm trọn quy trình" (tự kiểm, mục 6.9); đã xem các cờ cần xác nhận (K09, K13) | Ghi người kiểm, giờ | Trả lại (lý do) → về ③ |
| ⑤ → ⑥ | Người duyệt (khi phát hành phiếu chứa việc này) | Xem mục 6.6 | Việc bị khóa | Chỉ qua bản thay thế (mục 6.6) |

**Nhãn phụ trên việc** (không đổi bước chính): ⚠ Thử lại lần n · 🚚 Thuê ngoài · ⏸ Tạm dừng – chờ … · 🔴 Cấu hình chưa phát hành được · ⏰ Sắp/đã trễ · ✋ Đang có người nhập · 📝 Nhập trực tiếp.

### 6.2. TẠM DỪNG (áp cho việc ở bước ①, ②, ③, hoặc cả mẫu, cả phiếu)
| Lý do (chọn 1) | Người theo dõi mặc định | Gỡ khi |
|---|---|---|
| Chờ khách gửi thêm mẫu | Tiếp nhận | Nhận thêm mẫu (ghi số lượng) |
| Chờ khách xác nhận (mẫu khác mô tả, đổi chỉ tiêu…) | Tiếp nhận | Ghi nội dung khách trả lời (đính kèm email/ảnh Zalo) |
| Thiết bị hỏng / hết hạn hiệu chuẩn | Quản lý kỹ thuật | Ghi sửa xong hoặc hiệu chuẩn mới; **hoặc** chuyển máy khác; **hoặc** thuê ngoài |
| Thiếu hóa chất, vật tư | Trưởng phòng | Ghi đã có |
| Sự không phù hợp đang xử lý (ISO 7.10) | Quản lý kỹ thuật | Quyết định của Giám đốc trên phiếu sự không phù hợp |
| Khách yêu cầu tạm dừng / chưa thanh toán | Tiếp nhận | Khách đồng ý tiếp tục |
| Khác (ghi rõ) | Người bấm dừng | Người theo dõi bấm tiếp tục |

Quy tắc:
- **Bắt buộc** chọn lý do và người theo dõi; có thể đặt **ngày hẹn xem lại**.
- Trong thời gian dừng, **đồng hồ trễ hạn dừng lại**: hạn mới = hạn cũ + số ngày làm việc đã dừng. Tiếp nhận thấy danh sách "cần báo khách lùi hạn".
- Việc đang **chuẩn bị** (đang ngâm) mà dừng thì ghi rõ "thời gian ngâm vẫn chạy"; khi tiếp tục, nếu quá thời gian cho phép của phương pháp thì hiện cảnh báo sai lệch phương pháp.
- Dừng quá **3 ngày làm việc** → mỗi sáng nhắc người theo dõi và Trưởng phòng (màu đỏ như Odoo).
- **Tiếp tục** đưa việc về đúng bước trước khi dừng. Dừng và tiếp tục đều ghi nhật ký.
- Dừng do **thiết bị**: một thao tác dừng mọi việc đang chờ thiết bị đó; khi thiết bị dùng lại được, phần mềm hỏi "Tiếp tục 7 việc đang chờ máy nén?".

### 6.3. LẦN THỬ (thử lại)
- Phần mềm tự phát hiện "phải thử lại" theo quy tắc của biểu mẫu (ví dụ viên lệch quá giới hạn). Lần cũ **giữ nguyên** số liệu và lý do; lần mới ở bước ③ với **mẫu dự phòng**.
- Không đủ mẫu dự phòng (nhận ít hơn số cần, hoặc đã dùng dự phòng rồi) → lần mới **tự tạm dừng – chờ khách gửi thêm mẫu** và báo Tiếp nhận.
- Người kiểm cũng có thể **yêu cầu thử lại** khi kết quả bất thường (lý do bắt buộc) → tạo lần mới; lần cũ đánh dấu "không dùng – lý do".
- Phiếu kết quả in kết quả của **lần cuối hợp lệ**; phụ lục ghi "thử lại lần 2 – lý do".
- Giới hạn: tối đa 3 lần; lần thứ 4 phải có Trưởng phòng đồng ý (tránh thử đến khi "đạt").

### 6.4. MẺ THỬ (thay "Phiên thử")
- Tự tạo khi người thử chọn một hay nhiều việc cùng phép thử rồi bấm **Nhập kết quả / Thử cùng lúc**.
- Thiết bị, phòng, nhiệt độ – độ ẩm **tự điền theo lần gần nhất trong ngày của phép thử đó**; hiện một dòng có nút "Đổi". Chỉ bắt chọn khi: chưa có trong ngày; thiết bị hết hạn hoặc tạm ngừng (chặn – K06); phép thử có giới hạn môi trường riêng mà số đo nằm ngoài (K07 – ghi lý do).
- Cách ghi: "Nhập trực tiếp" hoặc "Ghi giấy rồi nhập" (bắt chụp ảnh phiếu – K13).
- Mẻ tự đóng khi mọi việc trong mẻ đã "Xong" hoặc bị bỏ ra; việc bỏ ra quay về ③.
- Một việc chỉ thuộc một mẻ tại một thời điểm; người khác mở cùng việc thì thấy "đang được Lan nhập trong mẻ PT26-00031".

### 6.5. MẪU – trạng thái tính ra từ các việc (không nhập tay)
| Trạng thái mẫu | Khi nào |
|---|---|
| Nháp | Phiếu chưa nhận |
| Đang làm | Còn ít nhất một việc ở ①–④ (không tính việc hủy) |
| Chờ phát hành | Mọi việc còn hiệu lực đã ⑤ mà chưa phát hành |
| Phát hành một phần | Có việc đã ⑥, còn việc chưa ⑥ |
| Đã phát hành đủ | Mọi việc còn hiệu lực đã ⑥ |
| Đã trả | Mọi phiếu kết quả đã ghi nhận trả |
| Tạm dừng | Mọi việc còn lại đều đang tạm dừng |
| Đã hủy | Hủy mẫu (lý do) |
Thêm **thanh nhiều đoạn**, mỗi đoạn một việc, kèm chữ: "7/9 việc xong · 1 đang ngâm (xong 15:00 mai) · 1 tạm dừng chờ khách · dự kiến xong hết 26/12".

Lưu mẫu và hủy mẫu (ISO 7.4), đã có, giữ nguyên: hạn lưu, nơi lưu; đến hạn thì nhắc; hủy có người và ngày ghi rõ.

### 6.6. PHIẾU KẾT QUẢ
| Loại | Khi nào | Số | Nội dung bắt buộc thêm |
|---|---|---|---|
| **Đủ** | Mọi việc còn hiệu lực của mẫu đã ⑤ | KQ26-004512 | Việc hủy: "Chỉ tiêu … không thực hiện – lý do …" |
| **Từng phần** | Người duyệt chủ động chọn (khách cần gấp, có việc chậm/thầu phụ); bắt buộc lý do | KQ26-004512 | Dòng in: "Phiếu kết quả từng phần. Các chỉ tiêu … sẽ được báo tại phiếu bổ sung." |
| **Bổ sung** | Các việc còn lại đã ⑤ | KQ26-004512-B1 (B2…) | "Bổ sung cho phiếu KQ26-004512 ngày …"; chỉ chứa việc mới |
| **Bản thay thế** | Sửa sai sau phát hành (ISO 7.8.8) | KQ26-004512-R1, hoặc -B1-R1 | "Thay thế phiếu … – lý do …" (đã có) |

Quy tắc phát hành:
- Người duyệt ≠ người thử **bất kỳ** việc nào in trên phiếu đó (cách A/B ở 6.9.2), **trừ** người có quyền "Làm trọn quy trình" trong phạm vi được cấp – khi đó phải qua bước tự kiểm (6.9.4) và phiếu vào hậu kiểm (6.9.5).
- Không phát hành nếu: việc dùng cấu hình chưa duyệt hoặc căn cứ 🔴; việc còn cờ chặn; việc đang tạm dừng vì sự không phù hợp (ISO 7.10 – giữ phiếu).
- **Kết luận** (khi khách yêu cầu): phiếu từng phần chỉ kết luận cho chỉ tiêu có trên phiếu và ghi "kết luận chung khi đủ chỉ tiêu"; phiếu cuối cùng của mẫu (đủ hoặc bổ sung cuối) có tùy chọn in kết luận chung. Câu quy tắc quyết định giữ như Đợt A.
- **QR** của mỗi phiếu hiện chuỗi liên quan: từng phần ↔ bổ sung ↔ thay thế, và phiếu nào đang hiệu lực.
- Tạo PDF **chạy nền** khi duyệt nhiều phiếu, có thanh "Đang tạo 13/40 phiếu" (sửa lỗi B07 ở Tài liệu 08); duyệt lỗi một phiếu không làm hỏng các phiếu khác.
- Phát hành **gộp theo phiếu yêu cầu**: một nút duyệt tất cả các mẫu đã sẵn sàng của phiếu.

### 6.7. VIỆC THUÊ NGOÀI (thầu phụ, ISO 6.6, 7.1.1)
```
 Chờ gửi → Đã gửi (ngày hẹn trả) → Có kết quả (đính phiếu của thầu phụ) → Đã kiểm → Đã phát hành
```
- Khi nhận mẫu phải **báo khách và được khách đồng ý thuê ngoài** (đã có ở bước xem xét năng lực khi nhận; ghi lại sự đồng ý).
- Quá ngày hẹn trả → nhắc người phụ trách thầu phụ (đỏ).
- "Có kết quả": người **nhận** được ghi là *người nhận*, **không phải người thử**, nên vẫn được kiểm (gỡ T5).
- Phiếu kết quả đánh dấu (*) và ghi tên thầu phụ, số phiếu gốc (đã có).

### 6.8. PHIẾU YÊU CẦU
| Bước (thanh tiến trình của phiếu) | Khi nào | Nút chính |
|---|---|---|
| ① Nháp | Đang khai | **Nhận mẫu** |
| ② Đã nhận mẫu | Đã cấp số, chưa việc nào bắt đầu | **In tem** / **Giao việc** |
| ③ Đang thử | Có việc ở ①–④ | **Phát hành phần đã kiểm** (nếu có), nếu không thì **Xem việc đang chạy** |
| ④ Chờ phát hành | Mọi việc đã ⑤ | **Duyệt phát hành** |
| ⑤ Đã phát hành | Mọi mẫu đã phát hành đủ | **Trả kết quả** |
| ⑥ Hoàn tất | Đã trả + đã thu đủ (hoặc không tính tiền) | – |
- Bước của phiếu = bước của **mẫu chậm nhất**; kèm nhãn "phát hành một phần" và "tạm dừng" khi có.
- Hủy phiếu: chỉ khi chưa phát hành phiếu kết quả nào; có lý do; giữ số phiếu (đã có).
- Sau khi nhận: sửa thông tin in được, có nhật ký (đã có); **không** sửa ngày nhận hay khách sau khi đã có phiếu kết quả.

### 6.9. LÀM THEO VAI TRÒ HOẶC MỘT NGƯỜI LÀM TRỌN QUY TRÌNH
Công ty ít người nên **phần mềm không gắn quy trình vào con người**. Ai được làm bước nào do **quyền** của người đó quyết định. Một người có nhiều quyền thì làm liền nhiều bước trên cùng một màn hình, không phải chuyển cho ai.

#### 6.9.1. Ba cách tổ chức trong thực tế – phần mềm chạy được cả ba, đổi hằng ngày không cần cài đặt lại
| Tình huống trong ngày | Ai làm gì | Phần mềm xử lý |
|---|---|---|
| **Đủ người** | Tiếp nhận nhận mẫu → thử nghiệm viên thử → Trưởng phòng kiểm → Giám đốc duyệt | Mỗi người thấy việc của mình trong "Việc của tôi"; chuyển bước tự báo người kế tiếp |
| **Hai người** | Người 1 nhận mẫu và thử; người 2 kiểm và duyệt | Như trên; người 2 kiểm xong là duyệt luôn trên cùng màn hình (cách A) |
| **Một người** (người khác nghỉ, đi công trình, phòng chỉ còn 1 người) | Một người nhận → thử → tự kiểm → phát hành → trả kết quả → thu tiền | Người đó cần quyền **"Làm trọn quy trình"** (6.9.3); đi liền một mạch, có bước tự kiểm bắt buộc và hậu kiểm sau (6.9.4) |

#### 6.9.2. Quy tắc mặc định khi có người thứ hai (cách A – đã duyệt)
| Bước | Quy tắc |
|---|---|
| Kiểm từng việc | Người kiểm ≠ người thử **việc đó** (không tính cả mẫu) |
| Duyệt phát hành | Người có quyền duyệt; được là người đã kiểm; ≠ người thử các việc in trên phiếu |
- **Cách B** (duyệt ≠ kiểm ≠ thử) giữ trong "Cấu hình chung" để dùng khi phòng đông người; chỉ Giám đốc đổi, có nhật ký; việc đã kiểm trước khi đổi giữ nguyên.
- **Báo sớm thiếu người kiểm:** khi giao việc cho người X, nếu X là người duy nhất có quyền kiểm mà X không có quyền "Làm trọn quy trình" → cảnh báo "việc này sẽ cần Giám đốc kiểm" (gỡ T2).
- **Ủy quyền** (đã có) dùng được cho kiểm và duyệt khi người chính vắng.
- **Năng lực người thử** (ISO 6.2.5–6.2.6): giao việc cho người chưa có chứng chỉ hoặc ủy quyền ở lĩnh vực đó thì cảnh báo; Trưởng phòng vẫn giao được, có ghi lý do.

#### 6.9.3. Quyền "Làm trọn quy trình" (tự kiểm, tự phát hành)
- **Giám đốc cấp cho từng người** (không bật cho cả công ty). Ghi rõ **phạm vi**: tất cả nhóm vật liệu hoặc một số nhóm; **thời hạn** (ví dụ đến 31/12/2026 hoặc không thời hạn); **lý do**. Cấp, sửa, thu hồi đều ghi nhật ký.
- Người được cấp **vẫn đi theo cách A khi có người thứ hai muốn kiểm**: phần mềm **không ép** tự kiểm, chỉ **cho phép** khi cần. Trên màn hình kiểm luôn có hai nút: **Tự kiểm và phát hành** · **Gửi người khác kiểm**.
- Chỉ người có **đồng thời** quyền thử, quyền kiểm và quyền duyệt mới được cấp.
- Quyền này **không** cho phép bỏ qua các chốt kỹ thuật: cờ chặn (K01), thiết bị quá hạn (K06), cấu hình chưa duyệt hoặc căn cứ 🔴, sự không phù hợp đang giữ phát hành. Các chốt này áp cho mọi người.

#### 6.9.4. Luồng liền mạch khi một người làm hết
```
 Nhận mẫu → (chuẩn bị) → Nhập kết quả → Xong → TỰ KIỂM (bảng xem lại bắt buộc) → Phát hành → Trả kết quả → Thu tiền
                                                  └─ tất cả trên Bàn làm việc của phiếu, không rời trang
```
**Bước tự kiểm bắt buộc** (màn hình M14) – thay cho "người thứ hai nhìn lại":
1. Hiện **toàn bộ** việc sắp phát hành: kết quả cạnh mức yêu cầu, số đo gốc từng viên, cờ cảnh báo, sai lệch phương pháp, lịch sử sửa số.
2. Người làm phải tick **3 ô**: ☐ Đã đối chiếu số đo với phiếu ghi/máy thử · ☐ Đã xem các cảnh báo · ☐ Thông tin mẫu và khách đúng.
3. Bấm **Tự kiểm và phát hành** (Ctrl+Enter). Nếu ở ngay việc vừa nhập thì phần mềm bắt **chờ tối thiểu 10 phút** (cấu hình được: 0–60 phút) trước khi cho tự kiểm, để tránh "nhập xong bấm luôn"; trong lúc chờ vẫn làm việc khác.

**Ghi nhận rõ ràng:**
- Dữ liệu và nhật ký ghi "**tự kiểm**", "**tự phát hành**", kèm giờ, người, các ô đã tick.
- Phiếu kết quả in tên **thật** ở các ô ký. Khi cùng một người: in **một ô ký "Thử nghiệm và phê duyệt"** thay cho ba ô trùng tên, đúng sự thật, không giả chữ ký người khác.

#### 6.9.5. Hậu kiểm (bù cho việc không có người thứ hai lúc phát hành)
- Mọi phiếu tự phát hành vào danh sách **Chờ hậu kiểm** của Giám đốc/QLKT (mục "Chờ tôi").
- **Bắt buộc hậu kiểm 100 %** các phiếu có một trong các điểm: kết quả **không đạt** · có **thử lại** · có **sai lệch phương pháp** · số liệu **sửa sau khi Xong** · việc **nhập trực tiếp** (không biểu mẫu tính) · cấu hình **dùng có điều kiện** (K09).
- Các phiếu còn lại: hậu kiểm **ngẫu nhiên 10 %** (cấu hình được), tối thiểu 1 phiếu mỗi người mỗi tuần.
- Hạn hậu kiểm **3 ngày làm việc**; quá hạn thì nhắc đỏ.
- Kết quả hậu kiểm: **Đạt** (ghi người, giờ) · **Có vấn đề** → mở sự không phù hợp, có thể phát hành bản thay thế (đã có).
- Chỉ số cho Giám đốc: tỷ lệ phiếu tự phát hành, số phiếu hậu kiểm quá hạn, số phát hiện có vấn đề, tính theo người và theo tháng.

#### 6.9.6. Một người kiêm nhiều vai (ví dụ tiếp nhận kiêm thử, kiêm thu tiền)
- Nút trên mọi màn hình tính theo **tổng quyền** của người đó; "Việc của tôi" gộp đủ các khối (cần nhận, cần thử, chờ tôi kiểm, cần trả, cần thu).
- **Không gửi thông báo cho chính mình** khi người làm bước sau là chính người vừa làm bước trước; màn hình **chuyển thẳng** sang bước tiếp theo, không bắt quay về danh sách.
- Thanh tiến trình và nhật ký vẫn ghi đủ từng bước, ai làm, lúc nào – để sau này tra lại không khác gì nhiều người làm.

#### 6.9.7. Tiêu chuẩn và rủi ro
- ISO/IEC 17025 mục 7.8.1.1 yêu cầu kết quả được **xem xét và phê duyệt trước khi phát hành**, **không bắt buộc** hai người khác nhau. Tự kiểm có màn hình xem lại bắt buộc, cộng với hậu kiểm, là cách đáp ứng hợp lý cho phòng ít người. Đánh giá viên có thể hỏi về phân công, nên phải ghi trong sổ tay chất lượng của ASIA: ai được cấp quyền, phạm vi, cách hậu kiểm.
- Rủi ro: phiếu tự phát hành ít được kiểm chéo hơn. Khuyến nghị chỉ dùng khi không có người thứ hai trong ngày, và Giám đốc theo dõi chỉ số ở 6.9.5.

### 6.10. GIAO VIỆC
- Mặc định **không bắt buộc giao**: việc chưa giao hiện trong "Việc của tôi" của mọi người có quyền thử phép thử đó; ai nhận làm thì thành người làm.
- Trưởng phòng giao trước được (từng việc, cả mẫu, cả phiếu, theo phép thử).
- Người được giao **vắng** (không đăng nhập từ 1 ngày làm việc trở lên) mà việc đã tới hạn → việc hiện lại cho cả phòng với nhãn "người được giao vắng".

### 6.11. TIỀN
- Thành tiền theo **việc thực có** (đã làm ở Đợt A): hủy việc thì giảm, thêm việc thì tăng. Hủy khi đã tốn vật tư: tùy chọn "vẫn tính phí" kèm lý do.
- Trả kết quả khi chưa thu đủ: **cảnh báo, không chặn** (khuyến nghị); người trả bấm "Vẫn trả" và ghi lý do.
- Phát hành từng phần không làm đổi tiền.

### 6.12. ĐỢT NHẬN (gỡ T9)
- "Nhận cùng đợt": một lần khai cho cùng khách hoặc cùng công trình nhiều nhóm vật liệu → phần mềm tạo **nhiều phiếu yêu cầu** (mỗi nhóm một số phiếu, đúng mẫu đang dùng), gắn **một mã đợt**.
- Theo mã đợt có: một màn hình tiến độ chung, **thu tiền gộp**, **trả kết quả gộp** (một lần ghi nhận, một gói PDF).

---

## 7. QUY TẮC TÍNH TIẾN ĐỘ, HẠN, TRỄ, ƯU TIÊN

### 7.1. Ngày dự kiến xong của một việc
`ngày nhận + max(thời gian chuẩn của chỉ tiêu trong danh mục, tổng công đoạn) + 1 ngày kiểm`, tính theo ngày làm việc (bỏ thứ Bảy, Chủ nhật và ngày nghỉ lễ trong Cấu hình chung). Khi công đoạn đã bắt đầu thì tính lại theo giờ thật. Khi có tạm dừng thì cộng thêm số ngày đã dừng.

### 7.2. Hạn trả
- **Hạn của việc** = ngày dự kiến xong, hoặc hạn riêng do Tiếp nhận hứa với khách (sửa được, có lý do).
- **Hạn của phiếu** = hạn lớn nhất trong các việc còn hiệu lực. Phiếu in và màn hình hiện thêm "hạn từng phần" khi các hạn chênh nhau trên 3 ngày (ví dụ keo dán gạch).
- **Trễ** tính theo từng việc. Màu theo Odoo: xanh còn hạn · cam hôm nay · đỏ quá hạn.

### 7.3. Ưu tiên
- Ba mức: Thường · **Gấp** (khách yêu cầu, có thể tính phí – Giám đốc quyết) · **Thử lại/bị trả lại** (tự gắn).
- "Việc của tôi" và Bảng công việc xếp theo: quá hạn → gấp → hạn gần → còn lại.

### 7.4. Tiến độ tổng hợp
- Đếm theo việc còn hiệu lực (bỏ việc hủy; việc thử lại tính là một việc).
- "Dự kiến xong hết" = ngày dự kiến muộn nhất của các việc chưa xong.

---

## 8. MA TRẬN TÌNH HUỐNG (102 tình huống)
*Mỗi dòng sẽ thành một bài kiểm thử tự động. Cột "Có" ghi tình trạng hiện nay: ✓ đã có và giữ · ◐ có một phần, sửa · ✚ làm mới.*

### 8.1. Nhận mẫu và xem xét yêu cầu (ISO 7.1, 7.4)
| # | Tình huống | Thiết kế xử lý | Có |
|---|---|---|---|
| N01 | Khách gửi nhiều nhóm vật liệu một lần | Đợt nhận → nhiều phiếu, một mã đợt | ✚ |
| N02 | Mẫu ít hơn số cần (K05) | Đỏ "không đủ để thử"; chỉ nhận khi khách đồng ý, có ghi | ✓ |
| N03 | Đủ thử nhưng thiếu phần dự phòng | Vàng; nhận được; ghi "không thử lại được nếu lệch" | ✓ |
| N04 | Tên mẫu mâu thuẫn thuộc tính (K04) | Cảnh báo; bắt xác nhận với khách | ✓ |
| N05 | Mẫu không đúng điều kiện (vỡ, ẩm, niêm phong rách) – ISO 7.4.3 | Ghi tình trạng; chọn "nhận và ghi chú" hoặc tạm dừng – chờ khách xác nhận | ◐ |
| N06 | Chỉ tiêu ngoài năng lực đã công bố | Gợi ý thuê ngoài; bắt ghi khách đồng ý | ✓ |
| N07 | Chỉ tiêu có cấu hình chưa duyệt hoặc căn cứ 🔴 | **Cảnh báo ngay lúc nhận**: "chưa phát hành phiếu được – hẹn khách sau khi QLKT xác minh"; báo QLKT | ✚ (gỡ T7) |
| N08 | Không có ai đủ năng lực cho phép thử | Cảnh báo lúc nhận (ISO 6.2) | ✚ |
| N09 | Thiết bị cần cho phép thử đang hết hạn hoặc hỏng | Cảnh báo lúc nhận; gợi ý hạn trả lùi | ✚ |
| N10 | Khách yêu cầu gấp | Nhãn Gấp; ưu tiên trên mọi danh sách | ✚ |
| N11 | Khách hẹn hạn riêng cho từng chỉ tiêu | Sửa hạn từng việc (lý do) | ✚ |
| N12 | Khách gửi thêm mẫu sau khi đã nhận | Thêm mẫu bổ sung (lý do) | ✓ |
| N13 | Khách thêm chỉ tiêu | Thêm việc (lý do); tiền tăng | ✓ |
| N14 | Khách bỏ chỉ tiêu | Hủy việc (lý do); tiền giảm; tùy chọn vẫn tính phí | ◐ |
| N15 | Khách hủy cả phiếu | Hủy phiếu khi chưa phát hành phiếu kết quả nào | ✓ |
| N16 | Nhập nhầm khách hoặc ngày nhận | Sửa được khi chưa phát hành phiếu kết quả; có nhật ký | ◐ |
| N17 | Khách chưa có trong danh mục | Tạo nhanh ngay trong màn hình nhận | ✓ |
| N18 | Giá lệch quá giới hạn (K11) | Cần Giám đốc | ✓ |
| N19 | In lại tem, tem hỏng | In lại; nhật ký ghi số lần in | ◐ |

### 8.2. Chuẩn bị (sấy, ngâm, dưỡng hộ)
| # | Tình huống | Xử lý | Có |
|---|---|---|---|
| P01 | Bắt đầu sấy nhầm mẫu | Hủy bắt đầu trong 30 phút; sau đó có lý do | ✚ |
| P02 | Kết thúc sớm hơn quy định (K08) | Bắt lý do → sai lệch phương pháp in trên phiếu | ✓ |
| P03 | Để quá giờ (ngâm 3 ngày thành 5 ngày) | Nếu phương pháp có giới hạn trên → cảnh báo sai lệch; nếu không → ghi nhận | ✚ |
| P04 | Tủ sấy/bể ngâm không ghi nhiệt độ trong ngày | Nhắc ghi; tủ sấy/bể ngâm có giới hạn riêng (105–110 °C, 27 ± 2 °C) | ◐ |
| P05 | Cùng lúc 20 mẫu vào sấy | Chọn nhiều → một lần bấm | ✓ |
| P06 | Đủ giờ lúc đêm/ngày nghỉ | Nhắc vào đầu ca làm việc kế tiếp | ✚ |
| P07 | Mẫu keo dưỡng hộ 28 ngày | Đếm ngày "3/28"; nhắc trước 1 ngày | ✚ |

### 8.3. Thử và nhập kết quả
| # | Tình huống | Xử lý | Có |
|---|---|---|---|
| E01 | Thử nhiều mẫu của nhiều phiếu cùng máy | Chọn nhiều việc cùng phép thử → một bảng nhập | ◐ |
| E02 | Gõ số kiểu Việt Nam hoặc dán từ Excel/máy | Đọc đúng; số mơ hồ (4.710) thì hỏi lại | ✓ |
| E03 | Số ngoài dải hợp lý (K01) | Chặn "Xong", hiện ô đỏ | ✓ |
| E04 | Viên lệch quá giới hạn → thử lại | Tự tạo lần mới; thiếu dự phòng → tự tạm dừng chờ mẫu | ✓/✚ |
| E05 | Số liệu "quá đẹp" (K12) | Cảnh báo khi kiểm | ✓ |
| E06 | Mất mạng giữa chừng | Giữ trên máy, tự gửi lại | ✓ |
| E07 | Hai người cùng mở nhập một việc | Khóa mềm: người sau chỉ xem, hoặc "Tiếp quản" (nhật ký) | ✚ |
| E08 | Ghi giấy rồi nhập lại | In phiếu ghi theo mẻ; chụp ảnh bắt buộc (K13) | ✓ |
| E09 | Thiết bị đo hết hạn giữa mẻ | Chặn "Xong" với thiết bị đó; đổi thiết bị hoặc tạm dừng | ◐ |
| E10 | Môi trường ngoài giới hạn phép thử (K07) | Ghi lý do → sai lệch phương pháp | ✓ |
| E11 | Nhập xong phát hiện nhầm (chưa kiểm) | Sửa số liệu có lý do; giữ bản cũ (K10) | ✓ |
| E12 | Chỉ tiêu không có biểu mẫu tính | Nhập kết quả trực tiếp; nhãn "kiểm kỹ" | ✓ |
| E13 | Mẫu vỡ khi thử, không cho kết quả | "Không thử được" → thử lại bằng dự phòng hoặc hủy việc có lý do | ✚ |
| E14 | Người thử chưa có chứng chỉ phép thử này | Cảnh báo (ISO 6.2); Trưởng phòng chấp nhận có lý do | ✚ |
| E15 | Bỏ một mẫu ra khỏi mẻ để thử sau | Bỏ ra → việc về ③ | ✓ |
| E16 | Kết thúc ngày còn mẻ chưa đóng | Nhắc người thử; mẻ không tự mất số | ✓ |
| E17 | Thử lại quá 3 lần | Cần Trưởng phòng đồng ý | ✚ |

### 8.4. Kiểm
| # | Tình huống | Xử lý | Có |
|---|---|---|---|
| K-01 | Việc xong ngày 1, việc khác của mẫu còn 28 ngày | Kiểm ngay việc đã xong | ✚ (gỡ T1) |
| K-02 | Trưởng phòng tự thử 1 trong 5 chỉ tiêu | Chỉ việc đó cần người khác kiểm | ✚ (gỡ T2) |
| K-03 | Không có người kiểm hợp lệ (cùng người) | Báo sớm lúc giao; dùng ủy quyền hoặc Giám đốc | ✚ |
| K-04 | Trả lại một việc | Chỉ việc đó về ③; việc khác giữ "Đã kiểm" | ◐ |
| K-05 | Người kiểm muốn thử lại (kết quả bất thường) | Yêu cầu thử lại (lý do); lần cũ "không dùng" | ✚ |
| K-06 | Cấu hình có điều kiện (K09) hoặc phiếu giấy chưa ảnh (K13) | Tick xác nhận đã xem | ✓ |
| K-07 | Kiểm nhiều việc một lúc | Chọn nhiều; việc có cảnh báo phải mở xem | ◐ |
| K-08 | Kiểm xong phát hiện sai trước khi phát hành | Bỏ kiểm (lý do) → về ④ hoặc ③ | ✚ |

### 8.5. Phát hành và trả kết quả (ISO 7.8)
| # | Tình huống | Xử lý | Có |
|---|---|---|---|
| R01 | Khách cần gấp phần đã xong | Phiếu từng phần (lý do) | ✚ (gỡ T3) |
| R02 | Thầu phụ trễ | Phiếu từng phần; phần thầu phụ ở phiếu bổ sung | ✚ (gỡ T4) |
| R03 | Việc bị hủy | Phiếu ghi "không thực hiện – lý do" | ✚ |
| R04 | Duyệt 50 phiếu | Tạo PDF chạy nền, có tiến độ; phiếu lỗi không làm hỏng phiếu khác | ✚ (B07) |
| R05 | Sai sau phát hành | Bản thay thế đúng phiếu chứa việc đó; QR báo phiếu cũ bị thay | ✓/◐ |
| R06 | Khách yêu cầu sửa tên mẫu sau phát hành | Bản thay thế, không thử lại | ✓ |
| R07 | Trả khi chưa thu đủ tiền | Cảnh báo, ghi lý do | ✚ |
| R08 | Trả nhiều lần (từng phần, bổ sung) | Mỗi phiếu ghi nhận trả riêng | ✓ |
| R09 | Khách quét QR phiếu cũ đã bị thay | Hiện "đã được thay bằng …" | ✓ |
| R10 | Khách không đến nhận / không phản hồi | Nhắc sau 7 ngày; ghi "đã báo" | ✚ |
| R11 | In kết luận khi chỉ có một phần | Chỉ kết luận phần có trên phiếu | ✚ |
| R12 | Phiếu cần in ảnh chữ ký | Theo cấu hình của Giám đốc (đã có) | ✓ |

### 8.6. Ngoại lệ về con người, thiết bị, cấu hình, chất lượng
| # | Tình huống | Xử lý | Có |
|---|---|---|---|
| X01 | Thử nghiệm viên nghỉ ốm | Việc tới hạn hiện cho cả phòng; giao lại một thao tác | ✚ |
| X02 | Trưởng phòng hoặc Giám đốc đi vắng | Ủy quyền có thời hạn | ✓ |
| X03 | Máy hỏng | Tạm dừng hàng loạt theo thiết bị; tiếp tục hàng loạt | ✚ |
| X04 | Thiết bị sắp hết hạn hiệu chuẩn | Nhắc trước 30 ngày; Việc của tôi của QLKT | ✓ |
| X05 | Cấu hình mới có hiệu lực giữa chừng | Việc giữ phiên bản theo ngày nhận | ✓ |
| X06 | Phát hiện cấu hình sai sau khi đã phát hành nhiều phiếu | Truy vết → sự không phù hợp → giữ phiếu đang chờ, bản thay thế | ✓/◐ |
| X07 | Sự không phù hợp (ISO 7.10) | Tạm dừng các việc liên quan; giữ phát hành đến khi Giám đốc quyết | ✚ |
| X08 | Khiếu nại của khách (ISO 7.9) | Ghi khiếu nại từ phiếu kết quả → sự không phù hợp | ◐ |
| X09 | Sửa thời gian công đoạn trong cấu hình khi mẫu đang ngâm | Việc đang chạy giữ thời gian đã chốt | ✓ |
| X10 | Người dùng bị khóa tài khoản khi còn việc | Việc chuyển thành "chưa giao"; báo Trưởng phòng | ✚ |
| X11 | Đổi cách kiểm (A/B) hoặc cấp, thu hồi quyền làm trọn khi đang có việc | Áp cho việc chưa kiểm; ghi nhật ký | ✚ |
| X12 | Sao lưu/khôi phục | Như Tài liệu 07 | ✓ |

### 8.7. Đồng thời, quyền, dữ liệu
| # | Tình huống | Xử lý | Có |
|---|---|---|---|
| D01 | Hai người bấm "Duyệt" cùng lúc | Máy chủ chỉ nhận lần đầu; người sau thấy "đã được A duyệt lúc …" | ◐ |
| D02 | Kéo thẻ khi không đủ điều kiện | Thẻ bật về chỗ cũ, hiện lý do cụ thể | ✚ |
| D03 | Người không có quyền mở đường dẫn | Trang "không có quyền" có nói cần quyền gì | ✓ |
| D04 | Trang đang mở thì dữ liệu đổi (người khác đã làm) | Thao tác bị từ chối kèm "đã có thay đổi, tải lại" | ✚ |
| D05 | 2.000 mẫu/tháng (khoảng 10.000 việc) | Danh sách phân trang, bảng thẻ giới hạn theo bộ lọc, đếm bằng một truy vấn (B08, B09) | ✚ |
| D06 | Tìm theo số điện thoại khách | Ctrl+K tìm cả liên hệ | ◐ |
| D07 | Quét QR tem bằng máy tính bảng | Mở thẳng mẫu và hiện việc tới hạn của mẫu | ◐ |
| D08 | Dữ liệu cũ trước khi đổi thiết kế | Chuyển đổi một lần, có kiểm đếm (mục 16) | ✚ |
| D09 | Xuất nhật ký cho đánh giá viên | Xuất Excel theo khoảng ngày, đối tượng | ✚ |
| D10 | Mã mẫu, số phiếu không được nhảy số | Bộ đếm như hiện nay; hủy không lấy lại số | ✓ |
| D11 | Đổi giờ máy chủ, múi giờ | Mọi giờ lưu theo giờ chuẩn quốc tế, hiện giờ Việt Nam | ✓ |
| D12 | Người dùng điện thoại, màn hình hẹp | Mọi màn hình chính có kiểu thẻ cho màn hình hẹp | ◐ |
| D13 | Lặp thao tác do bấm 2 lần | Nút khóa khi đang gửi; máy chủ chống lặp | ◐ |
| D14 | Hết phiên đăng nhập khi đang nhập | Giữ nháp trên máy; đăng nhập lại rồi gửi tiếp | ◐ |
| D15 | Phiếu yêu cầu có 30 mẫu × 10 chỉ tiêu | Ma trận cuộn được, cố định cột mã mẫu, lọc theo chỉ tiêu | ✚ |


---

### 8.8. Một người làm trọn quy trình, kiêm nhiều vai
| # | Tình huống | Xử lý | Có |
|---|---|---|---|
| O01 | Cả ngày chỉ một người ở phòng | Người có quyền "Làm trọn quy trình" đi liền từ nhận đến phát hành; tự kiểm bắt buộc; hậu kiểm sau | ✚ |
| O02 | Người không có quyền làm trọn mà không còn ai kiểm | Việc ở "Có kết quả"; phần mềm báo "cần Giám đốc kiểm hoặc cấp quyền làm trọn"; Giám đốc kiểm được từ điện thoại | ✚ |
| O03 | Người làm trọn vừa nhập xong bấm phát hành ngay | Bắt chờ tối thiểu 10 phút (cấu hình được) | ✚ |
| O04 | Người làm trọn nhưng có người thứ hai muốn kiểm | Bấm "Gửi người khác kiểm" → đi theo cách A | ✚ |
| O05 | Kết quả không đạt khi tự phát hành | Phát hành được; tự vào hậu kiểm 100 % | ✚ |
| O06 | Hậu kiểm phát hiện sai | Sự không phù hợp → bản thay thế (đã có), báo khách | ✓/✚ |
| O07 | Quyền làm trọn hết thời hạn giữa chừng | Việc đang ở "Có kết quả" chờ người kiểm khác; báo Giám đốc | ✚ |
| O08 | Thu hồi quyền làm trọn | Từ lúc thu hồi, tự kiểm bị chặn; phiếu đã phát hành giữ nguyên | ✚ |
| O09 | Một người kiêm tiếp nhận, thử và thu tiền | Nút theo tổng quyền; không tự báo cho mình; chuyển thẳng bước sau | ✚ |
| O10 | Phiếu chỉ một người làm hết | Phiếu in một ô ký "Thử nghiệm và phê duyệt" | ✚ |
| O11 | Hậu kiểm quá 3 ngày | Nhắc đỏ Giám đốc/QLKT | ✚ |
| O12 | Quyền làm trọn chỉ cho nhóm gạch, người đó thử cát | Không tự kiểm được việc cát; cần người khác | ✚ |

## 9. HÀNH TRÌNH THEO VAI TRÒ – TRƯỚC VÀ SAU

| Vai | Việc tiêu biểu | Hiện nay | Sau thiết kế |
|---|---|---|---|
| Tiếp nhận | Nhận 2 mẫu gạch 3 chỉ tiêu | 6 màn hình, 3 menu | 1 màn hình: Phiếu yêu cầu › Tạo › lưới khai mẫu › **Nhận mẫu** (tem tự in, cảnh báo sớm hiện ngay) |
| Tiếp nhận | Khách gọi hỏi "bao giờ xong?" | Tra cứu › mở mẫu › đọc các bảng | Ctrl+K gõ số điện thoại hoặc mã → thanh tiến trình + "dự kiến xong hết 03/12" |
| Thử nghiệm viên | Buổi sáng thử nén cho 6 mẫu của 3 phiếu | Hôm nay › Mở phiên thử (thiết bị, nhiệt độ) › nhập › Xong từng mẫu › Kết thúc phiên | Việc của tôi › "Nén gạch · 6 mẫu" **[Thử cùng lúc]** › nhập › Xong |
| Thử nghiệm viên | Kết thúc sấy 10 mẫu | Hôm nay › nhóm công đoạn › tick › kết thúc | Việc của tôi › "Sấy đủ giờ · 10" **[Kết thúc]** |
| Trưởng phòng | Sáng xem tình hình | Hôm nay (tất cả) + Mẫu & giao việc + Soát xét | Bảng công việc: 7 cột, lọc sắp trễ, tạm dừng |
| Trưởng phòng | Kiểm kết quả | Soát xét (chờ cả mẫu xong) | Việc của tôi › "Chờ tôi kiểm · 8" › xem cạnh mức yêu cầu › Kiểm |
| Giám đốc | Duyệt phát hành | Duyệt › chọn mẫu › Duyệt | Việc của tôi › "Chờ duyệt · 12 mẫu (3 có cảnh báo)" › Duyệt các mẫu bình thường một lần, mở 3 mẫu cảnh báo |
| Tiếp nhận | Trả kết quả và thu tiền | Mẫu › ghi nhận trả; Phiếu › thu tiền | Phiếu yêu cầu › nút chính **Trả kết quả** › sau đó **Thu tiền** |
| QLKT | Máy nén hỏng | Không có cách dừng việc | Thiết bị › **Báo hỏng** → tạm dừng 7 việc; sửa xong › **Tiếp tục 7 việc** |
| **Một người làm trọn** | Nhận 1 phiếu gạch, thử, phát hành, trả, thu tiền trong ngày | Không làm được: bốn mắt chặn tự soát xét, tự duyệt | Một trang **Bàn làm việc**: Nhận mẫu → Nhập kết quả → Xong → (chờ 10 phút) → **Tự kiểm và phát hành** → Trả kết quả → Thu tiền |
| Giám đốc | Hậu kiểm phiếu tự phát hành | – | Việc của tôi › "Chờ hậu kiểm · 4 (2 bắt buộc)" › xem › Đạt / Có vấn đề |

---

## 10. ĐIỀU HƯỚNG, MENU, TÌM NHANH, QUÉT TEM

### 10.1. Menu theo quy trình (sửa 02/12/2026 theo Tài liệu 12 mục 4)
Mỗi mục là **một danh sách có bộ lọc sẵn** ở đúng tầng (Phiếu · Mẫu · Chỉ tiêu), cùng tên với thanh bước.

| Mục | Danh sách (tầng) | Ai thấy (vai mặc định) |
|---|---|---|
| **Việc của tôi** | Việc theo vai, tô 3 màu hạn (đỏ quá hạn · vàng hôm nay · xanh còn hạn); hậu kiểm, duyệt giá, chờ trả, công nợ nằm ở Chờ tôi | Mọi người |
| **1 · Nhận mẫu** | Phiếu (lọc Nháp / báo giá, Đang thử…); nút **+ Nhận mẫu mới** (nhiều nhóm tự tách phiếu) | Tiếp nhận, Trưởng phòng, Giám đốc |
| **2 · Chờ thử** | Chỉ tiêu ở bước Chờ thử, lọc theo phép thử; tick 1 hoặc nhiều → Nhập kết quả; nút Thuê ngoài, Phiếu ghi giấy | Thử nghiệm viên, Trưởng phòng |
| **3 · Chờ kiểm** | Chỉ tiêu Có kết quả; tick → Kiểm; Trả lại / Thử lại | Người có quyền kiểm |
| **4 · Chờ duyệt** | Mẫu Chờ duyệt (x/y chỉ tiêu đã kiểm); duyệt đủ / từng phần, nhiều mẫu một lần | Giám đốc |
| **5 · Trả và thu tiền** | Thẻ Chờ trả (tick nhiều phiếu → Trả) · Công nợ (tick phiếu → Thu gộp) | Tiếp nhận, Kế toán |
| **Tra cứu** | Thẻ Mẫu · Chỉ tiêu, không lọc sẵn; xuất Excel | Mọi người |
| **▸ Quản lý** (thu gọn) | Chất lượng · Kỹ thuật · Danh mục (+ Gói chỉ tiêu) · Quản trị | Theo quyền |

Quy tắc: mục menu là **nơi chốn**, việc tạo mới là **nút trong trang**; đường dẫn cũ tự chuyển hướng (`app/next.config.ts`). Nguồn duy nhất: `app/src/lib/menu.ts`.

### 10.2. Tìm nhanh (Ctrl+K) và quét tem
- Tìm theo: mã mẫu, số phiếu yêu cầu, số phiếu kết quả, tên khách, số điện thoại liên hệ, số tem niêm phong, mã đợt.
- Quét QR tem bằng camera máy tính bảng (nút 📷 trên thanh trên) → mở mẫu, khung bên hiện **việc tới hạn của mẫu** và nút đúng bước.

### 10.3. Vị trí cố định trên mọi hồ sơ
Thanh trên: đường dẫn (Phiếu yêu cầu › 00012…) · tiêu đề + nhãn · **thanh tiến trình** · bên phải là **một nút chính** và nút "⋯" (thao tác ít dùng). Thân: nội dung bên trái, nhật ký bên phải (màn hình hẹp thì nhật ký xuống dưới).

---

## 11. ĐẶC TẢ TỪNG MÀN HÌNH
*Khuôn cho mỗi màn hình: Mục đích · Ai dùng · Vào từ · Nội dung · Nút chính/phụ · Trạng thái rỗng · Lỗi · Không có quyền · Màn hình hẹp.*

### 11.1. Việc của tôi (M1)
- **Mục đích:** mở ra là biết làm gì tiếp, không phải đi tìm.
- **Nội dung, theo thứ tự:**
  1. **Làm ngay**, gom theo phép thử: "Nén gạch đất sét · 6 mẫu · 3 phiếu" [Thử cùng lúc]; "Sấy đủ giờ · 10 mẫu" [Kết thúc]; "Bị trả lại · 1" [Sửa] (hiện lý do); "Thử lại · 2" (nhãn ⚠, hiện tình trạng mẫu dự phòng).
  2. **Đang chạy:** sấy/ngâm/dưỡng, đếm ngược, sắp xếp theo giờ xong.
  3. **Chờ tôi:** việc cần tôi kiểm, mẫu cần tôi duyệt (số mẫu có cảnh báo), việc tạm dừng tôi theo dõi (màu theo hạn), thiết bị tôi phụ trách sắp hết hạn, phiếu cần báo khách lùi hạn.
  4. **Sắp tới:** việc tới hạn ngày mai.
  5. Giám đốc và Trưởng phòng: thêm dải **chỉ số** (trễ hạn %, việc tạm dừng, chờ duyệt, nợ quá 30 ngày).
- **Bộ lọc:** Của tôi / Cả phòng; theo phép thử.
- **Rỗng:** "Không có việc nào cần làm ngay. Việc tới hạn tiếp theo: …".
- **Hẹp:** các khối xếp dọc; nút ít nhất 44 px.

### 11.2. Danh sách phiếu yêu cầu (M2)
- Cột: số phiếu · khách · nhóm · ngày nhận · **thanh tiến độ nhỏ** · hạn (màu) · thành tiền/còn nợ · nhãn (gấp, tạm dừng, một phần).
- Lọc nhanh: Đang làm · Chờ phát hành · Chờ trả · Còn nợ · Tạm dừng · Quá hạn · Của khách … ; tìm; phân trang 50 dòng.
- Nút chính: **Tạo phiếu**; phụ: **Nhận cùng đợt**, Xuất Excel.

### 11.3. Bàn làm việc của phiếu yêu cầu (M3) – màn hình trung tâm
```
┌──────────────────────────────────────────────────────────────────────────────────┐
│ Phiếu yêu cầu › 00012.26/VLXD.ASIA-ICB   [Gấp] [Phát hành một phần]              │
│ Công ty Chứng nhận ICB · Gạch đất sét · nhận 26/11 · hạn 03/12 · đợt Đ26-0007     │
│ [Nháp✓]›[Đã nhận✓]›[■ Đang thử ■]›[Chờ phát hành]›[Đã phát hành]›[Hoàn tất]        │
│ 7/9 việc xong · 1 đang ngâm (xong 15:00 28/11) · 1 tạm dừng: chờ khách gửi mẫu     │
│ [3 phiếu KQ] [Còn nợ 1.200.000] [2 tệp] [Nhật ký 14]  [▶ Duyệt phát hành 2 mẫu] [⋯]│
├───────────────────────────────────────────────────────┬──────────────────────────┤
│ Thẻ: Tiến độ | Mẫu | Chỉ tiêu và giá | Phiếu kết quả | Tiền | Tệp │ NHẬT KÝ           │
│ TIẾN ĐỘ (ma trận, bấm ô mở khung việc)                │ Ghi chú… | Nhắn | 📎     │
│           Kích thước  Nén       Uốn       Hút nước    │ 10:02 Lan: Xong nén M12   │
│ M26-0012  ● đã kiểm   ◆ chờ kiểm ◐ ngâm 2/3 ⏸ chờ mẫu  │ 09:40 Hoa: khách gửi thêm │
│ M26-0013  ● phát hành ● phát hành ● phát hành ● phát hành│  mẫu thứ 2 ngày 29/11  │
│ Chú giải: ○ chờ chuẩn bị ◐ đang chuẩn bị ▲ tới hạn ◆ có kết quả ● đã kiểm         │
│           ✓ đã phát hành ⏸ tạm dừng ⚠ thử lại ✕ hủy (kèm chữ, không chỉ màu)       │
└───────────────────────────────────────────────────────┴──────────────────────────┘
```
- **Nút chính** chọn theo thứ tự ưu tiên: Nhận mẫu → Duyệt phát hành (nếu người xem có quyền và có mẫu sẵn sàng) → Phát hành phần đã kiểm → Trả kết quả → Thu tiền → (không có nút).
- **Nút thông minh:** số phiếu kết quả, còn nợ, số tệp, số nhắc việc đang mở.
- **Thẻ Mẫu:** lưới mẫu (khai và sửa khi nháp; sau khi nhận chỉ sửa thông tin in); tem; phân viên; lưu mẫu.
- **Thẻ Chỉ tiêu và giá:** dòng giá, sửa giá (K11), thuê ngoài.
- **Thẻ Phiếu kết quả:** danh sách đủ/từng phần/bổ sung/thay thế, trạng thái trả.
- **Thẻ Tiền:** thu tiền, lịch sử thu.
- **Menu "⋯":** thêm mẫu, thêm/hủy chỉ tiêu, hủy mẫu, tạm dừng cả phiếu, in tem, biên bản thử nghiệm, hủy phiếu.
- **Nhật ký (bên phải):** mọi thay đổi do phần mềm ghi; **Ghi chú** nội bộ; **Nhắn** (nhắc tên người – họ nhận trong chuông); đính tệp (email khách, ảnh Zalo, biên bản giao mẫu).
- **Lỗi:** thao tác không đủ điều kiện thì hiện ngay cạnh nút: "Chưa duyệt được: M26-0012 còn việc 'Hút nước' tạm dừng. Phát hành từng phần?".
- **Hẹp:** ma trận đổi thành danh sách theo mẫu, mỗi mẫu một thẻ có thanh nhiều đoạn.

### 11.4. Khung chi tiết việc (M4) – mở bên phải khi bấm một ô
- Tiêu đề: M26-0012 · Nén · thanh 6 bước của việc · nhãn.
- Thông tin: phân viên · biểu mẫu (phiên bản) · hạn · người làm [đổi] · mẻ thử · thiết bị, môi trường.
- **Một nút chính đúng bước:** Bắt đầu sấy / Kết thúc công đoạn / Nhập kết quả / Kiểm / Trả lại / Yêu cầu thử lại.
- Phụ: Tạm dừng · Hủy việc · Giao cho … · Xem lịch sử số liệu · In phiếu ghi giấy.
- Kết quả (khi có): kết quả cạnh mức yêu cầu, cờ, số đo gốc thu gọn.

### 11.5. Nhập kết quả / Thử cùng lúc (M5) – thay màn hình phiên thử
- Dòng đầu: phép thử · thiết bị [Đổi] · phòng, nhiệt độ – độ ẩm [Đổi] · cách ghi (trực tiếp/giấy).
- Mỗi mẫu một thẻ như hiện nay (đã tốt: tính ngay khi gõ, dán khối, giữ nháp, sửa có lý do), thêm: nhãn thử lại, ghi chú phân viên, nút **Không thử được** (E13), khóa mềm (E07).
- Cuối trang: "Xong 4/6 · [Xong tất cả mẫu đủ số]".
- Máy tính bảng: kiểu thẻ một cột; bàn phím số; ô 44 px.

- **Khi người nhập có quyền "Làm trọn quy trình":** bấm Xong thì màn hình đi thẳng sang **Tự kiểm (M14)** cho các việc vừa xong; không phải quay về danh sách.

### 11.6. Bảng công việc (M6) – kanban theo việc
- **Cột:** Chờ chuẩn bị · Đang chuẩn bị · Tới hạn thử · Có kết quả (chờ kiểm) · Đã kiểm (chờ phát hành) · Thuê ngoài · Tạm dừng. Phát hành rồi thì rời bảng.
- **Thẻ:** mã mẫu · chỉ tiêu · khách · hạn (màu) · người làm (ảnh tắt) · nhãn. Các thẻ cùng mẫu nằm liền nhau, cùng viền màu; nút "Gom theo phiếu/mẫu" (chia hàng ngang).
- **Kéo thả** = bước tiếp theo, nhưng chỉ khi bước đó không cần nhập thêm. Kéo sang "Có kết quả" thì mở màn hình nhập; kéo không hợp lệ thì thẻ bật về và hiện lý do (D02).
- **Chọn nhiều** → Giao cho … / Thử cùng lúc / Tạm dừng / Kiểm.
- **Lọc:** Của tôi · Phép thử · Khách/phiếu · Gấp · Sắp trễ · Người được giao vắng.
- Giới hạn: mỗi cột hiện 50 thẻ, có "xem thêm" (D05).

### 11.7. Kiểm và duyệt phát hành (M7)
- Danh sách **theo mẫu**; trong mẫu là các việc ở ④ (chờ kiểm) hoặc ⑤ (chờ phát hành). Mẫu không có cảnh báo xếp nhóm "bình thường – duyệt một lần".
- Mỗi việc: kết quả cạnh mức yêu cầu, cờ, người thử, mẻ, nút xem số đo gốc, xem trước PDF.
- Nút: **Kiểm** (từng việc hoặc nhiều việc) · **Trả lại** · **Yêu cầu thử lại** · **Duyệt phát hành** (theo mẫu: đủ / từng phần – hộp thoại M8).
- Duyệt nhiều phiếu: tạo PDF chạy nền, hiện tiến độ, làm việc khác trong lúc chờ.

### 11.8. Hộp thoại phát hành (M8)
- Hiện: các việc sẽ in ✔, các việc chưa xong ✘ (lý do, dự kiến xong).
- Nếu còn việc chưa xong → chọn **Phát hành từng phần** (bắt buộc lý do: khách yêu cầu / chờ thầu phụ / phép thử dài / khác) hoặc **Chờ đủ**.
- In kết luận? (theo phiếu yêu cầu); xem trước PDF; nút **Duyệt phát hành**.

### 11.9. Hộp thoại tạm dừng (M9)
Áp cho: việc / mẫu / phiếu / theo thiết bị. Chọn lý do (danh sách 6.2) · người theo dõi · ngày hẹn xem lại · ghi chú · đính kèm.

### 11.10. Trả kết quả (M10)
Chọn phiếu kết quả chưa trả · cách trả (email/tải về/bản in/Zalo) · người nhận · cảnh báo còn nợ (R07) · nút **Ghi nhận đã trả**. Khi làm gửi email (A8), cũng dùng màn hình này.

### 11.11. Nhận cùng đợt (M11)
Chọn khách/công trình → thêm từng nhóm vật liệu (mỗi nhóm một lưới khai mẫu và chỉ tiêu) → **Nhận mẫu tất cả** → tạo các phiếu, một mã đợt, in tem tất cả.

### 11.12. Trang mẫu (M12)
Giữ như hiện nay (thông tin, lịch sử số liệu gốc, giao nhận, phiếu kết quả, biên bản thử nghiệm), thêm thanh nhiều đoạn và nhật ký bên phải giống M3.

### 11.13. Thiết bị (M13 – bổ sung trên trang thiết bị đang có)
Nút **Báo hỏng / Ngừng dùng** → tạm dừng các việc đang chờ thiết bị này (M9 điền sẵn); **Dùng lại** → hỏi tiếp tục các việc đang chờ.

---

### 11.14. Tự kiểm và phát hành (M14)
- Chỉ hiện với người có quyền "Làm trọn quy trình" trong phạm vi đã cấp.
- Nội dung: các việc sắp phát hành (kết quả cạnh mức yêu cầu, số đo gốc, cờ, sai lệch, lịch sử sửa); 3 ô tick bắt buộc; đồng hồ chờ tối thiểu (nếu còn); xem trước PDF.
- Nút chính **Tự kiểm và phát hành**; phụ **Gửi người khác kiểm**; tùy chọn **Phát hành từng phần** (giống M8).
- Lỗi: chưa tick đủ → nút bị chặn, ghi rõ ô nào chưa tick; còn thời gian chờ → "Còn 6 phút – làm việc khác, phần mềm sẽ nhắc".

### 11.15. Hậu kiểm (M15)
- Danh sách phiếu tự phát hành chờ hậu kiểm: bắt buộc (lý do: không đạt, thử lại, sai lệch…) và ngẫu nhiên; hạn 3 ngày (màu).
- Mở một phiếu: PDF, số đo gốc, nhật ký tự kiểm (ô đã tick, giờ).
- Nút **Đạt** · **Có vấn đề** (mở sự không phù hợp, gợi ý bản thay thế).
- Chỉ số: tỷ lệ tự phát hành, hậu kiểm quá hạn, số phát hiện, theo người và theo tháng.

### 11.16. Cấp quyền "Làm trọn quy trình" (M16 – Quản trị › Làm trọn quy trình)
Trang riêng **Quản trị › Làm trọn quy trình** (vì Giám đốc không có quyền quản lý người dùng): cấp · phạm vi nhóm vật liệu · thời hạn · lý do · thu hồi có lý do · lịch sử. Chỉ người có quyền *cấp làm trọn* (mặc định Giám đốc) thấy và sửa. Trang Người dùng có thẻ ghi người đó đủ điều kiện hay chưa, kèm đường dẫn tới trang này.

## 12. QUY TẮC GIAO DIỆN CHUNG
| Chủ đề | Quy tắc |
|---|---|
| Nút | Mỗi màn hình **một** nút chính (màu đậm) ở góc phải thanh trên; nút phụ viền mảnh; thao tác nguy hiểm (hủy) màu đỏ, nằm trong "⋯", luôn hỏi lại kèm lý do |
| Màu trạng thái | Xám = chưa làm · tím = đang chuẩn bị · xanh dương = tới hạn · vàng = chờ kiểm/duyệt · xanh lá = xong · cam = tạm dừng · đỏ = trễ/lỗi. **Luôn kèm ký hiệu và chữ** (người mù màu vẫn đọc được) |
| Hạn | Xanh còn hạn · cam hôm nay · đỏ quá hạn (giống Odoo) |
| Chữ | Cỡ chữ thường ≥ 14 px (máy tính bảng ≥ 16 px); nhãn rõ nghĩa; không viết tắt khó hiểu |
| Số và ngày | Kiểu Việt Nam; số cột phải; ngày dd/mm/yyyy |
| Xác nhận | Chỉ hỏi lại với thao tác không lùi được (hủy, phát hành); thao tác lùi được thì làm ngay và hiện "Hoàn tác" trong 10 giây |
| Lỗi | Nói sai gì và cách sửa, ngay cạnh chỗ sai; không hiện mã lỗi kỹ thuật |
| Đang xử lý | Nút khóa và hiện "Đang lưu…"; việc lâu (tạo PDF) chạy nền, có tiến độ |
| Rỗng | Nói việc tiếp theo nên làm (ví dụ "Chưa có mẫu – dán danh sách từ Excel vào lưới") |
| Phím tắt | Ctrl+K tìm · Enter xuống ô · Ctrl+Enter = nút chính · Esc đóng khung |
| Truy cập | Mọi nút có nhãn đọc được; điều khiển được bằng bàn phím; độ tương phản đạt WCAG AA |
| Hiệu năng | Màn hình chính mở dưới 1 giây với 10.000 việc/tháng |
| Nhất quán | Cùng một thao tác ở mọi nơi dùng cùng một tên, biểu tượng và vị trí |

---

## 13. THÔNG BÁO VÀ NHẮC VIỆC
| Sự kiện | Ai nhận | Ở đâu | Mức |
|---|---|---|---|
| Việc tới hạn thử | Người được giao, hoặc người có quyền thử phép thử đó nếu chưa giao | Việc của tôi | thường |
| Công đoạn đủ giờ | Người bắt đầu công đoạn | Việc của tôi + chuông | thường |
| Bị trả lại / yêu cầu thử lại | Người thử | Chuông + Việc của tôi (kèm lý do) | cao |
| Việc chờ kiểm | Người kiểm hợp lệ | Chờ tôi | thường |
| Mẫu chờ duyệt | Người duyệt | Chờ tôi | thường |
| Tạm dừng do tôi theo dõi; quá 3 ngày | Người theo dõi (+ Trưởng phòng khi quá 3 ngày) | Chờ tôi + chuông | cao khi quá hạn |
| Việc sắp trễ (còn 1 ngày) / đã trễ | Người làm + Trưởng phòng | Việc của tôi | cao |
| Thiếu mẫu dự phòng để thử lại | Tiếp nhận | Chuông | cao |
| Thầu phụ quá hẹn | Người phụ trách thầu phụ | Chuông | cao |
| Cấu hình chặn phát hành (lúc nhận mẫu) | QLKT, Giám đốc | Chuông | cao |
| Được nhắc tên trong nhật ký | Người được nhắc | Chuông | thường |
| Phiếu cần báo khách lùi hạn | Tiếp nhận | Chờ tôi | cao |
| Phiếu tự phát hành chờ hậu kiểm; quá 3 ngày | Giám đốc, QLKT | Chờ tôi (+ chuông khi quá hạn) | thường / cao |
| Hết thời gian chờ tự kiểm | Người làm trọn | Chuông | thường |
| Quyền làm trọn sắp hết hạn (7 ngày) | Giám đốc, người được cấp | Chuông | thường |
- Không gửi thông báo cho chính người vừa làm bước trước (6.9.6).
- Chuông gom theo loại, bấm vào là mở đúng chỗ làm. Đếm bằng một truy vấn, lưu đệm 30 giây (B09).
- Gửi email hoặc Zalo cho khách: ngoài phạm vi lần này (A8 – mục 18).

---

## 14. PHÂN QUYỀN THEO THAO TÁC (máy chủ luôn kiểm)
| Thao tác | Quyền (giữ hệ thống quyền hiện có, thêm 5 quyền mới) |
|---|---|
| Tạo phiếu, nhận mẫu, thêm/hủy mẫu và chỉ tiêu, trả kết quả | tiếp nhận |
| Bắt đầu/kết thúc chuẩn bị, nhập kết quả, mẻ thử, sửa số có lý do | thử nghiệm |
| Giao việc | phân công |
| **Tạm dừng / tiếp tục** | ✚ mới: *tạm dừng việc* (mặc định: tiếp nhận, Trưởng phòng, QLKT) |
| Kiểm | soát xét |
| Duyệt phát hành (đủ) | duyệt |
| **Phát hành từng phần** | ✚ mới: *phát hành từng phần* (mặc định: Giám đốc) |
| Bản thay thế | bản thay thế |
| **Đổi cách kiểm A/B** | ✚ mới: chỉ Giám đốc (thuộc cấu hình chung) |
| **Làm trọn quy trình** (tự kiểm, tự phát hành) | ✚ mới: Giám đốc cấp cho **từng người**, có phạm vi và thời hạn (6.9.3) |
| **Hậu kiểm** | ✚ mới: Giám đốc, QLKT (cấp thêm được) |
| Thu tiền | công nợ |
| Báo hỏng thiết bị | thiết bị |
Bốn mắt và các điều kiện ở mục 6 kiểm thêm, độc lập với quyền.

---

## 15. ĐỐI CHIẾU CHỨC NĂNG CŨ → MỚI (không để mất)

### 15.1. Màn hình phần thí nghiệm
| Hiện nay | Sau thiết kế | Ghi chú |
|---|---|---|
| Tổng quan | Đầu trang Việc của tôi (chỉ số) | Giữ tiến độ xây dựng ở trang Hướng dẫn |
| Hôm nay | **Việc của tôi** (`/hom-nay` chuyển hướng) | Thêm Chờ tôi, Sắp tới; gom theo phép thử |
| Mẫu & giao việc | ~~Bảng công việc~~ → **2 · Chờ thử** (Tài liệu 12) | Bỏ giao việc |
| Tiếp nhận (danh sách) | Phiếu yêu cầu | Thêm thanh tiến độ, lọc |
| Tiếp nhận › Tạo | Phiếu yêu cầu › Tạo | Giữ lưới khai mẫu |
| Tiếp nhận › chi tiết | **Bàn làm việc của phiếu** | Thêm thanh tiến trình, ma trận, nhật ký, nút chính |
| Tiếp nhận › Tem | ⋯ › In tem | Giữ |
| Phiên thử (danh sách) | Bỏ danh sách (`/phien-thu` → 2 · Chờ thử); mẻ thử vẫn mở từ trang chỉ tiêu để truy vết | Tài liệu 12 |
| Phiên thử › Mở | Bỏ – tự tạo trong M5 | Thiết bị, môi trường tự điền |
| Phiên thử › chi tiết (nhập) | **Nhập kết quả (M5)** | Giữ mọi tính năng nhập |
| Phiên thử › Phiếu giấy | M5 › In phiếu ghi giấy | Giữ |
| Soát xét | **3 · Chờ kiểm** – kiểm theo chỉ tiêu (`/soat-xet` chỉ còn Tự kiểm và phát hành) | Gỡ T1, T2 |
| Duyệt | **4 · Chờ duyệt** | Thêm từng phần, chạy nền |
| Mẫu › chi tiết | Trang mẫu (M12) | Giữ, thêm nhật ký và thanh tiến độ |
| Mẫu lưu | Bỏ (ASIA ghi sổ ngoài); `/mau-luu` → Chờ trả | Tài liệu 12 |
| Thầu phụ | 2 · Chờ thử › Thuê ngoài + Quản lý › Danh mục › Thầu phụ | Giữ |
| Tra cứu | Tra cứu | Giữ |
| Công nợ | 5 · Trả và thu tiền › Công nợ (thu gộp) + thẻ Tiền trên phiếu | Giữ |
| Hướng dẫn | Nút "?" + trang Hướng dẫn | Viết lại theo giao diện mới |
| Các trang Danh mục, Cấu hình, Chất lượng, Quản trị, Bảo mật | Giữ nguyên, chỉ đổi vị trí trong menu | – |
| Xác thực QR công khai | Giữ; thêm chuỗi phiếu liên quan | – |

### 15.2. Từng thao tác (63 thao tác hiện có)
| Nhóm | Thao tác hiện có | Nơi mới |
|---|---|---|
| Tiếp nhận | createRequest, saveRequestHeader, setLines, savePrice, toggleOutsource, addSamples, saveSample, removeSample, confirmRequest, cancelRequest | M3 (bàn làm việc) – giữ nguyên logic |
| Sau tiếp nhận | addParameter, cancelAssignments, cancelSample, addExtraSample | M3 › ⋯ ; hủy việc còn ở M4 |
| Thử | stage, logEnv, openSession, saveData, finishSession, uploadPaper | M1, M4, M5 (openSession, finishSession thành tự động) |
| Giao việc | assign | M6, M4 |
| Kiểm/duyệt | acceptReview, return, approve, reopen | M7, M8 (acceptReview chuyển sang theo việc) |
| Trả, lưu | markSent, retain, transfer | M10, M12, nhật ký |
| Thầu phụ | sendSub, receiveSub | M6 cột Thuê ngoài, M4 |
| Tiền | addPayment | M3 thẻ Tiền |
| Chất lượng | reportNc, decideNc | giữ; thêm liên kết tạm dừng (X07) |
| Cấu hình, xác minh | approveConfig, submitConfig, returnConfig, newDraft, saveRequirement, trialRun, saveVerification | giữ |
| Danh mục | saveCustomer, saveContact, deleteContact, saveParameter, addPrice, saveEquipment, addCalibration, saveRoom, saveStandard, saveSubcontractor, addCertificate, deleteCertificate, setActive | giữ; thêm Báo hỏng thiết bị |
| Quản trị | createUser, updateUser, resetPassword, saveRole, deleteRole, createDelegation, revokeDelegation, saveSettings, uploadLogo, uploadSignature | giữ; thêm cách kiểm A/B, cấp quyền làm trọn quy trình (M16) |
Chín cờ đang dùng (K01, K04–K09, K11–K13) giữ nguyên và hiện ở M4, M5, M7. K10 đã có từ Đợt A. **K02** (viên lệch nhiều cho mọi phép thử) và **K03** (lệch xa lịch sử cùng nhà sản xuất) vẫn ngoài phạm vi (mục 18).

---

## 16. THAY ĐỔI DỮ LIỆU, CHUYỂN ĐỔI, HIỆU NĂNG

### 16.1. Thay đổi dữ liệu
| Đối tượng | Thêm hoặc đổi |
|---|---|
| Việc | tạm dừng (lý do, người theo dõi, từ lúc, hẹn xem lại, bước trước khi dừng); ngày dự kiến xong; hạn riêng; ưu tiên; khóa đang nhập (người, giờ); kết quả "không thử được"; phiếu kết quả chứa việc |
| Lần thử | lý do "không dùng" khi người kiểm yêu cầu thử lại |
| Phiếu kết quả | loại (đủ/từng phần/bổ sung), phiếu gốc, danh sách việc, lý do phát hành từng phần |
| Mẫu, phiếu yêu cầu | trạng thái **tính ra** từ việc; thêm ưu tiên, mã đợt |
| Đợt nhận | bảng mới |
| Nhật ký và trao đổi | bảng ghi chú, nhắc tên, tệp đính kèm theo hồ sơ (bên cạnh nhật ký kiểm toán đang có) |
| Nhắc việc | bảng nhắc việc (người, hạn, loại, hồ sơ) – dùng cho tạm dừng, hẹn xem lại |
| Thiết bị | trạng thái hỏng, ngừng dùng, kèm việc đang chờ |
| Cấu hình chung | cách kiểm A/B; ngưỡng nhắc tạm dừng; giới hạn số lần thử lại; thời gian chờ tối thiểu trước khi tự kiểm; tỷ lệ hậu kiểm ngẫu nhiên; hạn hậu kiểm |
| Quyền làm trọn quy trình | bảng mới: người, phạm vi nhóm vật liệu, từ ngày, đến ngày, lý do, người cấp, thu hồi |
| Việc, phiếu kết quả | đánh dấu tự kiểm, tự phát hành, các ô đã tick; trạng thái hậu kiểm (chờ, đạt, có vấn đề), người và giờ hậu kiểm, lý do bắt buộc |

### 16.2. Chuyển đổi dữ liệu cũ (chạy một lần, có kiểm đếm)
- Trạng thái việc cũ → mới: `cho_chuan_bi`→①, `dang_chuan_bi`→②, `den_han`→③, `da_nhap`→④, `da_soat_xet`→⑤ (hoặc ⑥ nếu đã nằm trên phiếu có hiệu lực), `thu_lai`→lần cũ, `cho_gui`/`da_gui`→Thuê ngoài, `huy`→Hủy.
- Phiếu kết quả cũ → loại "đủ".
- Phiên thử cũ → mẻ thử (giữ mã PT26-…).
- Kiểm đếm trước và sau: số việc theo từng trạng thái, số phiếu, mã băm PDF không đổi. Lệch thì không chạy tiếp và khôi phục bản sao lưu.

### 16.3. Hiệu năng (2.000 mẫu/tháng ≈ 10.000 việc/tháng)
- Danh sách phân trang ở máy chủ; bảng thẻ chỉ tải theo bộ lọc; đếm chỉ số và chuông gộp thành một truy vấn có lưu đệm; ma trận phiếu tải theo phiếu.
- Đo bằng dữ liệu giả lập một năm (24.000 mẫu): mọi màn hình chính mở dưới 1 giây.

---

## 17. KỊCH BẢN NGHIỆM THU VÀ TIÊU CHÍ ĐƯA VÀO DÙNG

### 17.1. Kịch bản (cho trước – khi – thì), chạy với dữ liệu thật của ASIA
| # | Kịch bản | Đạt khi |
|---|---|---|
| S01 | Nhận phiếu gạch 2 mẫu × 4 chỉ tiêu | Khai xong dưới 2 phút; tem in; hạn từng việc đúng |
| S02 | Nhận phiếu keo dán gạch có F1–F4 | Hạn từng phần hiện đúng (TG mở ~1 ngày, F1–F4 27–30 ngày) |
| S03 | Nhận chỉ tiêu có cấu hình 🔴 | Cảnh báo ngay lúc nhận; QLKT nhận chuông |
| S04 | Thử nén 6 mẫu của 3 phiếu cùng lúc | Một màn hình; thiết bị và môi trường tự điền |
| S05 | Kết thúc sấy sớm | Bắt lý do; phiếu in sai lệch phương pháp |
| S06 | Viên lệch → thử lại, đủ dự phòng | Lần 2 tới hạn ngay; lần 1 giữ nguyên |
| S07 | Viên lệch → thử lại, thiếu dự phòng | Tự tạm dừng chờ mẫu; Tiếp nhận nhận chuông |
| S08 | Khách gửi thêm mẫu, tiếp tục | Việc về đúng bước; hạn cộng ngày dừng |
| S09 | Trưởng phòng tự thử nén, kiểm các chỉ tiêu khác | Kiểm được các chỉ tiêu khác; nén chờ Giám đốc |
| S10 | Kiểm thời gian mở ngày 1 | Kiểm được ngay, không chờ F1–F4 |
| S11 | Phát hành từng phần phiếu keo, 28 ngày sau phát hành bổ sung | Có KQ…, KQ…-B1; QR liên kết; tiền không đổi |
| S12 | Thầu phụ trễ, phát hành phần còn lại | Phiếu ghi đúng; phần thầu phụ vào bổ sung |
| S13 | Hủy một chỉ tiêu đang ngâm | Tiền giảm; phiếu ghi "không thực hiện – lý do" |
| S14 | Máy nén hỏng → dừng hàng loạt → sửa xong → tiếp tục | Dừng và tiếp tục đúng số việc |
| S15 | Hai người cùng mở nhập một việc | Người sau chỉ xem hoặc tiếp quản có nhật ký |
| S16 | Mất mạng khi nhập | Không mất số |
| S17 | Trả lại một việc | Chỉ việc đó quay lại |
| S18 | Người kiểm yêu cầu thử lại | Lần cũ "không dùng – lý do" |
| S19 | Sai sau phát hành phiếu bổ sung | Bản thay thế -B1-R1; QR báo đúng |
| S20 | Duyệt 40 mẫu một lúc | Chạy nền; làm việc khác được; không phiếu nào lỗi kéo theo phiếu khác |
| S21 | Khách hỏi tiến độ qua điện thoại | Tìm theo số điện thoại; trả lời dưới 15 giây |
| S22 | Trả kết quả khi còn nợ | Cảnh báo; ghi lý do |
| S23 | Nhận cùng đợt gạch + cát + đá | 3 phiếu, 1 mã đợt; thu và trả gộp |
| S24 | Thử nghiệm viên nghỉ | Việc tới hạn hiện cho người khác |
| S25 | Kéo thẻ không hợp lệ | Thẻ bật về, nói rõ lý do |
| S26 | Sự không phù hợp → giữ phát hành | Không duyệt được các việc liên quan đến khi Giám đốc quyết |
| S27 | Cấu hình mới có hiệu lực giữa chừng | Mẫu cũ giữ phiên bản cũ |
| S28 | Đổi cách kiểm A → B | Việc chưa kiểm theo cách mới; nhật ký ghi |
| S29 | Người dùng mới (chưa học) nhận 1 phiếu và tìm việc của mình | Tự làm được trong 15 phút chỉ với hướng dẫn trên màn hình |
| S30 | Máy tính bảng, màn hình hẹp | Mọi thao tác của thử nghiệm viên làm được, nút không bị chồng |
| S31 | Phiếu 30 mẫu × 10 chỉ tiêu | Ma trận cuộn mượt, mở dưới 1 giây |
| S32 | Dữ liệu một năm giả lập | Màn hình chính dưới 1 giây |
| S33 | Chuyển đổi dữ liệu cũ | Kiểm đếm khớp 100 %; mã băm PDF không đổi |
| S34 | Phân quyền: thử nghiệm viên mở trang duyệt | Bị chặn ở máy chủ |
| S35 | Xuất nhật ký cho đánh giá viên | Excel đủ cột: ai, gì, lúc nào, trước/sau, lý do |
| S36 | Một người có quyền làm trọn: nhận → thử → tự kiểm → phát hành → trả → thu tiền | Không rời Bàn làm việc; phiếu in một ô ký "Thử nghiệm và phê duyệt"; nhật ký ghi tự kiểm |
| S37 | Người không có quyền làm trọn tự kiểm | Bị chặn ở máy chủ, có hướng dẫn "cần người khác hoặc Giám đốc" |
| S38 | Tự phát hành phiếu có kết quả không đạt | Vào hậu kiểm bắt buộc; Giám đốc nhận trong Chờ tôi |
| S39 | Hậu kiểm phát hiện sai | Sự không phù hợp + bản thay thế; QR báo đúng |
| S40 | Quyền làm trọn hết hạn giữa chừng | Việc chờ người khác kiểm; Giám đốc nhận chuông |
| S41 | Cùng ngày: sáng đủ người (cách A), chiều còn một người (làm trọn) | Cả hai cách chạy đúng, không phải đổi cài đặt |

### 17.2. Kiểm thử tự động
- Mỗi tình huống ở mục 8 có ít nhất một bài kiểm thử; chạy trên PGlite và PostgreSQL thật.
- Kiểm thử giao diện trên trình duyệt cho S01–S30 trước mỗi lần giao.

### 17.3. Tiêu chí đưa vào dùng
1. 100 % kiểm thử tự động đạt; 41/41 kịch bản đạt khi làm cùng người thật của ASIA (một tiếp nhận, một thử nghiệm viên, Trưởng phòng hoặc Giám đốc).
2. Người mới tự làm được kịch bản S29 trong 15 phút; người làm trọn hoàn thành S36 trong 20 phút (không tính thời gian chờ công đoạn).
3. Chạy **song song 2 tuần** với cách làm hiện tại (Excel/giấy), không phát sinh lỗi nghiêm trọng; lỗi nhỏ đã sửa.
4. Đã chạy trên VPS với PostgreSQL thật; sao lưu ngoài và kiểm tra sức khỏe đã bật; đã diễn tập khôi phục.
5. Các căn cứ 🔴 của nhóm vật liệu đưa vào dùng đã được QLKT xác minh.

---

## 18. NGOÀI PHẠM VI LẦN NÀY (cố ý chưa làm, ghi rõ để không bị hiểu là bỏ sót)
| Mục | Lý do chưa làm | Khi nào |
|---|---|---|
| Gửi email/Zalo cho khách (A8) | Giám đốc đã yêu cầu tạm hoãn; cần máy chủ thư | Khi Giám đốc đồng ý |
| Cổng khách hàng tự tra cứu | Cần sau khi chạy ổn | Đợt C |
| Báo giá, hợp đồng, hóa đơn điện tử | Thuộc kế toán | Đợt B/C |
| K02 cho mọi phép thử, K03 (so lịch sử) | Cần dữ liệu tích lũy | Sau 3 tháng chạy |
| Kiểm soát chất lượng nội bộ (mẫu lặp, so sánh liên phòng – ISO 7.7) | Quy trình nội bộ ASIA chưa chốt | Đợt C |
| Kết nối trực tiếp máy thử | Phụ thuộc máy | Đợt C |
| Ứng dụng điện thoại riêng | Trình duyệt máy tính bảng đã đủ | Không cần |
| Một phiếu nhiều nhóm vật liệu | Thay bằng Đợt nhận (mục 6.12) | – |

---

## 19. LỘ TRÌNH, ĐÀO TẠO, CHẠY SONG SONG
| GĐ | Nội dung | Gỡ | Ngày công |
|---|---|---|---|
| 1 | **Lõi theo việc**: trạng thái mới và chuyển đổi dữ liệu; kiểm theo việc; bốn mắt theo việc; cách A/B; **quyền làm trọn quy trình, tự kiểm, hậu kiểm**; tạm dừng và nhắc việc; hạn theo việc; người nhận thầu phụ ≠ người thử; cảnh báo sớm lúc nhận; năng lực người thử | T1, T2, T5–T8 | 5 |
| 2 | **Phát hành**: đủ, từng phần, bổ sung; QR chuỗi phiếu; PDF chạy nền; ghi chỉ tiêu hủy; kết luận theo phần | T3, T4, B07 | 3 |
| 3 | **Bàn làm việc của phiếu (M3, M4)**: thanh tiến trình, nút chính, ma trận, khung việc, nhật ký và trao đổi, nút thông minh | – | 3 |
| 4 | **Việc của tôi (M1) + Nhập kết quả không mở phiên (M5)**: gom theo phép thử, thử cùng lúc, tự điền thiết bị và môi trường, khóa mềm, không thử được | – | 2,5 |
| 5 | **Bảng công việc (M6) + Kiểm và duyệt (M7, M8) + Tự kiểm (M14), Hậu kiểm (M15), Cấp quyền làm trọn (M16)** | – | 3 |
| 6 | **Đợt nhận, thiết bị báo hỏng, menu 7 mục, từ ngữ, Ctrl+K mở rộng, quét QR, hiệu năng, xuất nhật ký** | T9, B08, B09 | 2 |
| 7 | **Nghiệm thu**: 41 kịch bản với người thật, sửa theo góp ý, viết lại Hướng dẫn, đào tạo | – | 1 |
| | **Tổng** | | **19,5** |
- Mỗi giai đoạn: kiểm thử tự động theo mục 8, xem trên trình duyệt, lưu mốc Git, cho người thật dùng thử phần đã xong.
- **Đào tạo:** mỗi vai một buổi 45 phút, theo đúng hành trình ở mục 9; có trang Hướng dẫn và nút "?" trên mỗi màn hình.
- **Chạy song song:** 2 tuần, vẫn giữ Excel/giấy làm chuẩn; mỗi ngày đối chiếu 5 phiếu.
- **Quay lui:** giữ bản sao lưu trước khi chuyển đổi; có lệnh khôi phục (đã có); nếu lỗi nghiêm trọng, quay về bản trước trong 1 giờ.

---

## 20. QUYẾT ĐỊNH ĐÃ DUYỆT (27/11/2026)
Giám đốc đồng ý toàn bộ khuyến nghị, và yêu cầu thêm: **làm được theo vai trò từng người hoặc một người làm hết các công đoạn** (đã đưa vào mục 6.9).
| # | Nội dung | Quyết định |
|---|---|---|
| 1 | Lấy "việc" làm đơn vị tiến độ, kiểm theo việc | ✅ Đồng ý |
| 2 | Chốt kiểm soát khi có người thứ hai | ✅ **Cách A**; cách B để dự phòng trong Cấu hình chung |
| 2b | Một người làm trọn quy trình | ✅ Có – quyền "Làm trọn quy trình" cấp cho từng người, tự kiểm bắt buộc, hậu kiểm (6.9) |
| 3 | Phát hành từng phần + bổ sung (-B1) | ✅ Đồng ý; Giám đốc phát hành từng phần (ủy quyền được); người có quyền làm trọn cũng được trong phạm vi của mình |
| 4 | Câu chữ in trên phiếu từng phần, bổ sung | ✅ Đồng ý; QLKT rà lại câu chữ trước khi dùng |
| 5 | Khách gửi nhiều nhóm vật liệu | ✅ Đợt nhận |
| 6 | Nhắc tạm dừng quá 3 ngày; Tiếp nhận theo dõi việc chờ khách | ✅ Đồng ý |
| 7 | Trả kết quả khi chưa thanh toán | ✅ Cảnh báo, không chặn |
| 8 | Mức "Gấp" | ✅ Có cờ Gấp; phí do Giám đốc quyết sau |
| 9 | Thử lại tối đa 3 lần, lần thứ 4 cần Trưởng phòng | ✅ Đồng ý |
| 10 | Giao việc không bắt buộc | ✅ Đồng ý |

**Giá trị mặc định của phần làm trọn quy trình** (đổi được trong Cấu hình chung, chỉ Giám đốc): chờ tối thiểu **10 phút** trước khi tự kiểm · hậu kiểm ngẫu nhiên **10 %**, tối thiểu 1 phiếu mỗi người mỗi tuần · hạn hậu kiểm **3 ngày làm việc** · hậu kiểm **100 %** với phiếu không đạt, thử lại, sai lệch phương pháp, sửa số sau khi Xong, nhập trực tiếp, cấu hình có điều kiện.

**Việc ASIA cần làm song song:** ghi vào sổ tay chất lượng ai được cấp quyền làm trọn, phạm vi và cách hậu kiểm (để trả lời đánh giá viên); QLKT rà câu chữ phiếu từng phần và bổ sung; QLKT khai thời gian thử thủy tĩnh ống HDPE.
