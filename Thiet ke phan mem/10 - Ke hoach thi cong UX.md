# Tài liệu 10 – KẾ HOẠCH THI CÔNG GIAO DIỆN MỚI (theo Tài liệu 09)
*27/11/2026 · Giám đốc đã duyệt. Đọc tài liệu này **trước** khi code. Chỉ mở mục cần thiết của Tài liệu 09, không đọc cả tài liệu.*

> **Cập nhật 02/12/2026:** sau tài liệu này, giao diện được làm lại lần hai theo **Tài liệu 12** (3 tầng Phiếu · Mẫu · Chỉ tiêu, Đợt 0–4). Các phần **Bảng công việc (M6, `board-core.ts`), Giao việc, danh sách Mẻ thử, thẻ Kết quả, Kiểm và duyệt chung, Mẫu lưu, Nhận cùng đợt, menu 7 mục / menu "2 · Thử nghiệm"** dưới đây đã bỏ; đường dẫn cũ tự chuyển hướng. Tiến độ mới xem Tài liệu 12 mục 7.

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
| Menu theo quy trình, chuông | `app/src/lib/menu.ts` (`buildMenu` – menu theo quyền; `stepTabs` – thẻ trong trang bước 2 và 4), `app/src/app/(app)/layout.tsx` (số việc cần làm ngay), `components/nav.tsx` (khối Quản lý thu gọn), `components/step-tabs.tsx`, trang Chờ trả `app/src/app/(app)/tra-ket-qua/page.tsx`; trang Kết quả `app/src/app/(app)/ket-qua/page.tsx` + `lib/results-core.ts`; chuông: `lib/notify-core.ts` (`noticeCounts` = một truy vấn đếm) + `lib/notify-cache.ts` (lưu đệm 30 giây) |
| Bảng công việc (M6) | lõi `app/src/lib/board-core.ts` (`loadBoard`, đếm 7 cột một truy vấn) + quy tắc kéo thả thuần `board-rules.ts` (`moveCheck`, dùng cả trình duyệt và máy chủ); trang `app/src/app/(app)/bang-cong-viec` (`board.tsx` kéo thả chuột/cảm ứng/bàn phím, `actions.ts` `moveCardAction`) |
| Kiểm và duyệt (M7), hộp thoại phát hành (M8), tự kiểm (M14) | trang `soat-xet` (khung `?mo=tu-kiem&mau=`), `duyet` (khung `?mo=phat-hanh&mau=`); `components/queue-ui.tsx` (`ReviewTabs`), `components/review-client.tsx` (ô tick + đồng hồ chờ, tự tải tiến độ PDF, lý do từng phần); xem trước PDF `api/xem-truoc/[id]` (`previewSnapshot`, `PARTIAL_REASONS` trong `report-core.ts`); `issueDialogAction` trong `ket-qua/workflow-actions.ts` |
| Đợt nhận (M11) | lõi `app/src/lib/intake-core.ts`; trang `tiep-nhan/dot/moi`, `tiep-nhan/dot/[id]` (+ `tem`, `tra`), actions `tiep-nhan/dot/actions.ts`; gói PDF `api/dot/[id]/goi` (`lib/zip.ts`); tem dùng chung `components/label-sheet.tsx` |
| Thiết bị báo hỏng / dùng lại (M13) | `reportEquipmentDown`, `equipmentBackInUse` trong `workflow-core.ts`; actions `danh-muc/actions.ts`; trang `danh-muc/thiet-bi/[id]` |
| Tìm nhanh, quét tem, xuất nhật ký | `quickJump` trong `lib/search-core.ts` (Ctrl+K → `/tra-cuu?q=…&nhay=1`); `components/qr-scan.tsx` (nút 📷); khung việc khi quét `mau/[id]/scan-drawer.tsx` (`?quet=1`); xuất nhật ký `api/xuat/nhat-ky` (`ENTITY_LABELS` trong `audit-labels.ts`) |
| Danh sách phiếu yêu cầu (M2) | `app/src/lib/request-list.ts` (lọc + phân trang máy chủ 50/trang) |
| Đo hiệu năng | `app/tests/perf/hieu-nang-24k.perf.ts`, chạy `npm run perf` (CSDL riêng `../.lims-perf`) |
| Hướng dẫn, nút “?”, bộ nghiệm thu | nội dung `app/src/lib/help.ts` (`HELP`, `helpSectionFor`), trang `huong-dan`, nút `components/help-button.tsx`; bộ nghiệm thu Tài liệu 11 + Excel (`npm run nghiem-thu:excel`) |
| Quyền | `app/src/lib/permissions.ts` (thêm quyền mới ở đây + vai trò mặc định) |
| Bảng dữ liệu | `app/src/db/schema/lab.ts`, `finance.ts`, `config.ts`, `rbac.ts`; migration trong `app/drizzle/` (mới nhất 0013 – đợt nhận) |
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

