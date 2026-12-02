# Tài liệu 11 – BỘ NGHIỆM THU VÀ KẾ HOẠCH CHẠY SONG SONG
*Viết lại 02/12/2026 theo màn hình 3 tầng (Tài liệu 12) – thay bản 28/11/2026. Dành cho nhân viên ASIA tự chạy. Bản Excel để in/điền: `11 - Bo nghiem thu.xlsx` (tạo lại bằng `npm run nghiem-thu:excel` trong thư mục `app/` sau khi sửa tài liệu này).*
*Căn cứ: Tài liệu 12 (luồng, menu), Tài liệu 09 mục 17.3 (tiêu chí đưa vào dùng), 19 (đào tạo, chạy song song).*

## 1. Làm thế nào

**Ai chạy:** ít nhất 5 người thật của ASIA cùng ngồi – một **Tiếp nhận**, một **Thử nghiệm viên**, **Trưởng phòng**, **Giám đốc**, **Kế toán** (phần tiền NT26–NT33; QLKT tham gia các kịch bản thiết bị, cấu hình, chất lượng). Một người làm **thư ký**: ghi Đạt/Không đạt và góp ý vào bản Excel.

**Chuẩn bị (thư ký làm trước 1 ngày):**
1. Máy chủ chạy thử đã cập nhật bản mới nhất; mỗi người đăng nhập được bằng **tài khoản của mình** (Quản trị › Người dùng). Khi tập trước có thể dùng tài khoản demo `demo.<vai trò>@asia.local` (mật khẩu demo ghi ở đầu tệp `app/scripts/seed-demo.ts`; chỉ có trên máy thử).
2. Giám đốc cấp quyền **Làm trọn quy trình** cho một người (Quản lý › Quản trị › Làm trọn quy trình) để chạy NT36–NT41.
3. Có sẵn mẫu thật hoặc mẫu tập: 2 mẫu gạch, 1 mẫu keo dán gạch, 1 bộ gạch + cát + đá (một lần nhận), một máy tính bảng; một khách có ít nhất 3 phiếu còn nợ (cho thu gộp NT29–NT30).
4. Mỗi người đọc phần của mình trong trang **Hướng dẫn** (nút “?” trên thanh trên) – khoảng 10 phút.

**Ghi kết quả:** mỗi kịch bản ghi **Đạt** hoặc **Không đạt**; Không đạt thì ghi rõ bấm gì, thấy gì, giờ, số phiếu/mã mẫu, và mức:
- **Nghiêm trọng** – sai số liệu/kết quả, sai phiếu in, mất dữ liệu, ai đó làm được việc không có quyền, không làm tiếp được → dừng, báo ngay người phụ trách phần mềm.
- **Nhỏ** – làm được nhưng khó, chữ khó hiểu, chậm, hiển thị lệch.
- **Góp ý** – muốn làm khác đi.

**Cột “Claude chạy thử 02/12”:** kết quả người phụ trách phần mềm (Claude) đã tự chạy trước khi giao: **TD** = đã chạy trên trình duyệt; **KT** = có kiểm thử tự động đạt (tên tệp trong `app/tests/`); **Chờ ASIA** = cần người thật hoặc dữ liệu thật. Cột này để ASIA biết chỗ nào đã được thử – **không thay** cho việc ASIA chạy lại.

## 2. Bảng 49 kịch bản (theo màn hình 3 tầng, 02/12/2026)

Kịch bản xếp theo đúng menu: **Bắt đầu → 1 Nhận mẫu → 2 Chờ thử → 3 Chờ kiểm → 4 Chờ duyệt → 5 Trả và thu tiền → Tra cứu → Một người làm trọn → Quản trị, hệ thống.** Ba tầng: **Phiếu** (một phiếu = một nhóm vật liệu) → **Mẫu** → **Chỉ tiêu** (một chỉ tiêu của một mẫu). Bước của chỉ tiêu: Chờ thử → Có kết quả → Đã kiểm → Đã phát hành. Bước của mẫu: Đang thử → Chờ duyệt → Đã phát hành. Bước của phiếu: Nháp / báo giá → Đang thử → Chờ trả → Đã trả → Hoàn tất.

