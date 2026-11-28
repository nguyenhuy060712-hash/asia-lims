# Tài liệu 11 – BỘ NGHIỆM THU VÀ KẾ HOẠCH CHẠY SONG SONG (Đợt 4)
*28/11/2026 · Dành cho nhân viên ASIA tự chạy. Bản Excel để in/điền: `11 - Bo nghiem thu.xlsx` (tạo lại bằng `npm run nghiem-thu:excel` trong thư mục `app/` sau khi sửa tài liệu này).*
*Căn cứ: Tài liệu 09 mục 17.1 (41 kịch bản), 17.3 (tiêu chí đưa vào dùng), 19 (đào tạo, chạy song song).*

## 1. Làm thế nào

**Ai chạy:** ít nhất 4 người thật của ASIA cùng ngồi – một **Tiếp nhận**, một **Thử nghiệm viên**, **Trưởng phòng**, **Giám đốc** (QLKT tham gia các kịch bản thiết bị, cấu hình, chất lượng). Một người làm **thư ký**: ghi Đạt/Không đạt và góp ý vào bản Excel.

**Chuẩn bị (thư ký làm trước 1 ngày):**
1. Máy chủ chạy thử đã cập nhật bản mới nhất; mỗi người đăng nhập được bằng **tài khoản của mình** (Quản trị › Người dùng). Khi tập trước có thể dùng tài khoản demo `demo.<vai trò>@asia.local` (mật khẩu demo ghi ở đầu tệp `app/scripts/seed-demo.ts`; chỉ có trên máy thử).
2. Giám đốc cấp quyền **Làm trọn quy trình** cho một người (Quản trị › Làm trọn quy trình) để chạy S36–S41.
3. Có sẵn mẫu thật hoặc mẫu tập: 2 mẫu gạch, 1 mẫu keo dán gạch, 1 bộ gạch + cát + đá (đợt), một máy tính bảng.
4. Mỗi người đọc phần của mình trong trang **Hướng dẫn** (nút “?” trên thanh trên) – khoảng 10 phút.

**Ghi kết quả:** mỗi kịch bản ghi **Đạt** hoặc **Không đạt**; Không đạt thì ghi rõ bấm gì, thấy gì, giờ, số phiếu/mã mẫu, và mức:
- **Nghiêm trọng** – sai số liệu/kết quả, sai phiếu in, mất dữ liệu, ai đó làm được việc không có quyền, không làm tiếp được → dừng, báo ngay người phụ trách phần mềm.
- **Nhỏ** – làm được nhưng khó, chữ khó hiểu, chậm, hiển thị lệch.
- **Góp ý** – muốn làm khác đi.

**Cột “Claude chạy thử 28/11”:** kết quả người phụ trách phần mềm (Claude) đã tự chạy trước khi giao: **TD** = đã chạy trên trình duyệt; **KT** = có kiểm thử tự động đạt (tên tệp trong `app/tests/`); **Chờ ASIA** = cần người thật hoặc dữ liệu thật. Cột này để ASIA biết chỗ nào đã được thử – **không thay** cho việc ASIA chạy lại.

## 2. Bảng 41 kịch bản

