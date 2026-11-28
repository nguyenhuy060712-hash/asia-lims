# Tài liệu 10 – KẾ HOẠCH THI CÔNG GIAO DIỆN MỚI (theo Tài liệu 09)
*27/11/2026 · Giám đốc đã duyệt. Đọc tài liệu này **trước** khi code. Chỉ mở mục cần thiết của Tài liệu 09, không đọc cả tài liệu.*

## Cách làm (tiết kiệm token, không giảm chất lượng)
- **Mỗi đợt một phiên mới.** Đầu phiên đọc: `app/CLAUDE.md`, tài liệu này, và các mục của Tài liệu 09 ghi trong đợt.
- Trong lúc làm: chỉ chạy kiểm thử của phần đang sửa (`npx vitest run tests/<tệp>`). Cuối đợt: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, xem trên trình duyệt một lần (ưu tiên đọc chữ, chỉ chụp ảnh khi xem bố cục).
- Việc làm theo khuôn (viết hàng loạt bài kiểm thử, đổi từ ngữ) → giao cho mô hình nhẹ hơn; phần lõi (trạng thái, phát hành, chuyển đổi dữ liệu) làm trực tiếp.
- Lưu mốc Git sau mỗi bước đạt. Cuối đợt: cập nhật bảng tiến độ ở cuối tài liệu này + tiến độ ở trang Tổng quan; báo cáo ngắn.
- Không viết lại tài liệu dài. Có thay đổi thiết kế thì sửa đúng mục trong Tài liệu 09, ghi một dòng vào "Nhật ký thay đổi" ở cuối tài liệu này.
- Giữ nguyên các quy tắc trong `app/CLAUDE.md` (quyền kiểm ở máy chủ, `audit()`, không xóa cứng, số đo gốc, phiên bản cấu hình, không dùng expr-eval, không đọc `.env.local`).
- Máy dev dùng PGlite: **dừng máy chủ chạy thử trước khi chạy `npm run db:migrate`**. Đổi bảng theo trình tự: sửa schema → `npm run db:generate` → đổi tên tệp migration cho dễ đọc (sửa cả `drizzle/meta/_journal.json`) → `npm run db:migrate`.

## Bản đồ mã nguồn hiện tại (để khỏi dò lại)
| Phần | Tệp |
|---|---|
| Trạng thái việc/mẫu, lưu số liệu, thử lại, nhận mẫu, tạo việc | `app/src/lib/lab-core.ts` (`ASG_STATUS`, `SAMPLE_STATUS`, `saveAssignmentData`, `refreshSampleStatus`, `confirmRequest`, `issueSample`, `createAssignment`, `revisionsOf`) |
| Soát xét, trả lại, phát hành, dữ liệu in phiếu, bản thay thế | `app/src/lib/report-core.ts` (`sampleIssues`, `acceptReview`, `returnForRework`, `buildSnapshot`, `issueReport`, `reopenForReplacement`) |
| Thêm/hủy sau tiếp nhận | `app/src/lib/change-core.ts` |
| Thầu phụ, xem xét năng lực, giao nhận | `app/src/lib/b13-core.ts` (`receiveFromSubcontractor` ghi `enteredBy` – lỗi T5) |
| Tiền | `app/src/lib/money-core.ts` (`billedSamples`) |
| Hàng đợi soát xét/duyệt | `app/src/lib/queue-data.ts`; trang `app/src/app/(app)/soat-xet`, `duyet`; actions `app/src/app/(app)/ket-qua/actions.ts` |
| Nhập số liệu | `app/src/app/(app)/phien-thu/[id]/session-entry.tsx`, `phien-thu/actions.ts`, `app/src/lib/session-data.ts` |
| Phiếu yêu cầu | `app/src/app/(app)/tiep-nhan/[id]/page.tsx` (+ `sample-grid.tsx`), `tiep-nhan/actions.ts` |
| Việc của tôi (M1), Mẫu & giao việc, mẫu (M12) | `app/src/app/(app)/viec` + lõi `app/src/lib/mywork-core.ts`; `mau`, `mau/[id]` (`/hom-nay` chỉ chuyển hướng) |
| Bàn làm việc phiếu (M3) + khung việc (M4) + Trả kết quả (M10) | `app/src/app/(app)/tiep-nhan/[id]/page.tsx`, `tabs.tsx`, `task-drawer.tsx`, `tra/page.tsx`; lõi thuần `app/src/lib/workbench-core.ts` (bước phiếu, nút chính, nhãn việc) |
| Mẻ thử tự tạo (M5), khóa mềm, tiếp quản, thiết bị hết hạn giữa mẻ | `app/src/lib/batch-core.ts`; trang `phien-thu/[id]` (M5), `phien-thu/moi` (chọn thiết bị khi chưa tự điền được) |
| Thành phần giao diện dùng chung | `app/src/components/workbench-ui.tsx` (StepBar, SegBar, StatusTag/TaskTag, Tabs, MoreMenu, Drawer, PauseForm), `wb-client.tsx` (Esc, Ctrl+Enter), CSS cuối `globals.css` |
| Nhật ký và trao đổi (ghi chú, nhắc tên, tệp) | `app/src/lib/activity-core.ts`, `components/activity-panel.tsx`, `ket-qua/activity-actions.ts`, `lib/upload.ts`, tải tệp `api/tep/[id]` |
| PDF phiếu, biên bản | `app/src/lib/pdf/report-pdf.tsx`, `record-pdf.tsx` |
| Menu, chuông | `app/src/app/(app)/layout.tsx`, `app/src/lib/notify-core.ts` |
| Quyền | `app/src/lib/permissions.ts` (thêm quyền mới ở đây + vai trò mặc định) |
| Bảng dữ liệu | `app/src/db/schema/lab.ts`, `finance.ts`, `config.ts`, `rbac.ts`; migration trong `app/drizzle/` (mới nhất 0012) |
| Kiểm thử | `app/tests/*.test.ts` dùng `freshDb()` trong `tests/test-db.ts` |
| Tài khoản thử | `npm run seed:demo` (có `demo.toan_quyen@asia.local`); tắt/bật 2 lớp: `npm run dev:2fa -- tat|bat` |

