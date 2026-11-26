# PHẦN MỀM QUẢN LÝ PHÒNG THÍ NGHIỆM – CÔNG TY ASIA
## Tài liệu 02: Phương án thiết kế tổng thể (sau khi tra quy định & công nghệ mới nhất)

*Ngày lập: 26/11/2026 · Ngày tra cứu nguồn: 26/11/2026 · Trạng thái: chờ duyệt, chưa code*

---

## 0. Thông tin ASIA đã xác nhận

| Câu hỏi | Trả lời |
|---|---|
| Số người dùng | ~20 người. **Vai trò cấu hình động** (phần mềm tự định nghĩa sẵn, quản trị viên sửa được) |
| Khối lượng | 1.000–2.000 mẫu / phiếu kết quả mỗi tháng (~24.000/năm) |
| Nhóm vật liệu | 7 nhóm hiện tại, sẽ mở rộng liên tục |
| Mẫu phiếu kết quả | Giữ theo mẫu hiện tại |
| Chữ ký số | Có – làm ở giai đoạn sau |
| Kênh nhận yêu cầu | Email (chính), có thể gửi qua phần mềm; nhân viên tự đi lấy mẫu; gửi qua Grab/chuyển phát |
| Báo giá, hợp đồng, công nợ | Đang dùng Excel → đưa vào phần mềm |
| Thiết bị | Dùng online, máy tính + điện thoại |
| Máy chủ | VPS |
| Dữ liệu cũ | Không chuyển |
| Cách làm | Tự xây bằng Claude Code |

---

## 1. Quy định hiện hành – các thay đổi ẢNH HƯỞNG TRỰC TIẾP đến thiết kế

### 1.1. ⚠️ Mã LAS-XD đã bị bãi bỏ – chuyển sang "tự công bố năng lực"
Nguồn: Văn bản hợp nhất **54/VBHN-BXD (26/06/2026)** hợp nhất NĐ 62/2016 + NĐ 35/2023 + **NĐ 14/2026/NĐ-CP (hiệu lực 15/01/2026)**.

- **Điều 8 (chuyển tiếp):** Giấy chứng nhận đủ điều kiện hoạt động thí nghiệm chuyên ngành xây dựng (mã LAS-XD) **hết hiệu lực sau 90 ngày** kể từ 15/01/2026 (tức khoảng giữa tháng 4/2026).
- **Điều 5c:** Tổ chức thí nghiệm **tự công bố công khai** năng lực trên **website của mình** và gửi Sở Xây dựng nơi đặt trụ sở / trạm hiện trường. Nội dung: thông tin tổ chức + **danh mục chỉ tiêu thí nghiệm, tiêu chuẩn tương ứng, máy móc thiết bị, thí nghiệm viên** cho từng chỉ tiêu. Phải **công bố lại khi có thay đổi**.
- **Điều 5:** Điều kiện là đáp ứng **TCVN ISO/IEC 17025:2017** và yêu cầu riêng của các chỉ tiêu tự công bố; người quản lý trực tiếp có bằng đại học phù hợp; thí nghiệm viên có chứng chỉ phù hợp từng lĩnh vực.
- **Điều 8a khoản 4:** Phải **thử nghiệm thành thạo / so sánh liên phòng**; **báo cáo hoạt động định kỳ về Sở Xây dựng trước 15/12 hằng năm**; chịu trách nhiệm trước pháp luật về độ chính xác của thông tin công bố.

➡️ **Hệ quả cho phần mềm (đây là điểm ăn tiền):**
1. Phần mềm quản lý sẵn **danh mục chỉ tiêu – tiêu chuẩn – thiết bị – thí nghiệm viên** → **tự sinh trang "Công bố năng lực"** cho website ASIA và bản gửi Sở XD; khi có thay đổi (thêm chỉ tiêu, thay máy, nghỉ việc) phần mềm **nhắc công bố lại**.
2. **Tự lập báo cáo hoạt động năm** (gửi Sở XD trước 15/12) từ dữ liệu có sẵn.
3. Quản lý **thử nghiệm thành thạo / liên phòng**.
4. Phiếu kết quả mẫu hiện tại nếu còn in "LAS-XD xxx" thì **cần cập nhật** – đề nghị ASIA kiểm tra.