<!-- excel: 41 kịch bản -->
| # | Kịch bản | Người làm (tài khoản tập) | Các bước bấm | Kết quả mong đợi (Đạt khi) | Claude chạy thử 28/11 | Đạt / Không đạt | Góp ý, mức lỗi |
|---|---|---|---|---|---|---|---|
| S01 | Nhận phiếu gạch 2 mẫu × 4 chỉ tiêu | Tiếp nhận (demo.tiep_nhan) | Bấm giờ. 1 · Nhận mẫu › + Phiếu mới → chọn khách, nhóm “7. Gạch xây” → Tạo phiếu & khai mẫu → gõ/dán 2 dòng mẫu (tên, mác, số lượng, số tem) → Thêm 2 mẫu → thẻ Chỉ tiêu và giá: tick 4 chỉ tiêu → Cập nhật chỉ tiêu → Nhận mẫu → ⋯ › In tem | Xong dưới 2 phút; tem in có QR; thẻ Tiến độ có 8 ô, bấm từng ô thấy hạn riêng đúng; hạn phiếu = hạn muộn nhất | TD đạt (phiếu 00005.26: 8 việc, hạn 07/12); KT dot2-ban-lam-viec | | |
| S02 | Nhận phiếu keo dán gạch có F1–F4 | Tiếp nhận | Tạo phiếu nhóm “18. Vữa, keo dán gạch” → khai 1 mẫu → chọn Thời gian mở và Bám dính F1–F4 → Nhận mẫu → thẻ Tiến độ bấm từng ô | Thời gian mở hạn khoảng 1 ngày; F1–F4 hạn 27–30 ngày; hạn phiếu theo F1–F4 | KT dot1-viec (hạn theo việc N11); Chờ ASIA với cấu hình keo đã duyệt | | |
| S03 | Nhận chỉ tiêu có cấu hình 🔴 (chưa xác minh) | Tiếp nhận + QLKT | Tạo phiếu gạch, chọn chỉ tiêu có căn cứ 🔴 → đọc khối Xem xét năng lực trước khi bấm Nhận mẫu → nhận → QLKT đăng nhập xem 🔔 | Cảnh báo hiện ngay trước khi nhận, ghi vào nhật ký phiếu; QLKT nhận chuông | TD đạt (cảnh báo 🔴 + chưa có chứng chỉ, bắt ghi cách xử lý mới cho nhận); KT dot1-viec N07–N09 | | |
| S04 | Thử nén 6 mẫu của 3 phiếu cùng lúc | Thử nghiệm viên (demo.thu_nghiem_vien) | Việc của tôi › nhóm “Xác định cường độ bền nén · 6 mẫu · 3 phiếu” › Thử cùng lúc ▶ → (lần đầu trong ngày) chọn máy nén → Bắt đầu nhập kết quả → nhập số đo → Xong tất cả mẫu đủ số ✓. Làm lại mẻ thứ hai trong ngày | Một màn hình cho cả 6 mẫu; thiết bị và nhiệt độ/độ ẩm tự điền; mẻ thứ hai không hỏi lại thiết bị | TD đạt (4 mẫu/2 phiếu; máy tính bảng 768px). **Đã sửa lỗi:** gõ ô cuối rồi bấm ngay “Xong tất cả” bị sót mẫu cuối; KT dot2-me-thu, dot4-nghiem-thu | | |
| S05 | Kết thúc sấy sớm | Thử nghiệm viên | Mẫu đang sấy chưa đủ giờ (thấy ở Việc của tôi › Đang chạy): quét tem 📷 hoặc mở phiếu › bấm ô việc → Kết thúc … → ghi lý do → … sau khi phát hành mở PDF phiếu | Bắt buộc ghi lý do; phiếu in ghi sai lệch phương pháp | KT lab (K08) | | |
| S06 | Viên lệch → thử lại, đủ dự phòng | Thử nghiệm viên | Nhập số đo có ≥ 2 viên lệch nhiều (ví dụ 30 và 200) → Xong ✓ | Báo phải thử lại; lần 2 hiện ngay ở Làm ngay; lần 1 vẫn còn (trang mẫu ghi “không dùng”) | KT dot1-viec (E04) | | |
| S07 | Viên lệch → thử lại, thiếu dự phòng | Thử nghiệm viên + Tiếp nhận | Như S06 với mẫu không còn viên dự phòng | Lần mới tự ⏸ tạm dừng “chờ mẫu”; Tiếp nhận nhận 🔔 | KT dot1-viec (E04/S07) | | |
| S08 | Khách gửi thêm mẫu, tiếp tục | Tiếp nhận | Mở phiếu ở S07 › bấm ô việc đang tạm dừng › Tiếp tục | Việc về đúng bước trước khi dừng; hạn cộng thêm số ngày đã dừng | KT dot1-viec (S08) | | |
| S09 | Trưởng phòng tự thử nén, kiểm các chỉ tiêu khác | Trưởng phòng (demo.truong_phong) | Trưởng phòng nhập kết quả nén một mẫu → Kiểm và duyệt › Kiểm | Kiểm được các chỉ tiêu người khác làm; việc nén của mình nằm ở “Việc bạn tự thử”, chờ Giám đốc/người khác kiểm | KT dot1-kiem (K-02) | | |
| S10 | Kiểm thời gian mở ngày 1 | Trưởng phòng | Sau khi TNV nhập Thời gian mở của phiếu keo (S02) → Kiểm và duyệt › Kiểm | Kiểm được ngay, không phải chờ F1–F4 | TD đạt (kiểm theo việc: chỉ tiêu kích thước hiện kiểm khi các việc khác chưa có kết quả); KT dot1-kiem (K-01) | | |
| S11 | Phát hành từng phần phiếu keo, 28 ngày sau phát hành bổ sung | Giám đốc (demo.giam_doc) | Kiểm và duyệt › Duyệt phát hành › mẫu keo › Duyệt phát hành… → chọn phát hành từng phần, lý do “Phép thử dài” → phát hành. Khi F1–F4 xong: duyệt phần còn lại. Quét QR hai phiếu | Có phiếu KQ… và KQ…-B1; QR mỗi phiếu chỉ tới phiếu kia; tiền phiếu không đổi | KT dot1-phat-hanh (R01) | | |
| S12 | Thầu phụ trễ, phát hành phần còn lại | Giám đốc + Tiếp nhận | Phiếu có chỉ tiêu Thuê ngoài chưa có kết quả → phát hành từng phần lý do “Chờ thầu phụ” → khi có kết quả: 2 · Thử nghiệm › Thuê ngoài nhập kết quả → kiểm → duyệt | Phiếu đầu ghi đúng phần đã có; phần thầu phụ vào phiếu bổ sung -B1 | KT dot1-phat-hanh (R02), dot1-viec (T5) | | |
| S13 | Hủy một chỉ tiêu đang ngâm | Tiếp nhận | Phiếu có chỉ tiêu đang ngâm › ⋯ › ✕ Hủy chỉ tiêu → ghi lý do → xem thẻ Tiền và phiếu kết quả | Tiền giảm; ô việc ✕; phiếu kết quả ghi “không thực hiện – lý do” | KT dot2-ban-lam-viec (S13) | | |
| S14 | Máy nén hỏng → dừng hàng loạt → sửa xong → tiếp tục | QLKT (demo.ql_ky_thuat) | Quản lý › Kỹ thuật › Thiết bị › máy nén › Báo hỏng / Ngừng dùng: ghi mô tả, người theo dõi → Báo và tạm dừng N việc → xem 2 · Thử nghiệm › Bảng công việc cột Tạm dừng → quay lại thiết bị › Dùng lại (tick Tiếp tục N việc) | Số việc dừng = số việc báo trước; dùng lại thì đúng các việc đó tiếp tục, hạn lùi theo ngày dừng | TD đạt (MN01: dừng 4 việc, dùng lại 4 việc); KT dot3-thiet-bi | | |
| S15 | Hai người cùng mở nhập một việc | 2 Thử nghiệm viên, 2 máy | Người 1 mở nhập việc A; người 2 mở cùng việc A | Người 2 thấy “🔒 đang được … nhập”, chỉ xem; bấm Tiếp quản thì ghi nhật ký | KT dot2-me-thu (E07/S15) | | |
| S16 | Mất mạng khi nhập | Thử nghiệm viên | Đang nhập số đo → tắt Wi-Fi → gõ tiếp, bấm Xong ✓ → bật Wi-Fi lại. Lần 2: tắt Wi-Fi, gõ, tải lại trang | Báo “Không gửi được… vẫn giữ tạm trên máy”; có mạng tự gửi; tải lại trang thì hỏi khôi phục; không mất số | Chờ ASIA (cần tắt mạng thật trên máy tính bảng) | | |
| S17 | Trả lại một việc | Trưởng phòng | Kiểm › chọn một việc sai → Trả lại (lý do) | Chỉ việc đó quay về Tới hạn thử; các việc khác của mẫu giữ nguyên; người thử nhận 🔔 | KT dot1-kiem (K-04) | | |
| S18 | Người kiểm yêu cầu thử lại | Trưởng phòng | Kiểm › một việc → Yêu cầu thử lại (lý do) | Lần cũ ghi “không dùng – lý do”; có lần thử mới | KT dot1-kiem (K-05) | | |
| S19 | Sai sau phát hành phiếu bổ sung | Giám đốc | Mở mẫu có phiếu -B1 › Phát hành bản thay thế (lý do) → kiểm → duyệt → quét QR phiếu cũ | Có phiếu -B1-R1; QR phiếu cũ báo “đã bị thay thế” | KT dot1-phat-hanh (R05) | | |
| S20 | Duyệt 40 mẫu một lúc | Giám đốc | Duyệt phát hành › chọn 40 mẫu → Duyệt phát hành phiếu đã chọn → trong lúc chạy mở trang khác | Thanh tiến độ chạy nền; làm việc khác được; phiếu lỗi báo riêng, không kéo phiếu khác | KT dot3-kiem-duyet (S20); Chờ ASIA với 40 mẫu thật | | |
| S21 | Khách hỏi tiến độ qua điện thoại | Tiếp nhận | Bấm giờ. Ctrl + K → gõ số điện thoại khách (gõ liền hoặc có dấu cách) → Enter → mở phiếu đọc tiến độ | Tìm ra và trả lời được dưới 15 giây | TD đạt (“0988 111 222” ra đúng các mẫu của khách); KT dot2-ban-lam-viec | | |
| S22 | Trả kết quả khi còn nợ | Tiếp nhận | Phiếu đã phát hành, chưa thu đủ → nút chính Trả kết quả → chọn phiếu, cách trả, người nhận → Ghi nhận đã trả | Cảnh báo còn nợ; phải ghi lý do mới trả được; nhật ký ghi lý do | TD đạt (phiếu 00004.26: chưa ghi lý do thì bị chặn, có cảnh báo số nợ); KT dot2-tra-ket-qua (R07/S22) | | |
| S23 | Nhận cùng đợt gạch + cát + đá | Tiếp nhận | 1 · Nhận mẫu › Nhận cùng đợt → khách, 3 nhóm → Tạo đợt nhận → khai mẫu, chỉ tiêu từng phiếu → Nhận mẫu tất cả → In tem cả đợt → (sau) Thu tiền gộp, trả gộp tải gói ZIP | 3 phiếu, 1 mã đợt DN26-…; phiếu thiếu thông tin báo riêng; thu và trả gộp đúng | KT dot3-dot-nhan (S23/N01) | | |
| S24 | Thử nghiệm viên nghỉ | Trưởng phòng + TNV khác | TNV A không đăng nhập trọn 1 ngày làm việc → TNV B mở Việc của tôi; Trưởng phòng mở 2 · Thử nghiệm › Bảng công việc › Người được giao vắng | Việc tới hạn của A hiện cho người khác với nhãn “vắng” | KT dot2-viec-cua-toi (S24) | | |
| S25 | Kéo thẻ không hợp lệ | Trưởng phòng | Bảng công việc: kéo thẻ “Chờ chuẩn bị” thẳng sang “Tới hạn thử” | Thẻ bật về, hiện lý do (ví dụ “Chưa bắt đầu sấy… kéo sang Đang chuẩn bị trước”) | TD đạt; KT dot3-bang-cong-viec | | |
| S26 | Sự không phù hợp → giữ phát hành | QLKT + Giám đốc | Quản lý › Chất lượng › Truy vết → ghi Sự không phù hợp có giữ phát hành → Giám đốc thử duyệt mẫu liên quan → Giám đốc ra quyết định → duyệt lại | Không duyệt được (⛔ có lý do) đến khi Giám đốc quyết | KT dot1-phat-hanh (chốt kỹ thuật) | | |
| S27 | Cấu hình mới có hiệu lực giữa chừng | QLKT + Giám đốc | QLKT sửa bảng mức yêu cầu → trình → Giám đốc duyệt với “Hiệu lực từ ngày” tương lai; so mẫu nhận trước và sau | Mẫu nhận trước giữ phiên bản cũ | KT config (A3) | | |
| S28 | Đổi cách kiểm A → B | Giám đốc / Quản trị | Quản trị › Cấu hình chung › Cách kiểm = B → lưu → Giám đốc duyệt mẫu có việc chưa kiểm → Quản trị › Nhật ký | Việc chưa kiểm đi theo cách mới (người duyệt kiểm luôn); nhật ký ghi thay đổi | KT lab (cách kiểm A/B) | | |
| S29 | Người dùng mới (chưa học) nhận 1 phiếu và tìm việc của mình | Một nhân viên mới | Không hướng dẫn miệng. Bấm giờ. Chỉ được dùng nút “?” và dòng gợi ý trên màn hình: tạo, nhận 1 phiếu; rồi tìm việc của mình ở Việc của tôi | Tự làm được trong 15 phút | Chờ ASIA (cần người thật). Trang Hướng dẫn và nút “?” theo màn hình đã viết mới | | |
| S30 | Máy tính bảng, màn hình hẹp | Thử nghiệm viên | Làm S04, S05 trên máy tính bảng (dọc và ngang) | Mọi thao tác của TNV làm được, nút không chồng nhau | TD đạt (768 × 1024: Việc của tôi, mẻ thử); Chờ ASIA trên máy tính bảng thật | | |
| S31 | Phiếu 30 mẫu × 10 chỉ tiêu | Trưởng phòng | Mở phiếu lớn › thẻ Tiến độ, cuộn ngang/dọc | Cuộn mượt, mở dưới 1 giây | KT perf (111 ms) | | |
| S32 | Dữ liệu một năm giả lập | Người phụ trách phần mềm | `npm run perf` | Màn hình chính dưới 1 giây | KT perf (19/19 màn hình < 1 giây, 24.000 mẫu) | | |
| S33 | Chuyển đổi dữ liệu cũ | Người phụ trách phần mềm + QLKT | Chạy chuyển đổi trên bản sao dữ liệu thật ở VPS thử nghiệm; xem bảng kiểm đếm; mở 5 phiếu PDF cũ, quét QR | Kiểm đếm khớp 100 %; mã băm PDF không đổi | KT dot1-viec (D08, dữ liệu thử); Chờ ASIA (dữ liệu thật trên VPS) | | |
| S34 | Phân quyền: thử nghiệm viên mở trang duyệt | Thử nghiệm viên | Gõ thẳng địa chỉ `/duyet` | Bị chặn: “Bạn chưa có quyền mở trang này” | TD đạt; KT rbac | | |
| S35 | Xuất nhật ký cho đánh giá viên | Quản trị | Quản trị › Nhật ký → lọc ngày/đối tượng → ⬇ Xuất Excel cho đánh giá viên → mở tệp | Excel đủ cột: ai, gì, lúc nào, trước/sau, lý do | TD đạt (tải được tệp .xlsx); KT dot3-tim-nhanh (D09) | | |
| S36 | Một người làm trọn: nhận → thử → tự kiểm → phát hành → trả → thu tiền | Người được cấp quyền Làm trọn | Bấm giờ (không tính thời gian chờ chuẩn bị và 10 phút chờ tự kiểm). Bàn làm việc của phiếu: Nhận mẫu → Nhập kết quả → Xong → Tự kiểm và phát hành (tick 3 ô) → Trả kết quả → Thu tiền | Không phải rời Bàn làm việc; phiếu in một ô ký “Thử nghiệm và phê duyệt”; nhật ký ghi tự kiểm; ≤ 20 phút | TD đạt: tự kiểm (3 ô tick, khóa đủ 10 phút) → phát hành từng phần KQ26-000003 → trang Trả kết quả; KT dot1-kiem, dot1-phat-hanh. Chưa bấm giờ với người thật | | |
| S37 | Người không có quyền làm trọn tự kiểm | Thử nghiệm viên | Nhập kết quả một việc, rồi tìm cách tự kiểm việc đó | Không có nút tự kiểm; nếu cố gửi thì máy chủ chặn và ghi “cần người khác hoặc Giám đốc” | KT dot1-kiem (S37) | | |
| S38 | Tự phát hành phiếu có kết quả không đạt | Người làm trọn + Giám đốc | Làm trọn một mẫu có kết quả không đạt → Giám đốc mở Việc của tôi › Chờ tôi | Phiếu vào hậu kiểm bắt buộc; Giám đốc thấy trong Chờ tôi | KT dot1-kiem (O05/S38) | | |
| S39 | Hậu kiểm phát hiện sai | Giám đốc | Quản lý › Chất lượng › Hậu kiểm › phiếu ở S38 › Có vấn đề (ghi rõ) | Tạo sự không phù hợp + bản thay thế; QR phiếu cũ báo đúng | KT dot1-kiem (O06/S39) | | |
| S40 | Quyền làm trọn hết hạn giữa chừng | Giám đốc + người làm trọn | Giám đốc cấp quyền có thời hạn ngắn (hoặc thu hồi) khi người đó đang có việc Xong chờ tự kiểm | Việc chuyển sang chờ người khác kiểm; Giám đốc nhận 🔔 | KT dot1-kiem (O07/S40) | | |
| S41 | Cùng ngày: sáng đủ người (cách A), chiều còn một người (làm trọn) | Cả nhóm | Sáng: TNV thử, Trưởng phòng kiểm, Giám đốc duyệt. Chiều: người làm trọn làm hết một phiếu khác | Cả hai cách chạy đúng, không phải đổi cài đặt | KT dot1-kiem (S41) | | |