---

## ĐỢT 1 – Lõi theo việc + phát hành từng phần + làm trọn quy trình (≈ 8 ngày công)
**Đọc Tài liệu 09:** mục 3.4, 6.1–6.3, 6.5–6.7, 6.9, 6.11, 7, 8.1 (N07–N09), 8.4, 8.5, 8.8, 14, 16.

| Bước | Việc | Tệp chính | Kiểm thử phải đạt (tên tình huống ở Tài liệu 09 mục 8) |
|---|---|---|---|
| 1.1 | Bảng: tạm dừng, ngày dự kiến xong/hạn riêng, ưu tiên, khóa đang nhập, "không thử được", lý do lần thử "không dùng"; phiếu kết quả: loại, phiếu gốc, danh sách việc, lý do; quyền làm trọn (bảng mới); hậu kiểm; cấu hình chung mới | `schema/lab.ts`, `config.ts`/`rbac.ts`, migration 0011 | migrate sạch trên PGlite |
| 1.2 | Trạng thái việc 6 bước + nhãn; mẫu/phiếu **tính ra** từ việc; chuyển đổi dữ liệu cũ có kiểm đếm (16.2) | `lab-core.ts`, script chuyển đổi | D08; mọi bài kiểm thử cũ vẫn đạt |
| 1.3 | Kiểm theo việc; bốn mắt theo việc; cách A/B; trả lại từng việc; yêu cầu thử lại; bỏ kiểm | `report-core.ts`, `ket-qua/actions.ts` | K-01…K-08 |
| 1.4 | Quyền "Làm trọn quy trình" (cấp theo người, phạm vi, thời hạn); tự kiểm (3 ô tick, chờ tối thiểu); hậu kiểm (100 %/ngẫu nhiên, hạn) | lõi mới `app/src/lib/workflow-core.ts`, `permissions.ts` | O01–O12 |
| 1.5 | Tạm dừng/tiếp tục (việc, mẫu, phiếu, theo thiết bị); hạn lùi theo ngày dừng; nhắc quá 3 ngày | `workflow-core.ts` | P-, X03, S07–S08 |
| 1.6 | Thử lại: tự tạm dừng khi thiếu dự phòng; giới hạn 3 lần; "không thử được" | `lab-core.ts` | E04, E13, E17 |
| 1.7 | Thầu phụ: người nhận ≠ người thử | `b13-core.ts` | T5 |
| 1.8 | Hạn theo việc, trễ theo việc, ưu tiên Gấp | `lab-core.ts` | N10, N11 |
| 1.9 | Cảnh báo sớm lúc nhận: cấu hình 🔴/chưa duyệt, không ai đủ năng lực, thiết bị hết hạn | `lab-core.ts` `confirmRequest`, trang phiếu | N07–N09 |
| 1.10 | Phát hành: đủ / từng phần / bổ sung (-B1) / thay thế; ghi chỉ tiêu hủy; kết luận theo phần; một ô ký khi một người; QR chuỗi phiếu; tạo PDF chạy nền | `report-core.ts`, `report-pdf.tsx`, `xac-thuc/[token]` | R01–R12 |
| 1.11 | Màn hình tối thiểu để dùng được lõi ngay: nút kiểm/tự kiểm/tạm dừng/phát hành từng phần trên trang soát xét–duyệt hiện có, trang hậu kiểm, thẻ cấp quyền trong Quản trị › Người dùng | trang hiện có + `chat-luong/hau-kiem` | S09–S12, S36–S41 |
**Xong đợt khi:** toàn bộ kiểm thử đạt (cũ + mới cho các tình huống trên); build sạch; chạy được trên trình duyệt kịch bản S10, S11, S36.