### 1.2. Quy chuẩn sản phẩm VLXD
- **QCVN 16:2023/BXD** vẫn là căn cứ, đã sửa bởi **Thông tư 41/2026/TT-BXD (hiệu lực 01/07/2026)**; có **VBHN 138/2026/VBHN-TT-BXD**. Bộ XD đang soạn thông tư mới thay thế TT 04/2023 (chưa xác nhận đã ban hành).
- File gạch của ASIA đang ghi "QCVN16:2023/BXD" – đúng, nhưng **mức yêu cầu phải là dữ liệu cấu hình có phiên bản**, để khi quy chuẩn đổi thì chỉ cập nhật bảng, không sửa phần mềm, và phiếu cũ vẫn giữ mức yêu cầu tại thời điểm thử.

### 1.3. Chữ ký số (giai đoạn sau)
- **Luật Giao dịch điện tử 2023** (sửa đổi bởi Luật 60/2024, 116/2025, 148/2025) + **NĐ 23/2025/NĐ-CP** (hiệu lực 10/04/2025) công nhận **ký số từ xa (remote signing)** – ký trên điện thoại, không cần USB token.
- Nhà cung cấp có API: **VNPT SmartCA** (có tài liệu tích hợp cho doanh nghiệp), **Viettel MySign** (cần liên hệ lấy API). → Thiết kế sẵn "điểm cắm" ký số; chọn nhà cung cấp khi tới giai đoạn đó.

### 1.4. Hóa đơn điện tử (phần công nợ)
- **NĐ 254/2026/NĐ-CP** (hiệu lực 01/07/2026) **thay NĐ 123/2020 và NĐ 70/2025**. Phần mềm **không tự phát hành hóa đơn**, mà kết nối API với nhà cung cấp HĐĐT ASIA đang dùng (MISA, Viettel, VNPT…).

### 1.5. Bảo vệ dữ liệu cá nhân
- **Luật BVDLCN 91/2025/QH15** (hiệu lực 01/01/2026) + **NĐ 356/2025/NĐ-CP** + **NĐ 330/2026/NĐ-CP** (xử phạt, hiệu lực 19/08/2026).
- Dữ liệu cá nhân trong hệ thống ít (tên, SĐT, email nhân viên và người liên hệ của khách), nhưng vẫn cần: chính sách bảo vệ dữ liệu, phân quyền, nhật ký truy cập.
- ⚠️ **Gửi dữ liệu sang AI ở nước ngoài (Claude API) có thể bị xem là chuyển dữ liệu ra nước ngoài.** Thiết kế: **chỉ gửi dữ liệu kỹ thuật** (tên mẫu, số đo, nội dung phiếu yêu cầu), **lọc bỏ thông tin cá nhân** trước khi gửi. VPS nên đặt **tại Việt Nam**.
- 👉 **Khuyến nghị nhờ luật sư/chuyên gia BVDLCN rà soát trước khi chạy thật.**

---

## 2. Công nghệ mới nhất (tra ngày 26/11/2026)

| Thành phần | Lựa chọn | Lý do |
|---|---|---|
| Ngôn ngữ | **TypeScript** cho cả giao diện lẫn máy chủ | Một ngôn ngữ duy nhất, Claude Code làm tốt nhất, dễ bàn giao |
| Khung web | **Next.js 16.x** (bản ổn định mới nhất, đã có bản vá bảo mật 03/11/2026) | Một dự án gồm cả giao diện + máy chủ; chạy tốt trên VPS |
| Cơ sở dữ liệu | **PostgreSQL 19** (phát hành chính thức 19/11/2026) | Mạnh, miễn phí, lưu được cả dữ liệu dạng linh hoạt (JSON) cho "mẫu biểu phép thử" |
| Triển khai | **Docker Compose trên VPS** (tùy chọn Coolify làm bảng điều khiển) | Đơn giản, 1 VPS ~20 người dùng là thừa sức; sao lưu tự động |
| AI | **Claude API** – mặc định **Claude Opus 5.5** ($4/$20 mỗi triệu token); việc khối lượng lớn, đơn giản có thể dùng **Claude Haiku 5.5** ($0,10/$0,50) – *ASIA quyết* | Đọc PDF/ảnh trực tiếp; **structured outputs** (trả kết quả đúng khuôn dữ liệu); **prompt caching** & **batch** (giảm 50%) để tiết kiệm |
| Xuất phiếu | Mẫu HTML → PDF bằng trình duyệt chạy ngầm | Giữ đúng bố cục phiếu hiện tại, dễ chỉnh |
| Kết nối AI bên ngoài | **MCP server** của chính phần mềm | Nhân viên/giám đốc hỏi Claude bằng lời: "tháng này GreenCert gửi bao nhiêu mẫu, mẫu nào trễ hạn?" |