**Tổng hợp sau buổi nghiệm thu** (thư ký điền): Đạt …/41 · Không đạt … (nghiêm trọng …, nhỏ …) · Người ký: Tiếp nhận ……… Thử nghiệm viên ……… Trưởng phòng ……… Giám đốc ………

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

**Điều kiện bắt đầu (kiểm trước ngày 1):** (1) buổi nghiệm thu 41 kịch bản đã xong, lỗi nghiêm trọng đã sửa; (2) phần mềm chạy trên VPS với PostgreSQL thật, sao lưu tự động và sao lưu ngoài đã bật (Tài liệu 07 mục 2–3); (3) đã diễn tập khôi phục; (4) mỗi người có tài khoản riêng, vai trò quản lý đã bật xác thực 2 lớp; (5) cấu hình các nhóm vật liệu đưa vào chạy đã được Giám đốc duyệt.

<!-- excel: Kế hoạch song song -->
| Ngày | Việc chính | Ai | Đầu ra | Xong (✓) |
|---|---|---|---|---|
| Trước ngày 1 | Đào tạo theo vai, mỗi vai 45 phút (theo trang Hướng dẫn và hành trình Tài liệu 09 mục 9) | Người phụ trách phần mềm + từng vai | Danh sách người đã học | |
| Ngày 1 | Mọi phiếu mới nhập song song; cuối ngày đối chiếu 5 phiếu; họp 15 phút | Cả phòng; thư ký | 5 phiếu đối chiếu; sổ lỗi | |
| Ngày 2–5 | Như ngày 1; thêm: thử nghiệm viên dùng máy tính bảng; Trưởng phòng dùng Bảng công việc giao việc | Cả phòng | 5 phiếu/ngày; sổ lỗi | |
| Ngày 5 (thứ Sáu) | Rà tuần 1: tổng lỗi, lỗi nghiêm trọng đã sửa chưa; quyết định chạy tiếp tuần 2 | Giám đốc, Trưởng phòng, người phụ trách phần mềm | Biên bản rà tuần 1 | |
| Ngày 6–9 | Như tuần 1; thêm: thu tiền, trả kết quả, công nợ trên phần mềm; một buổi chiều cho người làm trọn tự làm | Cả phòng; Kế toán | 5 phiếu/ngày; sổ lỗi | |
| Ngày 9 | Diễn tập sự cố: tắt mạng khi nhập (S16); khôi phục bản sao lưu sang máy khác | Người phụ trách phần mềm + 1 TNV | Biên bản diễn tập | |
| Ngày 10 | Rà cuối: đối chiếu đủ ≥ 50 phiếu; chấm tiêu chí mục 5; Giám đốc quyết chuyển hẳn hay kéo dài | Giám đốc | Biên bản chuyển hẳn | |

