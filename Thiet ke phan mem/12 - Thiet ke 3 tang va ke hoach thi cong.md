# Tài liệu 12 – Thiết kế lại theo 3 tầng (Phiếu · Mẫu · Chỉ tiêu) và kế hoạch thi công

Ngày: 01/12/2026 · Trạng thái: **đã thi công xong Đợt 0–4 (02/12/2026)** – chờ ASIA nghiệm thu với người thật · Thay cho: Tài liệu 09 mục 6 (luồng việc), mục 10.1 (menu); bổ sung Tài liệu 10.

## 1. Vì sao làm lại

Người dùng thấy menu và màn hình rối: cùng một việc làm được ở 4–5 chỗ (nhập kết quả: Việc của tôi, nút trên thẻ, kéo thẻ, khung việc, quét tem), không có "chỗ chính", không rõ đang đứng ở tầng nào.
Phân tích cùng người dùng (29/11–01/12/2026) chốt lại: dữ liệu đúng (Khách → Phiếu → Mẫu → Chỉ tiêu), **màn hình phải đi theo đúng 3 tầng đó**, học cách Odoo làm báo giá → đơn hàng → giao hàng → hóa đơn.

## 2. Quyết định đã chốt với người dùng

### 2.1 Tầng chỉ tiêu (một chỉ tiêu của một mẫu = một "việc")
| Quyết định | Nội dung |
|---|---|
| Trạng thái | **Chờ thử → Có kết quả → Đã kiểm → Đã phát hành** (bỏ Chờ chuẩn bị, Đang chuẩn bị) |
| Không bấm giờ | Phần mềm **không tính/đếm giờ**. Chuẩn bị (sấy, ngâm, dưỡng hộ) là **ô ghi chú trong màn hình nhập**: hiện yêu cầu theo tiêu chuẩn, người làm ghi thực tế; không bắt buộc (Cách 1) |
| Giao việc | **Bỏ** – ai rảnh thì làm; ai bấm Xong thì ghi là người làm |
| Nhập | Cho phép **1 mẫu** hoặc **nhiều mẫu cùng phép thử** một lượt (mẻ thử chạy ngầm) |
| Kiểm | **Từng chỉ tiêu ngay khi có kết quả**; người kiểm ≠ người nhập |
| Nhánh phụ giữ | Tạm dừng · Trả lại · Thử lại · Không thử được · Thuê ngoài · Hủy · Sửa số đã Xong (có lý do) |

### 2.2 Tầng mẫu
| Quyết định | Nội dung |
|---|---|
| Trạng thái (tự suy) | **Đang thử → Chờ duyệt → Đã phát hành** (+ Hủy có lý do) |
| Duyệt | Giám đốc duyệt **từng mẫu** hoặc **tick nhiều mẫu**; phát hành **đủ** hoặc **từng phần** (phần sau = phiếu bổ sung -B1); sửa sau phát hành = bản thay thế -R1 |
| Làm trọn | Giữ cho **1 trường hợp** một người làm trọn: tự kiểm có bảng tick + hậu kiểm |
| Mẫu lưu | **Bỏ** – ASIA ghi sổ ngoài |

### 2.3 Tầng phiếu yêu cầu
| Quyết định | Nội dung |
|---|---|
| Một phiếu = một nhóm vật liệu | Khách ghi một tờ nhiều nhóm → phần mềm **tự tách** nhiều phiếu (số riêng như hiện nay) + **mã lần nhận chung** in trên các phiếu (Cách 2). Bỏ màn hình "Nhận cùng đợt" riêng |
| Trạng thái | **Nháp (= báo giá) → Đang thử → Chờ trả → Đã trả → Hoàn tất (thu đủ)** |
| Báo giá | Có thể: phiếu Nháp in/gửi được thành **báo giá** |
| Ô nhập | Luôn hiện: khách, số phiếu giấy của khách, mẫu + chỉ tiêu, Gấp. Tự điền: người liên hệ, ngày nhận, hạn, người lấy mẫu. Theo hồ sơ khách: quy tắc đánh giá, in kết luận. Đóng sẵn "Thông tin in thêm": mục đích, hợp đồng, chứng nhận, biên bản giao mẫu, ghi chú in. Bỏ: kênh gửi, có lưu mẫu |
| Giá | Tiếp nhận tự sửa (ghi lý do); **vượt giới hạn → Giám đốc duyệt**. Chưa làm bảng giá theo khách |
| Thu tiền | **Theo từng phiếu** hoặc **gộp nhiều phiếu** (tự trừ phiếu nợ cũ trước) |
| Trả khi còn nợ | **Linh hoạt**: nhắc số nợ, không chặn, lý do không bắt buộc |