> Phiên bản cụ thể của từng thư viện sẽ **kiểm lại một lần nữa ngay khi bắt đầu code** và ghi vào hồ sơ dự án.

---

## 3. Cách làm thông minh nhất – 6 ý tưởng chủ đạo

### ① Phép thử là CẤU HÌNH, và **AI chuyển Excel thành cấu hình**
Mỗi chỉ tiêu được mô tả bằng một "mẫu biểu": ô nhập, công thức, mức yêu cầu (có phiên bản theo quy chuẩn), đơn vị, tiêu chuẩn, đơn giá, thời gian, thiết bị dùng.
**Điểm mới:** thay vì lập trình viên ngồi chép công thức, **Claude đọc file Excel hiện có của ASIA và soạn sẵn mẫu biểu**; kỹ thuật viên ASIA chỉ kiểm tra và bấm duyệt. → Mở rộng nhóm vật liệu mới trong vài giờ thay vì vài tuần.

### ② "Kiểm tra trùng khớp" với Excel cũ (an toàn tuyệt đối về công thức)
Dùng chính số liệu trong 7 file Excel làm **bộ đề kiểm tra tự động**: phần mềm tính phải ra **đúng kết quả như Excel** (nén dập 12,59%, Los Angeles 11,05%, cường độ gạch 8,15 MPa…). Mỗi lần sửa phần mềm, bộ kiểm tra tự chạy.

### ③ Tiếp nhận yêu cầu tự động từ EMAIL
ASIA có một hộp thư nhận yêu cầu. Khách gửi email kèm phiếu yêu cầu/biên bản giao mẫu (PDF, ảnh, Word) → **AI đọc và tạo sẵn "phiếu yêu cầu nháp"**: khách hàng, tên mẫu, nguồn gốc, nơi lấy mẫu, số tem, chỉ tiêu cần thử, **báo giá dự kiến**. Nhân viên tiếp nhận chỉ cần soát và bấm xác nhận. Khi mẫu về (Grab/chuyển phát/nhân viên mang về) → quét mã, chụp ảnh mẫu, đối chiếu tem.
Khách hàng lớn (GreenCert, ICB) có thể dùng **cổng khách hàng** để gửi yêu cầu và tải kết quả.

### ④ Số liệu "đúng chiều", không thể làm đẹp
- Chỉ nhập **số đo gốc** → máy tự tính → tự kết luận đạt/không đạt.
- **Nhiệt độ, độ ẩm phòng** phải ghi số đo thật (nhập tay hằng ngày; về sau có thể gắn cảm biến tự ghi).
- **Thiết bị quá hạn hiệu chuẩn → không cho chọn.**
- Mọi chỉnh sửa có **nhật ký** (ai, lúc nào, giá trị cũ/mới, lý do). Phiếu đã phát hành bị **khóa**; muốn sửa phải phát hành **bản thay thế** có số hiệu mới.
- **AI cảnh báo bất thường**: 1 viên lệch xa 4 viên còn lại, kết quả lệch lịch sử của cùng nhà sản xuất…

### ⑤ Phân quyền động
Định nghĩa sẵn: Quản trị, Giám đốc, Trưởng phòng, Thử nghiệm viên, Tiếp nhận mẫu, Kế toán, Kinh doanh, Khách hàng (cổng). Mỗi vai trò = tập quyền; quản trị viên **tự thêm/sửa vai trò**, phân quyền theo nhóm vật liệu (ví dụ TNV chỉ thấy mẫu gạch).

### ⑥ Tự động hóa nghĩa vụ pháp lý
Trang **công bố năng lực** + **báo cáo năm cho Sở XD** + nhắc **thử nghiệm thành thạo** + nhắc **hiệu chuẩn thiết bị** + nhắc **hết hạn lưu mẫu** – tất cả sinh ra từ dữ liệu đã có, không phải làm thêm.

---

## 4. Vòng đời một mẫu