<!-- excel: Kịch bản nghiệm thu -->
| # | Kịch bản | Người làm (tài khoản tập) | Các bước bấm | Kết quả mong đợi (Đạt khi) | Claude chạy thử 02/12 | Đạt / Không đạt | Góp ý, mức lỗi |
|---|---|---|---|---|---|---|---|
| NT01 | Menu đúng theo vai | Mỗi người đăng nhập tài khoản của mình | Đăng nhập → nhìn menu bên trái; bấm ▸ Quản lý | Tiếp nhận: Việc của tôi · 1 Nhận mẫu · 5 Trả và thu tiền · Tra cứu. Thử nghiệm viên: Việc của tôi · 2 Chờ thử · Tra cứu. Trưởng phòng: thêm 1, 2, 3, 5. Giám đốc: thêm 4 Chờ duyệt. Kế toán: Việc của tôi · 5 · Tra cứu. Quản lý (thu gọn): Chất lượng · Kỹ thuật · Danh mục · Quản trị theo quyền | TD đạt (toàn quyền, tiếp nhận); KT dot4-nghiem-thu, t12-dot4-hoan-thien | | |
| NT02 | Việc của tôi theo vai, 3 màu hạn | Mọi vai | Mở Việc của tôi | Thử nghiệm viên: Làm ngay (gom theo phép thử), Sắp tới. Tiếp nhận: không thấy Làm ngay; Chờ tôi có phiếu nháp/báo giá, mẫu quá hạn trả, phiếu kết quả chờ trả. Giám đốc: giá chờ duyệt, mẫu chờ duyệt, hậu kiểm, chỉ số. Kế toán: khách còn nợ. Hạn tô màu: đỏ quá hạn · vàng hôm nay · xanh còn hạn. Bấm dòng nào mở đúng danh sách | TD đạt. **Đã sửa:** Tiếp nhận trước đây thấy cả khối Làm ngay và nhắc ghi nhiệt độ; KT dot2-viec-cua-toi, t12-dot4-hoan-thien | | |
| NT03 | Link cũ không hỏng | Bất kỳ | Mở các đường dẫn cũ đã lưu/gửi: /bang-cong-viec, /mau, /phien-thu, /ket-qua, /mau-luu, /tiep-nhan/dot/moi, /hom-nay | Tự chuyển sang chỗ mới (Chờ thử, Tra cứu chỉ tiêu, Chờ trả, Nhận mẫu mới, Việc của tôi), không báo lỗi | TD đạt (cả 7 đường dẫn); KT t12-dot4-hoan-thien (quét toàn bộ mã, không còn link chết) | | |
| NT04 | Nhận phiếu gạch bằng gói chỉ tiêu | Tiếp nhận (demo.tiep_nhan) | Bấm giờ. 1 · Nhận mẫu › + Nhận mẫu mới → chọn khách, tick “7. Gạch xây” → Tạo phiếu & khai mẫu → gõ/dán 2 dòng mẫu → Thêm mẫu → thẻ Chỉ tiêu và giá: bấm 📦 gói “Gạch xây – nén + uốn + hút nước + kích thước” → Nhận mẫu → ⋯ › In tem | Xong dưới 2 phút; gói thêm đủ 4 chỉ tiêu, giá theo danh mục; số phiếu được cấp; thanh phiếu sang “Đang thử”; tem in có QR | TD đạt (phiếu 00006.26: gói thêm 4 chỉ tiêu, nhận mẫu, hạn 10/12); KT t12-dot3-phieu, dot2-ban-lam-viec | | |
| NT05 | Khách ghi một tờ gạch + cát + đá | Tiếp nhận | + Nhận mẫu mới → chọn khách, gõ số phiếu giấy của khách, tick 3 nhóm (Gạch xây, Cốt liệu mịn, Cốt liệu lớn) → Tạo phiếu → khai mẫu, chỉ tiêu từng phiếu → trang Lần nhận › Nhận mẫu tất cả → In tem cả lần nhận | Tự tách 3 phiếu (số riêng), chung mã lần nhận DN26-… và số phiếu giấy của khách; phiếu nào thiếu thông tin được báo riêng, không kéo phiếu khác | KT t12-dot3-phieu, dot3-dot-nhan; Chờ ASIA chạy với mẫu thật | | |
| NT06 | In báo giá từ phiếu nháp | Tiếp nhận | Phiếu nháp đã chọn chỉ tiêu → 🧾 Báo giá → In / lưu PDF | Báo giá có khách, chỉ tiêu, đơn giá, thành tiền; khách đồng ý thì khai mẫu và Nhận mẫu trên chính phiếu đó | KT t12-dot3-phieu; Chờ ASIA so với mẫu báo giá đang dùng | | |
| NT07 | Nhận chỉ tiêu có căn cứ 🔴 | Tiếp nhận + QLKT | Phiếu có chỉ tiêu căn cứ 🔴 → đọc khối Xem xét năng lực → bấm Nhận mẫu khi chưa ghi cách xử lý → ghi cách xử lý → Nhận mẫu → QLKT xem 🔔 | Chưa ghi cách xử lý thì không nhận được; ghi rồi thì nhận, lưu vào nhật ký phiếu; QLKT nhận chuông | TD đạt (phiếu 00006.26); KT dot1-viec | | |
| NT08 | Keo dán gạch: thời gian mở và F1–F4 hạn riêng | Tiếp nhận | Nhận phiếu nhóm “18. Vữa, keo dán gạch”, chọn Thời gian mở + Bám dính F1–F4 → trang phiếu › Tiến độ, bấm từng ô | Thời gian mở hạn khoảng 1 ngày; F1–F4 hạn 27–30 ngày; hạn phiếu = hạn muộn nhất | KT dot1-viec; Chờ ASIA với cấu hình keo đã duyệt | | |
| NT09 | Nhập nhiều mẫu cùng phép thử | Thử nghiệm viên (demo.thu_nghiem_vien) | 2 · Chờ thử → lọc phép thử “cường độ bền nén” → tick 4–6 mẫu (nhiều phiếu) → Nhập kết quả ▶ → (lần đầu trong ngày) chọn máy nén, phòng → Bắt đầu nhập kết quả → nhập số đo từng viên → Xong tất cả mẫu đủ số ✓. Làm lại mẻ thứ hai trong ngày | Một màn hình cho mọi mẫu đã tick; máy tự tính, so mức; thiết bị, nhiệt độ/độ ẩm tự điền; mẻ thứ hai không hỏi lại thiết bị; người bấm Xong được ghi là người làm | TD đạt tới màn hình chọn thiết bị (tick → Nhập kết quả); KT dot2-me-thu, t12-dot1-chi-tieu | | |
| NT10 | Nhập một mẫu từ trang chỉ tiêu | Thử nghiệm viên | Ctrl + K gõ mã mẫu → bấm chỉ tiêu → Nhập kết quả | Mở đúng màn hình nhập cho 1 mẫu | KT t12-dot1-chi-tieu | | |
| NT11 | Ghi chuẩn bị (sấy, ngâm) – không bấm giờ | Thử nghiệm viên | Ở màn hình nhập, dòng Chuẩn bị của mẫu hút nước: đọc yêu cầu theo tiêu chuẩn, gõ thực tế (ví dụ “sấy từ 8h 01/12, đủ 24 h, 105 °C”) → nhập số đo → Xong | Không có nút Bắt đầu/Kết thúc sấy, không đồng hồ; ghi chú tự lưu và có trong nhật ký; ô không bắt buộc | KT t12-dot1-chi-tieu | | |
| NT12 | Viên lệch → thử lại, đủ dự phòng | Thử nghiệm viên | Nhập số đo có ≥ 2 viên lệch nhiều (ví dụ 30 và 200) → Xong ✓ | Báo phải thử lại; lần 2 hiện ngay ở 2 · Chờ thử (lọc Thử lại); lần 1 vẫn còn, ghi “không dùng” | KT dot1-viec | | |
| NT13 | Viên lệch, thiếu dự phòng → tạm dừng → khách gửi thêm → tiếp tục | Thử nghiệm viên + Tiếp nhận | Như NT12 với mẫu hết dự phòng → Tiếp nhận nhận 🔔 → mở chỉ tiêu đang ⏸ → Tiếp tục | Lần mới tự ⏸ “chờ mẫu”; tiếp tục thì về Chờ thử, hạn cộng thêm số ngày đã dừng | KT dot1-viec | | |
| NT14 | Hai người cùng mở nhập một mẫu | 2 thử nghiệm viên, 2 máy | Người 1 mở nhập mẫu A; người 2 mở cùng mẫu A | Người 2 thấy “🔒 đang được … nhập”, chỉ xem; bấm Tiếp quản thì ghi nhật ký | KT dot2-me-thu | | |
| NT15 | Mất mạng khi nhập | Thử nghiệm viên | Đang nhập → tắt Wi-Fi → gõ tiếp, bấm Xong → bật lại. Lần 2: tắt Wi-Fi, gõ, tải lại trang | Báo “Không gửi được… vẫn giữ tạm trên máy”; có mạng tự gửi; tải lại thì hỏi khôi phục; không mất số | Chờ ASIA (cần tắt mạng thật trên máy tính bảng) | | |
| NT16 | Thuê ngoài (thầu phụ) | Tiếp nhận + Trưởng phòng | Phiếu nháp: tick Thuê ngoài ở một chỉ tiêu → Nhận mẫu → 2 · Chờ thử › 🚚 Thuê ngoài: Ghi đã gửi → khi có kết quả: nhập kết quả, số phiếu gốc, tải phiếu gốc → 3 · Chờ kiểm | Chỉ tiêu thuê ngoài không lẫn vào việc của thử nghiệm viên; người nhận kết quả vẫn kiểm được | KT dot1-viec, dot1-phat-hanh | | |
| NT17 | Máy nén hỏng → dừng hàng loạt → dùng lại | QLKT (demo.ql_ky_thuat) | Quản lý › Kỹ thuật › Thiết bị › máy nén › Báo hỏng / Ngừng dùng (mô tả, người theo dõi) → Báo và tạm dừng N việc → 2 · Chờ thử › lọc Tạm dừng → thiết bị › Dùng lại (tick Tiếp tục N việc) | Số việc dừng = số báo trước; dùng lại thì đúng các việc đó về Chờ thử, hạn lùi theo ngày dừng | KT dot3-thiet-bi | | |
| NT18 | Kiểm từng chỉ tiêu ngay khi có kết quả | Trưởng phòng (demo.truong_phong) | Sau khi TNV nhập Thời gian mở (phiếu keo NT08) → 3 · Chờ kiểm → tick dòng → Kiểm ✓ | Kiểm được ngay, không chờ F1–F4; dòng có kết quả cạnh mức yêu cầu ✓/✗; mẫu ghi “x/y chỉ tiêu đã kiểm” | KT dot1-kiem, t12-dot1-chi-tieu | | |
| NT19 | Không tự kiểm việc mình nhập (bốn mắt) | Trưởng phòng | Trưởng phòng tự nhập một chỉ tiêu → 3 · Chờ kiểm → lọc “Tôi đã nhập” → cố bấm Kiểm | Không kiểm được việc của mình (máy chủ chặn); kiểm được việc người khác nhập | KT dot1-kiem | | |
| NT20 | Trả lại một chỉ tiêu | Trưởng phòng | 3 · Chờ kiểm → bấm vào chỉ tiêu sai → Trả lại (lý do) | Chỉ chỉ tiêu đó về Chờ thử với nhãn “bị trả lại”; chỉ tiêu khác giữ nguyên; người nhập nhận 🔔 | KT dot1-kiem | | |
| NT21 | Yêu cầu thử lại | Trưởng phòng | 3 · Chờ kiểm → chỉ tiêu → Yêu cầu thử lại (lý do) | Lần cũ ghi “không dùng – lý do”; có lần thử mới ở Chờ thử | KT dot1-kiem | | |
| NT22 | Duyệt nhiều mẫu một lần | Giám đốc (demo.giam_doc) | 4 · Chờ duyệt → mẫu bình thường đã chọn sẵn → Duyệt phát hành phiếu đã chọn → trong lúc chạy mở trang khác | Thanh tiến độ chạy nền; làm việc khác được; mẫu lỗi báo riêng | KT dot3-kiem-duyet; Chờ ASIA với 40 mẫu thật | | |
| NT23 | Phát hành từng phần, phần còn lại ra phiếu bổ sung | Giám đốc | 4 · Chờ duyệt → mẫu keo (đã kiểm Thời gian mở, F1–F4 chưa xong) → Duyệt phát hành… → chọn từng phần, lý do “Phép thử dài” → khi F1–F4 xong và kiểm: duyệt phần còn lại → quét QR hai phiếu | Trang mẫu và trang phiếu tự ghi “còn x chỉ tiêu → phiếu bổ sung”; có phiếu KQ… và KQ…-B1, QR chỉ tới nhau; tiền không đổi | KT dot1-phat-hanh, t12-dot2-mau | | |
| NT24 | Sai sau phát hành → bản thay thế | Giám đốc | Trang mẫu › Phát hành bản thay thế (lý do) → kiểm → duyệt → quét QR phiếu cũ | Có phiếu -R1; QR phiếu cũ báo “đã bị thay thế” | KT dot1-phat-hanh | | |
| NT25 | Sự không phù hợp / căn cứ 🔴 giữ phát hành | QLKT + Giám đốc | Quản lý › Chất lượng › Truy vết → ghi Sự không phù hợp có giữ phát hành → 4 · Chờ duyệt thử duyệt mẫu liên quan → Giám đốc quyết → duyệt lại | Mẫu nằm ở mục ⛔ Chưa phát hành được (có lý do) đến khi Giám đốc quyết | TD đạt (mẫu M26-000006 đúng ⛔ vì căn cứ 🔴); KT dot1-phat-hanh | | |
| NT26 | Trả một phiếu đã thu đủ | Tiếp nhận | 5 · Trả và thu tiền › Chờ trả → phiếu đã thu đủ → Trả kết quả → cách trả, người nhận → Ghi nhận đã trả | Phiếu rời Chờ trả; thanh phiếu sang Hoàn tất; nhật ký ghi cách trả, người nhận | KT dot2-tra-ket-qua | | |
| NT27 | Trả gộp nhiều phiếu, có phiếu còn nợ (linh hoạt) | Tiếp nhận | Chờ trả → tick 2 phiếu (một phiếu còn nợ, một phiếu đã thu đủ) → chọn cách trả, người nhận, ghi chú (không bắt buộc) → Trả kết quả ✓ → Quản lý › Quản trị › Nhật ký | Không bị chặn; phần mềm nhắc số nợ; phiếu còn nợ sang “Đã trả” (chưa Hoàn tất); nhật ký ghi “Trả khi còn nợ” **chỉ** ở phiếu còn nợ | TD đạt (00004.26 + 00002.26). **Đã sửa:** trước đây phiếu đã thu đủ cũng bị ghi “còn nợ”; KT dot2-tra-ket-qua | | |
| NT28 | Thu tiền một phiếu, ghi điều chỉnh | Kế toán (demo.ke_toan) | Mở phiếu › nút Thu tiền (hoặc thẻ Tiền) → số tiền, ngày, cách thu → Ghi. Ghi nhầm: ghi khoản âm có lý do | Còn nợ giảm đúng; không xóa được phiếu thu; khoản âm bắt buộc lý do; nhật ký ghi lại | KT b7 | | |
| NT29 | Thu gộp nhiều phiếu của một khách | Kế toán | 5 · Trả và thu tiền › Công nợ → bấm tên khách → tick các phiếu (bỏ tick phiếu khách chưa trả) → tổng số tiền, ngày, cách thu, số UNC → Thu gộp | Tiền chia vào phiếu nợ **cũ nhất trước**; phiếu bỏ tick không bị trừ; báo rõ từng phiếu được bao nhiêu; mỗi phiếu một dòng thu “Thu gộp n phiếu” | TD đạt: 8.000.000 đ cho 00001/00002/00004 → 7.650.000 · 300.000 · 50.000, phiếu 00005 bỏ tick không bị trừ; KT t12-dot3-phieu | | |
| NT30 | Thu gộp sai → bị chặn | Kế toán | Như NT29 nhưng (a) gõ số lớn hơn tổng nợ các phiếu đã tick; (b) bỏ tick hết phiếu rồi bấm Thu gộp; (c) gõ chữ | Báo lỗi rõ, không ghi khoản nào: (a) “Số tiền lớn hơn số còn nợ…”, (b) “Tick ít nhất một phiếu…”, (c) “Số tiền không hợp lệ…” | TD đạt (a). **Đã sửa (b):** trước đây bỏ tick hết thì tiền bị chia vào mọi phiếu của khách; KT t12-dot3-phieu | | |
| NT31 | Giá lệch quá giới hạn → Giám đốc duyệt | Tiếp nhận + Giám đốc | Tiếp nhận: phiếu nháp › Chỉ tiêu và giá › bấm giá ✎ → sửa lệch > 20 % (ví dụ 450.000 → 300.000), ghi lý do → Lưu giá → thử Nhận mẫu. Giám đốc: Việc của tôi › “phiếu có giá lệch… chờ bạn duyệt giá” → mở phiếu → Duyệt giá. Tiếp nhận: Nhận mẫu | Tiếp nhận lưu được nhưng dòng hiện ⏳, Nhận mẫu bị chặn “Giá chờ Giám đốc duyệt”; Giám đốc bấm vào là ra đúng phiếu (bộ lọc Giá chờ duyệt); duyệt xong nhận mẫu được; nhật ký ghi giá, giá danh mục, lý do, người duyệt | TD đạt (phiếu 00006.26). **Đã thêm** bộ lọc “Giá chờ duyệt” (trước đây bấm vào ra mọi phiếu nháp); KT t12-dot3-phieu | | |
| NT32 | Giá lệch trong giới hạn / Giám đốc tự sửa giá | Tiếp nhận, Giám đốc | Sửa giá lệch ≤ 20 % (có lý do); Giám đốc tự sửa giá lệch > 20 % | Không cần duyệt; không ghi lý do thì không lưu được | KT t12-dot3-phieu | | |
| NT33 | Theo dõi công nợ | Kế toán / Giám đốc | Việc của tôi (dòng khách còn nợ) → Công nợ: xem tuổi nợ → ⬇ Xuất Excel; 1 · Nhận mẫu › bộ lọc Còn nợ | Số còn nợ khớp giữa Việc của tôi, Công nợ, thẻ Tiền của phiếu, Excel | TD đạt (10.150.000 đ khớp ở Việc của tôi và Công nợ); KT b7 | | |
| NT34 | Khách gọi hỏi tiến độ | Tiếp nhận | Bấm giờ. Ctrl + K → gõ số điện thoại (liền hoặc có dấu cách) → mở phiếu → đọc thanh bước, hạn | Trả lời được dưới 15 giây | KT dot3-tim-nhanh, dot2-ban-lam-viec | | |
| NT35 | Tra cứu và xuất Excel | Bất kỳ | Tra cứu › thẻ Mẫu: lọc ngày nhận, nhóm, bước (Đang thử / Chờ duyệt / Đã phát hành) → ⬇ Xuất Excel; thẻ Chỉ tiêu: lọc bước | Đúng số dòng; Excel mở được | KT t12-dot2-mau, b7 | | |
| NT36 | Một người làm trọn: nhận → thử → tự kiểm → phát hành → trả → thu | Người được cấp quyền Làm trọn | Bấm giờ (trừ thời gian chuẩn bị và 10 phút chờ). Trang phiếu: Nhận mẫu → trang chỉ tiêu › Nhập kết quả → Xong → 3 · Chờ kiểm › dòng “Tự kiểm và phát hành…” (tick 3 ô) → nút chính Trả kết quả → Thu tiền | ≤ 20 phút; phiếu in một ô ký “Thử nghiệm và phê duyệt”; nhật ký ghi tự kiểm; phiếu vào hậu kiểm | KT dot1-kiem, dot1-phat-hanh; Chờ ASIA bấm giờ với người thật | | |
| NT37 | Không có quyền làm trọn mà tự kiểm | Thử nghiệm viên | Nhập kết quả, rồi tìm cách tự kiểm | Không có nút; cố gửi thì máy chủ chặn “cần người khác hoặc Giám đốc” | KT dot1-kiem | | |
| NT38 | Tự phát hành kết quả không đạt → hậu kiểm | Người làm trọn + Giám đốc | Làm trọn một mẫu không đạt → Giám đốc mở Việc của tôi › Chờ tôi | Dòng “phiếu tự phát hành chờ hậu kiểm” (quá hạn tô đỏ) | KT dot1-kiem, t12-dot2-mau | | |
| NT39 | Hậu kiểm phát hiện sai | Giám đốc | Bấm dòng hậu kiểm → Có vấn đề (ghi rõ) | Tạo sự không phù hợp + bản thay thế; QR phiếu cũ báo đúng | KT dot1-kiem | | |
| NT40 | Quyền làm trọn hết hạn giữa chừng | Giám đốc + người làm trọn | Cấp quyền thời hạn ngắn (hoặc thu hồi) khi người đó có việc chờ tự kiểm | Việc chuyển sang chờ người khác kiểm; Giám đốc nhận 🔔 | KT dot1-kiem | | |
| NT41 | Sáng đủ người, chiều còn một người | Cả nhóm | Sáng: TNV thử, Trưởng phòng kiểm, Giám đốc duyệt. Chiều: người làm trọn làm hết một phiếu khác | Cả hai cách chạy đúng, không đổi cài đặt | KT dot1-kiem | | |
| NT42 | Cấu hình mới có hiệu lực giữa chừng | QLKT + Giám đốc | Sửa bảng mức yêu cầu → trình → Giám đốc duyệt với “Hiệu lực từ ngày” tương lai | Mẫu nhận trước ngày hiệu lực giữ phiên bản cũ | KT config | | |
| NT43 | Đổi cách kiểm A → B | Quản trị / Giám đốc | Quản lý › Quản trị › Cấu hình chung › Cách kiểm = B → Giám đốc duyệt mẫu có chỉ tiêu chưa kiểm → Nhật ký | Chỉ tiêu chưa kiểm đi theo cách mới; nhật ký ghi thay đổi | KT lab | | |
| NT44 | Phân quyền: thử nghiệm viên mở trang duyệt, công nợ | Thử nghiệm viên | Gõ thẳng /duyet, /cong-no | Bị chặn: “Bạn chưa có quyền mở trang này” | KT rbac | | |
| NT45 | Xuất nhật ký cho đánh giá viên | Quản trị | Quản lý › Quản trị › Nhật ký → lọc ngày → ⬇ Xuất Excel | Đủ cột: ai, gì, lúc nào, trước/sau, lý do | TD đạt (xem nhật ký thu gộp, trả khi còn nợ); KT dot3-tim-nhanh | | |
| NT46 | Người mới (chưa học) tự làm | Một nhân viên mới | Không hướng dẫn miệng. Bấm giờ. Chỉ dùng nút “?” và chữ trên màn hình: nhận 1 phiếu; rồi tìm việc của mình ở Việc của tôi | Tự làm được trong 15 phút | Chờ ASIA (cần người thật). Trang Hướng dẫn có bảng luồng 3 tầng, nút “?” mở đúng phần | | |
| NT47 | Máy tính bảng | Thử nghiệm viên | Làm NT09, NT11 trên máy tính bảng (dọc và ngang) | Mọi thao tác làm được, nút không chồng nhau | Chờ ASIA trên máy tính bảng thật | | |
| NT48 | Dữ liệu một năm giả lập | Người phụ trách phần mềm | `npm run perf` | Màn hình chính dưới 1 giây | Xem Tài liệu 12 mục 7 (Đợt 4) | | |
| NT49 | Chuyển đổi dữ liệu cũ | Người phụ trách phần mềm + QLKT | Chạy `npm run db:migrate` trên bản sao dữ liệu thật ở VPS thử nghiệm; xem bảng kiểm đếm; mở 5 phiếu PDF cũ, quét QR | Kiểm đếm khớp 100 %; mã băm PDF không đổi | KT t12-dot1-chi-tieu (dữ liệu thử); Chờ ASIA (dữ liệu thật trên VPS) | | |