## 3. Bảy điều học từ Odoo (người dùng chọn cả 7)

| # | Điều học | Áp dụng ở ASIA |
|---|---|---|
| ① | Mọi tài liệu cùng một khuôn: thanh trạng thái · nút việc tiếp theo · **nút đếm tài liệu liên quan** · nhật ký bên phải | Trang Phiếu, trang Mẫu, trang Chỉ tiêu dùng chung khuôn; nút đếm đi lên/xuống tầng |
| ② | Mục menu = **danh sách có bộ lọc sẵn**, lưu được bộ lọc riêng | 3 danh sách (Phiếu · Mẫu · Chỉ tiêu); Chờ thử/kiểm/duyệt/trả, Còn nợ là bộ lọc; xem dạng bảng hoặc thẻ |
| ③ | Mỗi dòng đếm **đặt / đã giao / đã hóa đơn** | Dòng chỉ tiêu trên phiếu: đặt x mẫu · đã phát hành · đã thu |
| ④ | Giao thiếu → tự sinh **phần còn lại** (backorder) | Phát hành từng phần → tự ghi "còn x chỉ tiêu → phiếu bổ sung" |
| ⑤ | Tick nhiều hóa đơn → **Thanh toán** một khoản | Tick nhiều phiếu của một khách → **Thu** |
| ⑥ | **Mẫu báo giá / nhóm dòng dùng lại** (Odoo 20) | **Gói chỉ tiêu** theo vật liệu + tiêu chuẩn: chọn 1 gói thay vì tick từng chỉ tiêu |
| ⑦ | Hoạt động **màu theo hạn**: đỏ quá hạn · vàng hôm nay · xanh sắp tới | Việc của tôi và hạn chỉ tiêu dùng đúng 3 màu |

Không học: tách nhiều loại chứng từ (báo giá/đơn/giao/hóa đơn/thanh toán); hóa đơn VAT để phần mềm kế toán. Phần thử nghiệm (số đo gốc → máy tính → so mức) là thế mạnh riêng, giữ nguyên.

## 4. Màn hình và menu sau khi làm lại

```
Việc của tôi            (việc theo vai, màu theo hạn; hậu kiểm nằm ở đây)
1 · Nhận mẫu            → danh sách Phiếu (bộ lọc Nháp/Báo giá, Đang thử) · nút + Phiếu mới
2 · Chờ thử             → danh sách Chỉ tiêu, lọc Chờ thử, theo phép thử · tick 1 hoặc nhiều → Nhập kết quả
3 · Chờ kiểm            → danh sách Chỉ tiêu, lọc Có kết quả · Kiểm / Trả lại / Thử lại
4 · Chờ duyệt           → danh sách Mẫu, lọc Chờ duyệt (kèm "x/y chỉ tiêu đã kiểm") · Duyệt đủ / từng phần
5 · Trả và thu tiền     → danh sách Phiếu, lọc Chờ trả · Còn nợ · tick nhiều → Trả / Thu
Tra cứu                 → 3 danh sách không lọc sẵn + tìm
▸ Quản lý               (Chất lượng · Kỹ thuật · Danh mục (+ Gói chỉ tiêu) · Quản trị)
```

Bỏ: Bảng công việc kéo thả, Giao việc, Mẻ thử (danh sách), Kết quả (thẻ), Kiểm/Duyệt kiểu cũ, Mẫu lưu, Nhận cùng đợt, nút Bắt đầu/Kết thúc chuẩn bị. Đường dẫn cũ chuyển hướng sang chỗ mới (link cũ không hỏng).

## 5. Kế hoạch thi công – 5 đợt

Mỗi đợt: kiểm thử tự động 100 % · typecheck · lint · build · chạy thử trên trình duyệt theo vai · lưu mốc Git riêng (quay lại được bằng `git revert`).