## ĐỢT 2 – Bàn làm việc của phiếu + Việc của tôi + nhập không mở phiên (≈ 5,5 ngày công)
**Đọc Tài liệu 09:** mục 5, 6.4, 6.8, 6.10, 10.3, 11.1–11.5, 11.9–11.10, 11.12, 12, 13.
| Bước | Việc | Kiểm thử |
|---|---|---|
| 2.1 | Thành phần dùng chung: thanh tiến trình, thanh nhiều đoạn, nhãn trạng thái (màu + ký hiệu + chữ), nút chính, khung bên, hộp thoại tạm dừng | xem trên trình duyệt |
| 2.2 | Nhật ký và trao đổi (ghi chú, nhắc tên, tệp) dùng cho phiếu và mẫu | bài kiểm thử lưu/đọc |
| 2.3 | Bàn làm việc phiếu (M3): thanh tiến trình, nút chính theo ưu tiên, nút thông minh, ma trận, thẻ, menu ⋯; khung chi tiết việc (M4) | S01, S13, S21, D15 |
| 2.4 | Mẻ thử tự tạo, tự điền thiết bị/môi trường; nhập (M5) chuyển từ phiên thử; khóa mềm; Xong → tự kiểm khi có quyền | E01, E07, E09, S04, S15 |
| 2.5 | Việc của tôi (M1) gom theo phép thử; Chờ tôi; Sắp tới; chỉ số; không tự báo cho mình | S24, O09 |
| 2.6 | Trả kết quả (M10) | R07, S22 |
**Xong đợt khi:** đạt kiểm thử; S01, S04, S21, S29, S30 chạy được trên trình duyệt (cả khổ máy tính bảng). **Mời ASIA dùng thử từ đây.**

## ĐỢT 3 – Bảng công việc, kiểm/duyệt mới, đợt nhận, menu (≈ 5 ngày công)
**Đọc Tài liệu 09:** mục 6.12, 10.1–10.2, 11.6–11.8, 11.11, 11.13–11.16, 15, 16.3.
| Bước | Việc | Kiểm thử |
|---|---|---|
| 3.1 | Bảng công việc kanban theo việc (kéo thả có kiểm điều kiện, chọn nhiều, lọc, giới hạn 50 thẻ/cột) | D02, S25 |
| 3.2 | Kiểm và duyệt (M7), hộp thoại phát hành (M8), tự kiểm (M14) hoàn chỉnh | S20, S37–S38 |
| 3.3 | Đợt nhận (M11): nhiều phiếu, một mã đợt, thu và trả gộp | N01, S23 |
| 3.4 | Thiết bị: báo hỏng → tạm dừng hàng loạt; dùng lại → tiếp tục | X03, S14 |
| 3.5 | Menu 7 mục, đổi từ ngữ (bảng mục 5), Ctrl+K mở rộng (số điện thoại, tem, đợt), quét QR tem, xuất nhật ký | D06, D07, D09 |
| 3.6 | Hiệu năng: chuông và chỉ số một truy vấn + lưu đệm; phân trang; giả lập 24.000 mẫu | D05, S31, S32 |
| 3.7 | Rà bảng đối chiếu mục 15: không màn hình/thao tác cũ nào mất | đối chiếu từng dòng |
**Xong đợt khi:** đạt toàn bộ kiểm thử; mọi màn hình chính dưới 1 giây với dữ liệu giả lập.