### Kết quả rà bảng đối chiếu mục 15 Tài liệu 09 (bước 3.7, 28/11/2026)
**15.1 – Màn hình:** 21/21 dòng đạt.
| Hiện nay | Nơi mới (đã kiểm) | Kết quả |
|---|---|---|
| Tổng quan | Chỉ số ở đầu Việc của tôi (Giám đốc/Trưởng phòng); trang Tổng quan + tiến độ xây dựng mở từ trang Hướng dẫn | Đạt |
| Hôm nay | `/viec` (Việc của tôi; `/hom-nay` chuyển hướng) | Đạt |
| Mẫu & giao việc | Bảng công việc (lọc, Giao cho trên thẻ chọn nhiều); danh sách cũ giữ ở Tra cứu › Danh sách việc (phân trang) | Đạt |
| Tiếp nhận (danh sách) | Phiếu yêu cầu: thanh tiến độ, lọc Đang làm/Chờ phát hành/Chờ trả/Còn nợ/Tạm dừng, phân trang | Đạt |
| Tiếp nhận › Tạo | Phiếu yêu cầu › Tạo phiếu (giữ lưới khai mẫu) + Nhận cùng đợt | Đạt |
| Tiếp nhận › chi tiết | Bàn làm việc của phiếu (Đợt 2) + nhãn đợt nhận | Đạt |
| Tiếp nhận › Tem | ⋯ › In tem; thêm In tem cả đợt; QR tem mở thẳng khung việc | Đạt |
| Phiên thử (danh sách) | Tra cứu › Mẻ thử | Đạt |
| Phiên thử › Mở | Bỏ – mẻ tự tạo (M5); trang chọn thiết bị chỉ khi không tự điền được | Đạt |
| Phiên thử › chi tiết | Nhập kết quả (M5) | Đạt |
| Phiên thử › Phiếu giấy | M5 / M4 / Việc của tôi › In phiếu ghi giấy | Đạt |
| Soát xét | Kiểm và duyệt › Kiểm (theo việc) | Đạt |
| Duyệt | Kiểm và duyệt › Duyệt phát hành (hộp thoại M8, từng phần, chạy nền có tiến độ tự cập nhật) | Đạt |
| Mẫu › chi tiết | Trang mẫu M12 (thanh nhiều đoạn, nhật ký) | Đạt |
| Mẫu lưu | Tra cứu › Mẫu lưu | Đạt |
| Thầu phụ | Bảng công việc › cột Thuê ngoài + menu Thuê ngoài; Danh mục › Thầu phụ | Đạt |
| Tra cứu | Tra cứu › Mẫu và phiếu kết quả (+ Ctrl+K nhảy thẳng) | Đạt |
| Công nợ | Tra cứu › Công nợ + thẻ Tiền trên phiếu + thu gộp theo đợt | Đạt |
| Hướng dẫn | Nút “?” trên thanh trên (mở đúng phần theo màn hình) + trang Hướng dẫn viết lại theo giao diện mới (Đợt 4, `lib/help.ts`) | Đạt |
| Danh mục, Cấu hình, Chất lượng, Quản trị, Bảo mật | Giữ nguyên, chỉ đổi vị trí menu; Bảo mật mở từ tên người dùng | Đạt |
| Xác thực QR công khai | Giữ + chuỗi phiếu liên quan (Đợt 1) | Đạt |