| Đợt | Nội dung | Điều Odoo | Kết quả nhìn thấy |
|---|---|---|---|
| **0 – Nền** | Khuôn tài liệu chung (thanh trạng thái, nút việc, nút đếm, nhật ký); khung danh sách dùng chung (bộ lọc sẵn, lưu bộ lọc, bảng/thẻ, tick nhiều → thao tác); quy ước 3 màu hạn | ① ② ⑦ | Chưa đổi luồng; trang Phiếu/Mẫu bắt đầu có nút đếm |
| **1 – Chỉ tiêu** | Gộp trạng thái về 4 bước (chuyển dữ liệu cũ: chờ/đang chuẩn bị/tới hạn → Chờ thử); ô ghi chú chuẩn bị trong màn nhập; bỏ giao việc và bấm giờ; danh sách Chỉ tiêu + bộ lọc Chờ thử/Chờ kiểm; trang Chỉ tiêu theo khuôn; nhập 1 hoặc nhiều mẫu; kiểm từng chỉ tiêu | ① ② | Mục 2 · Chờ thử và 3 · Chờ kiểm mới; bỏ Bảng công việc, Giao việc, Mẻ thử, Kết quả |
| **2 – Mẫu** | Trạng thái mẫu 3 bước; danh sách Mẫu + Chờ duyệt; duyệt từng/nhiều, đủ/từng phần; tự ghi phần còn lại; hậu kiểm vào Việc của tôi; bỏ Mẫu lưu | ① ② ④ | Mục 4 · Chờ duyệt mới |
| **3 – Phiếu** | Một màn hình nhận (tự tách theo nhóm + mã lần nhận chung); ô nhập gọn; **gói chỉ tiêu**; giá vượt giới hạn chờ duyệt; in báo giá từ Nháp; đếm đặt/phát hành/thu trên dòng; Trả và Thu gộp nhiều phiếu | ③ ⑤ ⑥ | Mục 1 · Nhận mẫu và 5 · Trả và thu tiền mới; bỏ Nhận cùng đợt |
| **4 – Hoàn thiện** | Menu mới, Việc của tôi theo vai, chuyển hướng đường dẫn cũ; Hướng dẫn và nút "?"; Tài liệu 07/09/10; **viết lại bộ nghiệm thu Tài liệu 11**; đo hiệu năng | ⑦ | Bản sẵn sàng giao ASIA chạy thử |

## 6. Rủi ro và cách giữ an toàn
- **Dữ liệu đang có**: chỉ đổi cách hiển thị và gộp trạng thái; không xóa số đo, kết quả, phiếu kết quả, nhật ký. Mỗi lần chuyển dữ liệu có kiểm thử trước/sau và sao lưu (`npm run backup`) trước khi chạy.
- **Quy tắc không đổi**: quyền kiểm ở máy chủ · bốn mắt (nhập ≠ kiểm ≠ duyệt) · số đo gốc bắt buộc, máy tự tính · nhật ký mọi thay đổi · không xóa cứng · phiếu phát hành có ảnh chụp số liệu + mã băm.
- **Nghiệm thu với ASIA**: bộ nghiệm thu hiện tại (Tài liệu 11) viết theo màn hình cũ → nên **hoãn buổi chạy thử với nhân viên ASIA tới hết Đợt 4**.
- Phần **tiền** (thu gộp, công nợ) và **duyệt giá** đụng tới tài chính: nên nhờ kế toán ASIA xem lại trước khi dùng thật.

## 7. Tiến độ

### Đợt 0 – Nền (xong 01/12/2026)
| Phần | Ở đâu trong code | Đã áp vào |
|---|---|---|
| Quy ước 3 màu hạn (đỏ quá hạn · vàng hôm nay · xanh còn hạn) | `app/src/lib/due.ts`, `DueTag` trong `app/src/components/record.tsx` | Đầu trang phiếu, đầu trang mẫu, hạn từng chỉ tiêu trên trang mẫu, danh sách phiếu |
| Khuôn tài liệu chung: tiêu đề + nhãn · nút việc · thanh trạng thái · nút đếm (↑ tầng cha, số tài liệu con) | `RecordHead`, `SmartBar` trong `app/src/components/record.tsx` | Trang phiếu (3 mẫu · 12 chỉ tiêu · phiếu KQ · còn nợ · tệp · nhật ký); trang mẫu (↑ Phiếu · chỉ tiêu · phiếu KQ · nhật ký + thanh Đang thử → Chờ duyệt → Đã phát hành, suy từ trạng thái hiện có, chưa đổi dữ liệu) |
| Khung danh sách: bộ lọc sẵn · ★ bộ lọc đã lưu của từng người · ☆ Lưu bộ lọc này · Bảng/Thẻ · phân trang | `app/src/components/data-list.tsx`, `app/src/lib/list-core.ts`, bảng `saved_filter` (`drizzle/0014_bo_loc_da_luu.sql`), action `app/src/app/(app)/bo-loc/actions.ts` | Danh sách phiếu `/tiep-nhan` |
| Tick nhiều → thanh thao tác | `app/src/components/bulk.tsx` | Danh sách phiếu: ❗ Gắn Gấp / Bỏ Gấp nhiều phiếu (có nhật ký từng phiếu) |
| Kiểm thử | `app/tests/dot0-nen.test.ts` | 281/281 đạt; typecheck, lint, build sạch |