## ĐỢT 4 – Nghiệm thu và đưa vào dùng (≈ 1 ngày công + thời gian chạy song song)
- Chạy 41 kịch bản (Tài liệu 09 mục 17.1) cùng người thật của ASIA; sửa góp ý.
- Viết lại trang Hướng dẫn và nút "?"; Tài liệu 07 phần vận hành.
- Chạy song song 2 tuần; đối chiếu 5 phiếu mỗi ngày; đủ tiêu chí mục 17.3 thì chuyển hẳn.

---

## Bảng tiến độ (cập nhật cuối mỗi đợt)
| Đợt | Trạng thái | Phiên | Mốc Git | Ghi chú |
|---|---|---|---|---|
| 1 | ✓ Xong 27/11/2026 | Phiên Đợt 1 | 8a9f276 → 011fffe | 230 kiểm thử đạt (184 cũ + 46 mới, tệp `tests/dot1-*.test.ts`); migration 0011; S10, S11, S36 chạy trên trình duyệt. Chưa làm (để Đợt 2–3 theo kế hoạch): màn hình M3/M5/M14 đầy đủ, khóa mềm khi nhập (E07), "Vẫn trả" trên màn hình M10 |
| 2 | ✓ Xong 28/11/2026 | Phiên Đợt 2 | aadafda → (mốc cuối Đợt 2) | 250 kiểm thử đạt (+20 mới, tệp `tests/dot2-*.test.ts`); migration 0012 (nhật ký trao đổi, người nhận khi trả); S01, S04, S21, S29, S30 chạy trên trình duyệt (cả khổ máy tính bảng/điện thoại). Chưa làm (Đợt 3): kanban M6, M7/M8/M14 hoàn chỉnh, đợt nhận M11, menu 7 mục + đổi từ ngữ toàn bộ, Ctrl+K mở rộng (tem, đợt) |
| 3 | Chưa bắt đầu | | | |
| 4 | Chưa bắt đầu | | | |

## Nhật ký thay đổi thiết kế
| Ngày | Thay đổi | Mục Tài liệu 09 |
|---|---|---|
| 27/11/2026 | Tạo kế hoạch | – |
| 27/11/2026 | Giữ mã trạng thái cũ cho bước ④ (`da_nhap`) và ⑤ (`da_soat_xet`), thêm ⑥ `da_phat_hanh`; tạm dừng là nhãn phụ (bước chính không đổi, Tiếp tục về đúng bước) – tránh sửa hàng loạt màn hình cũ | 6.1, 6.2, 16.2 |
| 27/11/2026 | Trạng thái mẫu vẫn lưu một cột nhưng chỉ do máy tính lại từ các việc; thêm `tam_dung`, `phat_hanh_mot_phan` | 6.5 |
| 27/11/2026 | "Việc chờ thiết bị" (X03, N09) suy ra từ các phiên thử đã ghi thiết bị cho cùng biểu mẫu (chưa có bảng gắn phép thử – thiết bị) | 6.2, 8.1 N09 |
| 27/11/2026 | Cấp quyền Làm trọn là trang riêng Quản trị › Làm trọn quy trình (Giám đốc không có quyền quản lý người dùng) | 11.16 |
| 27/11/2026 | Trả kết quả khi chưa thu đủ (R07): làm luôn phần lõi + ô lý do trên trang mẫu ở Đợt 1 | 6.11, 8.5 |
| 28/11/2026 | Tab của bàn làm việc phiếu dùng đường dẫn `?the=…`, khung việc `?viec=…`, hộp thoại ⋯ `?mo=…` (gửi link cho đồng nghiệp được, quay lại đúng chỗ) | 11.3, 11.4 |
| 28/11/2026 | "Thông tin phiếu (in trên phiếu)" đặt trong thẻ Mẫu (thu gọn sau khi nhận) | 11.3 |
| 28/11/2026 | Người được giao "vắng" = không đăng nhập trọn ≥ 1 ngày làm việc (chưa vào hôm nay và cũng không vào ngày làm việc trước) | 6.10 |
| 28/11/2026 | Mẻ thử giữ đường dẫn `/phien-thu/…` (đổi tên hiển thị thành "Mẻ thử"); trang chọn thiết bị chỉ mở khi không tự điền được | 6.4, 11.5 |
| 28/11/2026 | Đăng nhập xong vào thẳng "Việc của tôi" (thay Tổng quan); cảnh báo sớm lúc nhận mẫu ghi luôn vào nhật ký phiếu | 11.1, 8.1 |
| 28/11/2026 | Tìm theo số điện thoại khách/người liên hệ đưa vào Tra cứu + ô tìm nhanh ngay Đợt 2 (S21) | 10.2 |