**Tổng hợp sau buổi nghiệm thu** (thư ký điền): Đạt …/49 · Không đạt … (nghiêm trọng …, nhỏ …) · Người ký: Tiếp nhận ……… Thử nghiệm viên ……… Trưởng phòng ……… Giám đốc ……… Kế toán ………

## 3. Phiếu đối chiếu hằng ngày (5 phiếu/ngày, trong 2 tuần chạy song song)

**Cách chọn 5 phiếu mỗi ngày:** khác nhóm vật liệu càng nhiều càng tốt; mỗi ngày ít nhất 1 phiếu có thử lại hoặc tạm dừng, 1 phiếu nhiều mẫu, 1 phiếu đã phát hành (đối chiếu cả PDF). Người đối chiếu **không** phải người đã nhập số liệu phiếu đó.

**Đối chiếu gì (Excel/giấy hiện nay ↔ phần mềm):** số mẫu và chỉ tiêu · số đo gốc từng viên · kết quả tính (số và làm tròn) · so mức yêu cầu và kết luận Đạt/Không đạt · hạn trả · tiền (đơn giá, tổng, đã thu) · nội dung phiếu in (tên khách, mẫu, phương pháp, chữ ký, QR).

<!-- excel: Đối chiếu 5 phiếu -->
| Ngày | Số phiếu | Nhóm vật liệu | Mục đối chiếu | Theo Excel/giấy | Theo phần mềm | Khớp (✓/✗) | Nếu lệch: nguyên do, ai xử lý | Người đối chiếu |
|---|---|---|---|---|---|---|---|---|
| | | | Số mẫu, chỉ tiêu | | | | | |
| | | | Số đo gốc | | | | | |
| | | | Kết quả tính | | | | | |
| | | | Kết luận Đạt/Không đạt | | | | | |
| | | | Hạn trả | | | | | |
| | | | Tiền | | | | | |
| | | | Phiếu in (PDF) | | | | | |