Luồng công việc chưa đổi. Các đợt sau dùng lại các phần này cho danh sách Mẫu, Chỉ tiêu và trang Chỉ tiêu.

### Đợt 1 – Tầng chỉ tiêu (xong 01/12/2026)
| Thay đổi | Ở đâu trong code |
|---|---|
| 4 bước Chờ thử → Có kết quả → Đã kiểm → Đã phát hành; việc mới vào thẳng Chờ thử | `lab-core.ts` (`createAssignment`, `ASG_STATUS`), `workbench-core.ts` (`TASK_STEPS`, `taskView`, chú giải) |
| Chuyển dữ liệu một lần: chờ/đang chuẩn bị → Chờ thử, kiểm đếm trước/sau, lệch thì hoàn tác (đã sao lưu trước khi chạy) | `migrate-tasks.ts` (`convertPrepToWaiting`), gọi trong `bootstrap.ts` khi `npm run db:migrate` |
| Không bấm giờ: bỏ Bắt đầu/Kết thúc chuẩn bị, "đủ giờ", "Đang chạy"; chuẩn bị = ghi chú trong màn hình nhập (tự lưu, có nhật ký); "Thử từ" = ngày nhận + số ngày chuẩn bị (chỉ để xếp, không chặn) | `lab-core.ts` (`prepStages`, `stageRequirement`, `readyOn`, `savePrepNotes`), `phien-thu/actions.ts` (`prepNoteAction`), `phien-thu/[id]/session-entry.tsx` (`PrepNotes`) |
| Không giao việc: bỏ Giao cho…, Giao việc, Của tôi/Cả phòng, người vắng; ai bấm Xong được ghi là người làm | `lab-core.ts` (`saveAssignmentData` ghi `technicianId`), `mywork-core.ts`, `viec/page.tsx` |
| Danh sách chỉ tiêu dùng chung khung Đợt 0: 2 · Chờ thử (tick cùng phép thử → Nhập kết quả), 3 · Chờ kiểm (tick → Kiểm, kết quả cạnh mức yêu cầu), Tra cứu chỉ tiêu (mọi bước) | `lib/task-list.ts`, `components/task-list-view.tsx`, trang `cho-thu`, `cho-kiem`, `chi-tieu` |
| Trang Chỉ tiêu theo khuôn chung (↑ Phiếu, ↑ Mẫu, mẻ thử, lần thử khác); khung việc trên phiếu dùng chung nội dung | `chi-tieu/[id]/page.tsx`, `tiep-nhan/[id]/task-drawer.tsx` (`TaskBody`) |
| Menu: 1 Nhận mẫu · 2 Chờ thử · 3 Chờ kiểm · 4 Chờ duyệt · 5 Trả kết quả và thu tiền · Tra cứu | `lib/menu.ts` |
| Bỏ Bảng công việc kéo thả, Giao việc, danh sách Mẻ thử, thẻ Kết quả; đường dẫn cũ chuyển hướng | `next.config.ts`; `/soat-xet` chỉ còn cho Tự kiểm và phát hành |
| Hướng dẫn và nút "?" viết lại; kiểm thử mới `tests/t12-dot1-chi-tieu.test.ts`, sửa kiểm thử cũ theo cách làm mới | 281/281 đạt; typecheck, lint, build sạch |

Còn ghi nhận (chưa sửa, có từ trước): trang chọn thiết bị cho mẻ thử (`/phien-thu/moi`) xóa trắng các ô đã điền sau khi báo lỗi.