```
[Email / Cổng KH / Nhân viên]                                  
        │ AI đọc → Phiếu yêu cầu nháp + Báo giá dự kiến
        ▼
① TIẾP NHẬN ─ xác nhận phiếu, nhận mẫu, chụp ảnh, in tem QR
        ▼
② PHÂN CÔNG ─ tự gợi ý TNV theo nhóm vật liệu & khối lượng việc; hạn trả tự tính theo thời gian chuẩn từng chỉ tiêu
        ▼
③ THỬ NGHIỆM ─ TNV nhập số đo trên máy tính/điện thoại, chọn thiết bị, ghi điều kiện môi trường
        ▼
④ SOÁT XÉT ─ Trưởng phòng xem, AI đã đánh dấu điểm bất thường; trả lại nếu sai
        ▼
⑤ DUYỆT & PHÁT HÀNH ─ Giám đốc duyệt → sinh PDF Biên bản + Phiếu KQ (giai đoạn sau: ký số từ xa)
        ▼
⑥ TRẢ KẾT QUẢ ─ email tự động / khách tải trên cổng / quét QR xác thực phiếu thật
        ▼
⑦ LƯU MẪU & THANH TOÁN ─ theo dõi hạn lưu mẫu, hủy mẫu; công nợ, hóa đơn
```

Bảng theo dõi (dạng cột kéo thả) cho thấy toàn bộ mẫu theo trạng thái, **cảnh báo đỏ** mẫu sắp/đã trễ hạn.

---

## 5. Các phân hệ & giai đoạn

| Giai đoạn | Phân hệ | Kết quả |
|---|---|---|
| **GĐ 0 – Nền móng** | Đăng nhập, phân quyền động, danh mục (khách hàng, nhân sự, thiết bị, chỉ tiêu & đơn giá), nhật ký thay đổi, sao lưu | Chạy được trên VPS |
| **GĐ 1 – Lõi PTN** | Tiếp nhận, phân công, nhập số liệu theo mẫu biểu, soát xét, duyệt, in PDF đúng mẫu, tra cứu. **Làm trước Gạch xây + Cốt liệu lớn**, sau đó 5 nhóm còn lại (dùng AI chuyển Excel) | Thay thế được 7 file Excel |
| **GĐ 2 – AI & khách hàng** | Đọc email tự động, cổng khách hàng, QR xác thực phiếu, cảnh báo bất thường, MCP để hỏi đáp bằng lời | Giảm mạnh việc gõ tay |
| **GĐ 3 – Kinh doanh** | Báo giá, hợp đồng, công nợ, kết nối hóa đơn điện tử, báo cáo doanh thu | Bỏ Excel kế toán |
| **GĐ 4 – Tuân thủ & ký số** | Ký số từ xa (VNPT SmartCA / Viettel MySign), trang công bố năng lực, báo cáo năm Sở XD, thử nghiệm thành thạo, quản lý hiệu chuẩn | Hoàn chỉnh |

*(Thứ tự GĐ 2–4 có thể đảo theo ưu tiên của ASIA. Báo cáo năm Sở XD hạn 15/12 – nếu cần cho năm 2026 thì phải làm tay lần này.)*

---

## 6. Dự án được tổ chức để Claude Code làm việc tốt nhất
- Hồ sơ dự án có **CLAUDE.md** (quy ước, nghiệp vụ, từ điển thuật ngữ ngành) để mọi phiên làm việc AI đều hiểu ngay.
- **Skill riêng** cho các việc lặp lại: "thêm nhóm vật liệu mới từ file Excel", "thêm chỉ tiêu", "cập nhật mức yêu cầu theo quy chuẩn mới".
- **Bộ kiểm tra tự động** (mục 3②) chạy mỗi lần thay đổi; **Hook** chặn lưu nếu kiểm tra hỏng.
- Lưu mốc Git sau mỗi bước, có môi trường thử nghiệm riêng trước khi đưa lên VPS thật.

---

## 7. Rủi ro & lưu ý
1. **Pháp lý**: BVDLCN, chuyển dữ liệu ra nước ngoài khi dùng AI, giá trị pháp lý phiếu điện tử → nhờ luật sư rà soát.
2. **Bảo mật VPS**: HTTPS, sao lưu hằng ngày ra nơi khác, cập nhật bản vá (Next.js vừa có bản vá bảo mật tháng 11/2026) → nhờ người làm hạ tầng kiểm tra trước khi chạy thật.
3. **Đổi thói quen**: chạy song song Excel + phần mềm 2–4 tuần với 2 nhóm vật liệu đầu.
4. **Chi phí AI**: ước tính nhỏ so với khối lượng 2.000 mẫu/tháng; sẽ đo thực tế ở GĐ 2 trước khi bật cho toàn bộ.