*Mỗi phiếu chép lại 7 dòng trên. Lệch kết quả tính hoặc kết luận = lỗi **nghiêm trọng**, báo ngay.*

## 4. Kế hoạch chạy song song 2 tuần

**Nguyên tắc:** Excel/giấy hiện nay **vẫn là chuẩn** trong 2 tuần; mọi phiếu đồng thời làm trên phần mềm. Không gửi khách phiếu in từ phần mềm cho tới khi chuyển hẳn (trừ khi Giám đốc quyết khác).

**Điều kiện bắt đầu (kiểm trước ngày 1):** (1) buổi nghiệm thu 49 kịch bản đã xong, lỗi nghiêm trọng đã sửa; (2) phần mềm chạy trên VPS với PostgreSQL thật, sao lưu tự động và sao lưu ngoài đã bật (Tài liệu 07 mục 2–3); (3) đã diễn tập khôi phục; (4) mỗi người có tài khoản riêng, vai trò quản lý đã bật xác thực 2 lớp; (5) cấu hình các nhóm vật liệu đưa vào chạy đã được Giám đốc duyệt.

<!-- excel: Kế hoạch song song -->
| Ngày | Việc chính | Ai | Đầu ra | Xong (✓) |
|---|---|---|---|---|
| Trước ngày 1 | Đào tạo theo vai, mỗi vai 45 phút (theo trang Hướng dẫn và hành trình Tài liệu 09 mục 9) | Người phụ trách phần mềm + từng vai | Danh sách người đã học | |
| Ngày 1 | Mọi phiếu mới nhập song song; cuối ngày đối chiếu 5 phiếu; họp 15 phút | Cả phòng; thư ký | 5 phiếu đối chiếu; sổ lỗi | |
| Ngày 2–5 | Như ngày 1; thêm: thử nghiệm viên dùng máy tính bảng ở 2 · Chờ thử; Trưởng phòng kiểm ở 3 · Chờ kiểm | Cả phòng | 5 phiếu/ngày; sổ lỗi | |
| Ngày 5 (thứ Sáu) | Rà tuần 1: tổng lỗi, lỗi nghiêm trọng đã sửa chưa; quyết định chạy tiếp tuần 2 | Giám đốc, Trưởng phòng, người phụ trách phần mềm | Biên bản rà tuần 1 | |
| Ngày 6–9 | Như tuần 1; thêm: thu tiền (từng phiếu và thu gộp), trả kết quả, công nợ trên phần mềm – Kế toán đối chiếu sổ công nợ hiện nay; một buổi chiều cho người làm trọn tự làm | Cả phòng; Kế toán | 5 phiếu/ngày; sổ lỗi | |
| Ngày 9 | Diễn tập sự cố: tắt mạng khi nhập (NT15); khôi phục bản sao lưu sang máy khác | Người phụ trách phần mềm + 1 TNV | Biên bản diễn tập | |
| Ngày 10 | Rà cuối: đối chiếu đủ ≥ 50 phiếu; chấm tiêu chí mục 5; Giám đốc quyết chuyển hẳn hay kéo dài | Giám đốc | Biên bản chuyển hẳn | |