### Đợt 2 – Tầng mẫu (xong 01/12/2026)
| Thay đổi | Ở đâu trong code |
|---|---|
| Mẫu 3 bước hiển thị: Đang thử → Chờ duyệt → Đã phát hành (giá trị trạng thái trong dữ liệu giữ nguyên, chỉ đổi chữ); phát hành một phần = vẫn Đang thử cho phần còn lại | `lab-core.ts` (`SAMPLE_STATUS`), `workbench-core.ts` (`sampleStep`) |
| 4 · Chờ duyệt: giữ phần lõi đã có (duyệt nhiều mẫu một lần, mở từng mẫu xem trước PDF, phát hành từng phần có lý do); đổi tên, bỏ thẻ Kiểm (đã là mục 3 riêng), mỗi mẫu ghi “x/y chỉ tiêu đã kiểm” | `duyet/page.tsx`, `components/queue-ui.tsx` |
| Tự ghi phần còn lại sau phát hành từng phần (trang mẫu + dòng tóm tắt trang phiếu) | `mau/[id]/page.tsx`, `workbench-core.ts` (`progressSummary`) |
| Hậu kiểm vào Chờ tôi của Việc của tôi (đếm cả quá hạn) | `mywork-core.ts` (`postReview`), `viec/page.tsx` |
| Bỏ Mẫu lưu (ASIA ghi sổ ngoài): trang, thẻ, chuông, action; `/mau-luu` chuyển về Chờ trả | `next.config.ts`, `menu.ts`, `notify-core.ts` |
| Tra cứu có 2 thẻ Mẫu · Chỉ tiêu; lọc trạng thái theo 3 bước của mẫu | `components/step-tabs.tsx` (`LookupTabs`), `search-core.ts` (`SAMPLE_STEP_FILTER`) |
| Kiểm thử `tests/t12-dot2-mau.test.ts` | |

Không làm danh sách Mẫu riêng: Tra cứu › Mẫu đã là danh sách mẫu (có xuất Excel) – tránh hai chỗ làm cùng một việc.

### Đợt 3 – Tầng phiếu (xong 01/12/2026)
| Thay đổi | Ở đâu trong code |
|---|---|
| Một màn hình nhận mẫu: khách · số phiếu giấy của khách · tick các nhóm vật liệu · Gấp; một nhóm → phiếu lẻ, nhiều nhóm → tự tách mỗi nhóm một phiếu (số riêng), chung mã lần nhận DN… và số phiếu giấy của khách. Bỏ nút/trang Nhận cùng đợt (`/tiep-nhan/dot/moi` chuyển hướng) | `intake-core.ts` (`createIntake`), `tiep-nhan/moi/page.tsx`, `tiep-nhan/actions.ts` |
| Ô nhập gọn: bỏ Kênh nhận, Có lưu mẫu; mục đích, hợp đồng, chứng nhận, biên bản giao mẫu, người lấy mẫu, ghi chú in gom vào “Thông tin in thêm” (đóng sẵn) | `tiep-nhan/[id]/tabs.tsx` |
| Gói chỉ tiêu: danh mục Quản lý › Danh mục › Gói chỉ tiêu; trên phiếu nháp bấm 📦 gói → thêm chỉ tiêu còn thiếu, giá theo danh mục | bảng `test_package`, `lib/package-core.ts`, `danh-muc/goi-chi-tieu/page.tsx`, `applyPackageAction` |
| Giá lệch quá giới hạn: Tiếp nhận vẫn lưu, dòng hiện ⏳ chờ Giám đốc duyệt; Nhận mẫu bị chặn tới khi Giám đốc bấm Duyệt giá (có chuông, có nhật ký) | cột `request_line.price_pending/price_approved_by`, `savePriceAction`, `approvePriceAction`, `confirmRequest` |
| Báo giá in từ phiếu nháp (In / lưu PDF) | `tiep-nhan/[id]/bao-gia/page.tsx` |
| Dòng chỉ tiêu trên phiếu đã nhận: cột “Đặt / đã phát hành” | `LinesTab` |
| Trả gộp: 5 · Chờ trả tick nhiều phiếu → cách trả, người nhận → Trả; có cột còn nợ | `sendManyAction`, `tra-ket-qua/page.tsx` |
| Còn nợ vẫn trả (linh hoạt): nhắc số nợ, lý do không bắt buộc, nhật ký ghi “Trả khi còn nợ” | `report-core.ts` (`markReportsSent`) |
| Thu gộp: Công nợ › khách › tick phiếu → tổng số tiền → Thu gộp; chia vào phiếu nợ cũ nhất trước, không thu quá số nợ | `money-core.ts` (`customerPayment`), `cong-no/actions.ts`, `cong-no/page.tsx` |
| Kiểm thử `tests/t12-dot3-phieu.test.ts`; sửa 2 kiểm thử cũ theo quy tắc trả khi còn nợ mới | 291/291 đạt; typecheck, lint, build sạch |