**Họp 15 phút cuối ngày:** đọc sổ lỗi trong ngày → xếp mức → ai sửa, khi nào. Lỗi nghiêm trọng: người phụ trách phần mềm sửa trong ngày hoặc tạm dừng dùng phần đó.

**Quay lui:** nếu lỗi nghiêm trọng không sửa được trong 1 ngày làm việc → dừng dùng phần mềm, tiếp tục Excel/giấy; khôi phục bản sao lưu trước sự cố (`npm run restore`, Tài liệu 07 mục 3) – mục tiêu trong 1 giờ.

<!-- excel: Sổ lỗi -->
| Ngày giờ | Người báo | Màn hình / số phiếu / mã mẫu | Đã bấm gì – thấy gì | Mức (Nghiêm trọng / Nhỏ / Góp ý) | Người xử lý | Ngày sửa xong | Đã kiểm lại (✓) |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

## 5. Tiêu chí chuyển hẳn (Tài liệu 09 mục 17.3) – tình trạng 28/11/2026

<!-- excel: Tiêu chí chuyển hẳn -->
| # | Tiêu chí | Tình trạng 28/11/2026 | Ai xác nhận | Đạt (✓) |
|---|---|---|---|---|
| 1 | 100 % kiểm thử tự động đạt; 41/41 kịch bản đạt với người thật (một tiếp nhận, một thử nghiệm viên, Trưởng phòng hoặc Giám đốc) | Kiểm thử tự động: đạt hết (xem Tài liệu 10, bảng tiến độ Đợt 4). 41 kịch bản: **chờ ASIA** chạy theo mục 2 | Giám đốc | |
| 2 | Người mới tự làm S29 trong 15 phút; người làm trọn hoàn thành S36 trong 20 phút | **Chờ ASIA** (bấm giờ ở buổi nghiệm thu) | Trưởng phòng | |
| 3 | Chạy song song 2 tuần, không lỗi nghiêm trọng; lỗi nhỏ đã sửa | **Chờ ASIA** (mục 4) | Giám đốc | |
| 4 | Đã chạy trên VPS với PostgreSQL thật; sao lưu ngoài và kiểm tra sức khỏe đã bật; đã diễn tập khôi phục | **Chưa**: chưa có VPS/Docker. Diễn tập khôi phục trên máy thử đạt 26/11/2026 | Người phụ trách phần mềm | |
| 5 | Các căn cứ 🔴 của nhóm vật liệu đưa vào dùng đã được QLKT xác minh | **Chờ ASIA**: QLKT kiểm V01–V23; Giám đốc quyết V19–V21 | QLKT | |

**Chỉ chuyển hẳn khi cả 5 dòng đều ✓** – Giám đốc ký biên bản: ……………… Ngày: ……………