**Họp 15 phút cuối ngày:** đọc sổ lỗi trong ngày → xếp mức → ai sửa, khi nào. Lỗi nghiêm trọng: người phụ trách phần mềm sửa trong ngày hoặc tạm dừng dùng phần đó.

**Quay lui:** nếu lỗi nghiêm trọng không sửa được trong 1 ngày làm việc → dừng dùng phần mềm, tiếp tục Excel/giấy; khôi phục bản sao lưu trước sự cố (`npm run restore`, Tài liệu 07 mục 3) – mục tiêu trong 1 giờ.

<!-- excel: Sổ lỗi -->
| Ngày giờ | Người báo | Màn hình / số phiếu / mã mẫu | Đã bấm gì – thấy gì | Mức (Nghiêm trọng / Nhỏ / Góp ý) | Người xử lý | Ngày sửa xong | Đã kiểm lại (✓) |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

## 5. Tiêu chí chuyển hẳn (Tài liệu 09 mục 17.3) – tình trạng 02/12/2026

<!-- excel: Tiêu chí chuyển hẳn -->
| # | Tiêu chí | Tình trạng 02/12/2026 | Ai xác nhận | Đạt (✓) |
|---|---|---|---|---|
| 1 | 100 % kiểm thử tự động đạt; 49/49 kịch bản đạt với người thật (tiếp nhận, thử nghiệm viên, Trưởng phòng, Giám đốc, kế toán) | Kiểm thử tự động: đạt hết (Tài liệu 12 mục 7, Đợt 4). 49 kịch bản: **chờ ASIA** chạy theo mục 2 | Giám đốc | |
| 2 | Người mới tự làm NT46 trong 15 phút; người làm trọn hoàn thành NT36 trong 20 phút | **Chờ ASIA** (bấm giờ ở buổi nghiệm thu) | Trưởng phòng | |
| 3 | Chạy song song 2 tuần, không lỗi nghiêm trọng; lỗi nhỏ đã sửa | **Chờ ASIA** (mục 4) | Giám đốc | |
| 4 | Đã chạy trên VPS với PostgreSQL thật; sao lưu ngoài và kiểm tra sức khỏe đã bật; đã diễn tập khôi phục | **Chưa**: chưa có VPS/Docker. Diễn tập khôi phục trên máy thử đạt 26/11/2026 | Người phụ trách phần mềm | |
| 5 | Các căn cứ 🔴 của nhóm vật liệu đưa vào dùng đã được QLKT xác minh | **Chờ ASIA**: QLKT kiểm V01–V23; Giám đốc quyết V19–V21 | QLKT | |
| 6 | Kế toán ASIA đã xem lại phần tiền: thu gộp (chia phiếu nợ cũ trước), trả khi còn nợ (không chặn), duyệt giá lệch quá giới hạn | **Chờ ASIA** (kịch bản NT26–NT33) | Kế toán, Giám đốc | |

**Chỉ chuyển hẳn khi cả 6 dòng đều ✓** – Giám đốc ký biên bản: ……………… Ngày: ……………