⚠ Phần tiền (thu gộp, công nợ, duyệt giá) nên nhờ kế toán ASIA xem lại trước khi dùng thật.

### Đợt 4 – Hoàn thiện (xong 02/12/2026)
| Thay đổi | Ở đâu trong code / tài liệu |
|---|---|
| Menu đúng sơ đồ mục 4: Việc của tôi · 1 Nhận mẫu · 2 Chờ thử · 3 Chờ kiểm · 4 Chờ duyệt · 5 Trả và thu tiền · Tra cứu · ▸ Quản lý | `lib/menu.ts`; bộ lọc phiếu đổi tên “Đang thử”, “Nháp / báo giá”, thêm “Giá chờ duyệt” (`lib/request-list.ts`) |
| Việc của tôi theo vai: Làm ngay / Sắp tới chỉ cho người thử và Trưởng phòng; Chờ tôi thêm phiếu nháp/báo giá, mẫu quá hạn trả, phiếu KQ chờ trả, giá chờ duyệt, khách còn nợ; tô 3 màu hạn (đỏ · vàng · xanh) cho nhóm việc, từng việc, việc chờ kiểm, tự kiểm, tạm dừng; hậu kiểm giữ ở Chờ tôi | `lib/mywork-core.ts` (`desk`, `dueCount`, `testerView`), `viec/page.tsx` |
| Thanh phiếu 5 bước đúng mục 2.3: Nháp / báo giá → Đang thử → Chờ trả → Đã trả → Hoàn tất (thay 6 bước cũ); cột Trạng thái của danh sách phiếu theo 5 bước | `workbench-core.ts` (`REQUEST_STEPS`, `requestStep`), `request-list.ts`, `tiep-nhan/page.tsx` |
| Đường dẫn cũ: thêm `/hom-nay` → Việc của tôi (bỏ trang chuyển hướng cũ); kiểm thử quét toàn bộ mã nguồn (> 150 đường dẫn) – không còn link chết, mọi trang đã bỏ đều chuyển hướng tới trang có thật; không còn màn hình mồ côi (Tổng quan mở từ Hướng dẫn, cập nhật tiến độ) | `next.config.ts`, `tests/t12-dot4-hoan-thien.test.ts` |
| Chữ “đợt nhận” → “lần nhận” (đúng mục 2.3); dòng điều hướng màn hình nhập / phiếu ghi giấy về “2 · Chờ thử” | `tiep-nhan/dot/*`, `phien-thu/moi`, `phien-thu/giay` |
| Hướng dẫn và nút “?”: bảng luồng 3 tầng đầu trang, trạng thái 3 tầng, Việc của tôi theo vai, 3 màu hạn, tên mục mới | `lib/help.ts` (`HELP_FLOW`), `huong-dan/page.tsx` |
| Tài liệu 07, 09, 10 cập nhật (ghi chú đầu tài liệu chỉ rõ phần đã thay bởi Tài liệu 12; menu 10.1, bảng đối chiếu 15.1; mục 6c, việc chờ ASIA) | `Thiet ke phan mem/07`, `09`, `10` |
| Bộ nghiệm thu viết lại: 49 kịch bản NT01–NT49 theo màn hình mới (người làm, các bước bấm, kết quả mong đợi, ô Đạt/Không đạt, ô góp ý), có phần tiền NT26–NT33 (trả khi còn nợ, thu gộp, thu sai bị chặn, duyệt giá); thêm tiêu chí 6 “Kế toán xem lại phần tiền” | `11 - Bo nghiem thu va chay song song.md` → `npm run nghiem-thu:excel` |
| **Lỗi tìm thấy khi chạy thử trên trình duyệt và đã sửa** (kèm kiểm thử): (1) Thu gộp: bỏ tick hết phiếu rồi bấm Thu gộp thì tiền bị chia vào **mọi** phiếu nợ của khách → nay bắt buộc tick ít nhất một phiếu; (2) Trả gộp: phiếu đã thu đủ cũng bị ghi nhật ký “Trả khi còn nợ” → nay ghi theo từng phiếu; (3) Tiếp nhận thấy khối Làm ngay (việc thử nghiệm) và nhắc ghi nhiệt độ; (4) Giám đốc bấm “giá chờ duyệt” ra mọi phiếu nháp → bộ lọc Giá chờ duyệt; (5) danh sách phiếu ghi “Đã tiếp nhận” kiểu cũ | `money-core.ts`, `report-core.ts` (`markReportsSent`), `mywork-core.ts`, `request-list.ts`; kiểm thử `t12-dot3-phieu`, `dot2-tra-ket-qua`, `dot2-viec-cua-toi`, `dot2-ban-lam-viec` |
| Đã bấm thử trên trình duyệt (dữ liệu máy thử): menu theo vai (toàn quyền, tiếp nhận); Việc của tôi; 7 đường dẫn cũ; nhận phiếu 00006.26 bằng gói chỉ tiêu; sửa giá lệch 33 % → chặn Nhận mẫu → Giám đốc Duyệt giá → Nhận mẫu; Chờ thử tick → Nhập kết quả; Thu gộp 8.000.000 đ chia 7.650.000 · 300.000 · 50.000 (phiếu bỏ tick không bị trừ), thu quá số nợ bị chặn; trả gộp 2 phiếu khi còn nợ; nhật ký | |
| Kiểm thử | 299/299 đạt (thêm `tests/t12-dot4-hoan-thien.test.ts`); typecheck, lint, build sạch |
| Hiệu năng `npm run perf` | ⚠ **Chưa đạt trên máy đo 02/12 – máy chạy pin (75 %, không cắm sạc) + 17 tiến trình Claude chạy song song.** Mọi màn hình chậm đều ~7 lần so với lần đo 28/11, kể cả màn hình Đợt 4 không đụng tới (Công nợ 367 → 2.224 ms, Duyệt phát hành 266 → 1.855 ms, Bàn làm việc 111 → 699 ms); màn hình có sửa chậm cùng tỷ lệ (Phiếu yêu cầu trang 1 159 → 1.158 ms sau khi tối ưu cột trạng thái chỉ tính tiền cho phiếu đã phát hành hết; Việc của tôi – TNV 433 → 3.710 ms). **Cần đo lại khi cắm sạc, tắt bớt phiên Claude** (`npm run perf`, yêu cầu dưới 1 giây). Kết quả chi tiết: `perf-run.log` |