**15.2 – Thao tác (63):** 12/12 nhóm đạt – mọi Server Action cũ còn và có chỗ bấm: Tiếp nhận (10) ở bàn làm việc; sau tiếp nhận (4) ở ⋯ và khung việc; Thử (6) ở Việc của tôi/khung việc/mẻ thử (mở/kết thúc mẻ tự động); Giao việc ở bảng công việc (chọn nhiều) + khung việc; Kiểm/duyệt: `acceptReview` thay bằng kiểm theo việc (`checkAction`), trả lại, duyệt (hàng loạt + hộp thoại M8), mở lại bản thay thế ở trang mẫu; Trả/lưu ở M10, trả gộp theo đợt, Mẫu lưu, giao nhận ở trang mẫu; Thầu phụ ở trang Thuê ngoài; Tiền ở thẻ Tiền + thu gộp; Chất lượng giữ + lý do tạm dừng “Sự không phù hợp”; Cấu hình, Danh mục (+ Báo hỏng/Dùng lại thiết bị), Quản trị (+ cách kiểm A/B, Làm trọn quy trình) giữ. Cờ K01, K04–K13 hiện ở khung việc, mẻ thử và thẻ kiểm/duyệt. **Không còn dòng thiếu.**

### Kết quả đo hiệu năng (bước 3.6, 28/11/2026)
Dữ liệu giả lập một năm: 24.030 mẫu · 120.300 việc · 22.684 phiếu kết quả · 150.000 dòng nhật ký (PGlite trên máy phát triển; PostgreSQL thật trên VPS sẽ nhanh hơn). Chạy: `npm run perf` (tệp `tests/perf/hieu-nang-24k.perf.ts`). Mỗi màn hình đo 3 lần, lấy lần chậm nhất. **19/19 màn hình dưới 1 giây.**
| Màn hình | Trước (ms) | Sau (ms) |
|---|---:|---:|
| Việc của tôi – thử nghiệm viên | 663 | 433 |
| Việc của tôi – Giám đốc (Chờ tôi + chỉ số) | 54.232 | 828 |
| Chuông (một truy vấn đếm / đầy đủ) | 49 / 230 | 32 / 133 |
| Bảng công việc – cả phòng / lọc | 207 / 142 | 115 / 84 |
| Kiểm – hàng đợi | 1.504 | 152 |
| Duyệt phát hành – hàng đợi | 3.232 | 266 |
| Phiếu yêu cầu – trang 1 / trang 60 | 374 / 225 | 159 / 132 |
| Phiếu yêu cầu – lọc Còn nợ | 2.899 | 453 |
| Tra cứu – từ khóa / số điện thoại | 248 / 60 | 125 / 25 |
| Công nợ theo khách | 47.335 | 367 |
| Chỉ số tháng (Giám đốc) | 51.706 | 689 |
| Bàn làm việc phiếu 30 mẫu × 10 chỉ tiêu (S31) | – | 111 |

Đã sửa: tiền cả năm cộng trong CSDL một truy vấn (`moneyOfConfirmed`, bài đo tự so khớp với cách tính từng phiếu); lọc Còn nợ gom một lượt; hàng đợi Kiểm/Duyệt phân trang ở máy chủ 50 mẫu/trang (hạn sớm trước, thanh chuyển trang); `requestMoney` gom theo phiếu thay vì lọc lồng.