---

## 8. Cần ASIA quyết / cung cấp thêm
1. Duyệt phương án tổng thể này (đặc biệt: TypeScript + Next.js + PostgreSQL trên VPS, Claude API).
2. Cho mượn **1 bản PDF/ảnh phiếu kết quả đã ký thật** + logo để dựng mẫu in.
3. Xác nhận phiếu hiện còn ghi mã LAS-XD không; ASIA đã tự công bố năng lực theo NĐ 14/2026 chưa.
4. Danh sách 20 người dùng và vai trò dự kiến.
5. VPS: đã có chưa, đặt ở đâu (khuyến nghị tại Việt Nam), cấu hình.
6. Hộp thư nhận yêu cầu (Gmail/Google Workspace/Outlook/khác?) để thiết kế đọc email tự động.
7. Đang dùng nhà cung cấp hóa đơn điện tử nào.

---

## 9. Nguồn đã tra (26/11/2026)
- [VBHN 54/VBHN-BXD – Bộ Xây dựng](https://moc.gov.vn/Images/FileVanBan/BXD_54-VBHN-BXD_26062026.pdf) · [Tin sửa đổi 26 nghị định (NĐ 14/2026)](https://moc.gov.vn/vn/tin-tuc/1166/91115/sua-doi-26-nghi-dinh-de-don-gian-hoa-tthc-trong-linh-vuc-quan-ly-cua-bo-xay-dung.aspx)
- [QCVN 16:2023 & Thông tư 41/2026](https://issq.org.vn/tin-tuc/qcvn-16-2023-bxd-va-nhung-thay-doi-theo-thong-tu-41-2026-tt-bxd/) · [Hợp nhất quy chuẩn VLXD – Nhân Dân](https://nhandan.vn/bo-xay-dung-hop-nhat-quy-chuan-ve-chat-luong-vat-lieu-xay-dung-post999746.html) · [Dự thảo thay thế – Báo Xây dựng](https://baoxaydung.vn/hoan-thien-quy-chuan-ky-thuat-quoc-gia-ve-san-pham-hang-hoa-vat-lieu-xay-dung-192260924180627611.htm)
- [NĐ 23/2025 chữ ký điện tử](https://thuvienphapluat.vn/van-ban/thue-phi-le-phi/decree-23-2025-nd-cp-digital-signatures-and-trust-services-649650.aspx) · [VNPT SmartCA – tài liệu tích hợp](https://doitac-smartca.vnpt.vn/help/document/TL_tich_hop_ban_hang_SmartCA_v1.0.pdf) · [Viettel MySign](https://daibieunhandan.vn/viettel-dua-chu-ky-so-den-dung-dich-ky-xoa-diem-nghen-trong-giao-dich-so-10431969.html)
- [NĐ 254/2026 hóa đơn điện tử – EY](https://www.ey.com/vi_vn/technical/tax/tax-and-law-updates/nghi-dinh-254-2026-nd-cp-ve-hoa-don-dien-tu-va-chung-tu-dien-tu)
- [NĐ 356/2025 BVDLCN – EY](https://www.ey.com/vi_vn/technical/tax/tax-and-law-updates/nghi-dinh-so-356-2025-nd-cp-quy-dinh-chi-tiet-mot-so-dieu-va-bien-phap-thi-hanh-luat-bao-ve-du-lieu-ca-nhan) · [NĐ 330/2026 xử phạt – EY](https://www.ey.com/content/dam/ey-unified-site/ey-com/vi-vn/technical/tax/documents/ey-vn-decree-330-providing-sanctions-for-personal-data-protection.pdf)
- [Next.js blog](https://nextjs.org/blog) · [Next.js security release 11/2026](https://nextjs.org/blog/upcoming-nextjs-security-release-november-2026) · [PostgreSQL 19 released](https://postgresql.org/about/news/postgresql-19-released-3449)
- Claude API: tài liệu chính thức Anthropic (bảng model & giá cập nhật 03/11/2026)
- ISO/IEC 17025: chưa thấy phiên bản mới thay bản 2017 (cần theo dõi)