**Đang chờ ASIA** (phần mềm không tự làm được):
1. Chạy bộ nghiệm thu 49 kịch bản với người thật (Tiếp nhận, Thử nghiệm viên, Trưởng phòng, Giám đốc, **Kế toán**), bấm giờ NT36, NT46; rồi chạy song song 2 tuần (Tài liệu 11 mục 4).
2. **Kế toán ASIA xem lại phần tiền**: thu gộp (chia phiếu nợ cũ trước), trả khi còn nợ (không chặn), duyệt giá lệch quá giới hạn (mặc định 20 %).
3. QLKT đối chiếu căn cứ V01–V23 (mục 🔴 chưa phát hành được phiếu); Giám đốc quyết V19–V21.
4. Logo, thông tin công ty in phiếu, mẫu phiếu/báo giá thật để so bố cục; giá 21 chỉ tiêu bổ sung.
5. VPS + Docker + PostgreSQL thật, sao lưu ngoài (chưa có → tiêu chí 4 chưa đạt).
6. Báo cáo năm gửi Sở Xây dựng **hạn 15/12/2026**: phần mềm đã xuất được (Quản lý › Chất lượng › Báo cáo năm); cần mẫu báo cáo của Sở (nếu có) và chứng chỉ thử nghiệm viên.

Còn ghi nhận (chưa sửa, có từ trước): trang chọn thiết bị cho mẻ thử (`/phien-thu/moi`) xóa trắng các ô đã điền sau khi báo lỗi.