## ĐỢT 4 – Nghiệm thu và đưa vào dùng (≈ 1 ngày công + thời gian chạy song song)
- Chạy 41 kịch bản (Tài liệu 09 mục 17.1) cùng người thật của ASIA; sửa góp ý.
- Viết lại trang Hướng dẫn và nút "?"; Tài liệu 07 phần vận hành.
- Chạy song song 2 tuần; đối chiếu 5 phiếu mỗi ngày; đủ tiêu chí mục 17.3 thì chuyển hẳn.

### Kết quả Đợt 4 – phần làm được trước khi giao ASIA (28/11/2026)
| Việc | Kết quả |
|---|---|
| Trang Hướng dẫn + nút “?” | Viết lại 19 phần theo giao diện mới (Bắt đầu, Việc của tôi, Tạo phiếu và nhận mẫu, Bàn làm việc, Nhập kết quả, Bảng công việc, Kiểm, Duyệt, Làm trọn, Tạm dừng, Trả và thu tiền, Đợt nhận, Trang mẫu và quét tem, Tra cứu, Thuê ngoài, Thiết bị, Cấu hình và chất lượng, Quản trị, Sự cố); phần của vai trò người xem lên đầu; nút “?” mở đúng phần theo màn hình đang xem |
| Tài liệu 07 | Thêm mục 6c (giao diện mới cho người quản trị), sửa tên màn hình cũ, thêm việc chờ ASIA số 13 |
| Bộ nghiệm thu (Tài liệu 11 + Excel) | 41 kịch bản có người làm, bước bấm, kết quả mong đợi, ô Đạt/Không đạt, ô góp ý; phiếu đối chiếu 5 phiếu/ngày; kế hoạch song song 2 tuần; sổ lỗi; bảng 5 tiêu chí chuyển hẳn |
| Tự chạy thử trên trình duyệt | 12 kịch bản: S01, S03, S04, S10, S14, S21, S22, S25, S30 (768 px), S34, S35, S36 (đến tự kiểm → phát hành từng phần → trang Trả) + Ctrl+K mở thẳng mã mẫu. 27 kịch bản còn lại có kiểm thử tự động (S02, S20, S33 cần thêm dữ liệu thật); S16, S29 chỉ chạy được với người thật |
| Lỗi tìm thấy và đã sửa | (1) Mẻ thử: gõ ô cuối rồi bấm ngay “Xong tất cả” bỏ sót mẫu vừa gõ (lần lưu nháp khi rời ô chặn nút) – sửa ở `session-entry.tsx`, nút “Xong ✓” từng mẫu cũng không còn bị vô hiệu lúc lưu nháp; (2) khung Tự kiểm/Phát hành tràn ngang ở màn hình 1024 px – sửa CSS `.drawer-b`; (3) trang “chưa có quyền” và địa chỉ `/` còn dẫn về Tổng quan – đổi về Việc của tôi. Kiểm thử `tests/dot4-nghiem-thu.test.ts` |
| **Đang chờ ASIA** | Chạy 41 kịch bản với người thật và sửa góp ý; bấm giờ S29, S36; chạy song song 2 tuần (đối chiếu 5 phiếu/ngày); VPS/Docker + PostgreSQL thật (tiêu chí 4); QLKT xác minh V01–V23, Giám đốc quyết V19–V21 (tiêu chí 5) |

---

## Bảng tiến độ (cập nhật cuối mỗi đợt)
| Đợt | Trạng thái | Phiên | Mốc Git | Ghi chú |
|---|---|---|---|---|
| 1 | ✓ Xong 27/11/2026 | Phiên Đợt 1 | 8a9f276 → 011fffe | 230 kiểm thử đạt (184 cũ + 46 mới, tệp `tests/dot1-*.test.ts`); migration 0011; S10, S11, S36 chạy trên trình duyệt. Chưa làm (để Đợt 2–3 theo kế hoạch): màn hình M3/M5/M14 đầy đủ, khóa mềm khi nhập (E07), "Vẫn trả" trên màn hình M10 |
| 2 | ✓ Xong 28/11/2026 | Phiên Đợt 2 | aadafda → 1f0e444 | 250 kiểm thử đạt (+20 mới, tệp `tests/dot2-*.test.ts`); migration 0012 (nhật ký trao đổi, người nhận khi trả); S01, S04, S21, S29, S30 chạy trên trình duyệt (cả khổ máy tính bảng/điện thoại). Chưa làm (Đợt 3): kanban M6, M7/M8/M14 hoàn chỉnh, đợt nhận M11, menu 7 mục + đổi từ ngữ toàn bộ, Ctrl+K mở rộng (tem, đợt) |
| 3 | ✓ Xong 28/11/2026 | Phiên Đợt 3 | c98f745 → 1cfa9cd | 267 kiểm thử đạt + bài đo hiệu năng riêng (`npm run perf`, 19/19 màn hình < 1 giây với 24.000 mẫu); migration 0013 (đợt nhận); rà mục 15 Tài liệu 09: không thiếu màn hình/thao tác nào. Để Đợt 4: viết lại nội dung trang Hướng dẫn theo giao diện mới |
| 4 | ◐ Phần phần mềm xong 28/11/2026 – **chờ ASIA** | Phiên Đợt 4 | 5a7e408 → a1f33b3 → 7c90acb | 272 kiểm thử đạt (+5 mới, `tests/dot4-nghiem-thu.test.ts`); typecheck, lint, build sạch; Hướng dẫn + nút “?” viết mới; bộ nghiệm thu Tài liệu 11 + Excel; tự chạy 12 kịch bản trên trình duyệt, sửa 3 lỗi. `npm run perf` đạt 19/19 màn hình < 1 giây (đo lại 28/11 khi cắm sạc: chậm nhất Việc của tôi – GĐ 802 ms, Chỉ số tháng 700 ms; lần đo đầu khi máy chạy pin bị chậm 2–3 lần ở cả bản Đợt 3 lẫn Đợt 4 – lưu ý: đo hiệu năng phải cắm sạc). Chờ ASIA: 41 kịch bản với người thật, chạy song song 2 tuần, VPS/Docker, xác minh 🔴 |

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
| 28/11/2026 | Kéo thả bảng công việc tự viết bằng Pointer Events + bàn phím (không thêm thư viện); quy tắc kéo thả là hàm thuần dùng chung trình duyệt – máy chủ; "Tạm dừng" và "Có kết quả" khi thả mở hộp thoại tạm dừng / màn hình nhập | 11.6 |
| 28/11/2026 | Kiểm và duyệt giữ hai đường dẫn `/soat-xet`, `/duyet` nhưng chung một thanh thẻ "Kiểm · Duyệt phát hành"; M8, M14 là khung bên (`?mo=phat-hanh`, `?mo=tu-kiem`); "Gửi người khác kiểm" = để việc ở lại hàng đợi (cách A); xem trước PDF không đánh số, không lưu | 11.7, 11.8, 11.14 |
| 28/11/2026 | Lý do phát hành từng phần chọn sẵn: Khách yêu cầu · Chờ thầu phụ · Phép thử dài · Khác (bắt buộc ghi) + ghi thêm | 11.8 |
| 28/11/2026 | Đợt nhận: mỗi nhóm vật liệu một phiếu nháp, khai mẫu ở từng phiếu (dùng lại lưới), "Nhận mẫu tất cả" báo lỗi riêng từng phiếu; thu gộp chia vào phiếu nhận trước; "một gói PDF" = tệp ZIP giữ nguyên từng PDF gốc (mã băm, QR vẫn khớp) | 6.12, 11.11 |
| 28/11/2026 | Thiết bị thêm trạng thái "Hỏng" (bên cạnh Tạm ngừng); người dùng có quyền tạm dừng việc cũng báo hỏng được | 11.13 |
| 28/11/2026 | Menu 7 mục: "Kiểm và duyệt", "Thuê ngoài" nằm trong nhóm Bảng công việc; "Danh sách việc" (Mẫu & giao việc cũ) và "Mẻ thử" ở Tra cứu; Bảo mật mở từ tên người dùng; Hướng dẫn là nút "?" | 10.1 |
| 28/11/2026 | Ctrl+K: gõ đúng một mã (mẫu, tem, phiếu, phiếu KQ, đợt) thì mở thẳng; quét QR dùng BarcodeDetector của trình duyệt, tem in đường dẫn `/mau/…?quet=1` để app camera của máy cũng mở đúng khung việc | 10.2 |
| 28/11/2026 | Chuông: một truy vấn đếm + lưu đệm 30 giây theo người (số trên thanh trên có thể trễ tối đa 30 giây) | 16.3 |
| 28/11/2026 | Hàng đợi Kiểm và Duyệt phát hành phân trang ở máy chủ (50 mẫu/trang, hạn sớm trước); lọc theo mẫu (`?chi=`) / theo phiếu (`?phieu=`) làm ở máy chủ, không phân trang | 16.3 |
| 28/11/2026 | Nút “?” mở `/huong-dan#<phần>` theo đường dẫn đang xem (bản đồ trong `lib/help.ts`); địa chỉ gốc `/` và trang “chưa có quyền” về Việc của tôi | 10.1 |
| 28/11/2026 | Bộ nghiệm thu là Tài liệu 11 (nguồn) + bản Excel sinh tự động để in và điền | 17.1, 17.3, 19 |
| 28/11/2026 | **Menu theo quy trình thay menu 7 mục** (người dùng thấy menu cũ rối, không theo quy trình): Việc của tôi → 1 Nhận mẫu → 2 Thử nghiệm (thẻ Bảng công việc · Giao việc · Mẻ thử · Thuê ngoài) → 3 Kiểm và duyệt → 4 Trả kết quả và thu tiền (thẻ Chờ trả · Công nợ · Mẫu lưu; trang Chờ trả mới) → Tra cứu; cài đặt gom vào khối "Quản lý" thu gọn (Chất lượng · Kỹ thuật · Danh mục · Quản trị; Thiết bị chuyển sang Kỹ thuật). Tạo phiếu / Nhận cùng đợt chỉ còn là nút trong trang. Không đổi dữ liệu, đường dẫn giữ nguyên | 10.1 |
| 01/12/2026 | **Nhập và xem kết quả dễ tìm hơn** (người dùng thấy khó tìm chỗ nhập/xem kết quả): (1) Bảng công việc – bấm vào thẻ chỗ nào cũng mở khung việc (trước chỉ mã mẫu bấm được), thẻ ở cột Tới hạn thử có nút **Nhập kết quả ▶**; (2) thẻ mới **2 · Thử nghiệm › Kết quả**: mọi kết quả đã nhập ở một chỗ (giá trị, Đạt/Không đạt, cờ, người nhập, bước), tìm và lọc; (3) Việc của tôi khi không có việc của mình thì chỉ đường tới Bảng công việc và thẻ Kết quả. Không đổi dữ liệu | 10.1 |
| 02/12/2026 | **Tài liệu 12 – Đợt 4 Hoàn thiện**: menu Việc của tôi · 1 Nhận mẫu · 2 Chờ thử · 3 Chờ kiểm · 4 Chờ duyệt · 5 Trả và thu tiền · Tra cứu · ▸ Quản lý; Việc của tôi theo vai + 3 màu hạn; thanh phiếu 5 bước; `/hom-nay` chuyển hướng; Hướng dẫn và bộ nghiệm thu viết lại theo màn hình mới | Tài liệu 12 mục 4, 5 |
