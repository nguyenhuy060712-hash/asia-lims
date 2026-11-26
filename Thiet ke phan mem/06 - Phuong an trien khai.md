# PHẦN MỀM QUẢN LÝ PHÒNG THÍ NGHIỆM – CÔNG TY ASIA
## Tài liệu 06: PHƯƠNG ÁN TRIỂN KHAI (làm phần mềm bằng Claude Code)

*Phiên bản 1.0 · 26/11/2026 · Căn cứ: Tài liệu 03 v2.2, 03b, 05, bản mẫu giao diện · Trạng thái: chờ duyệt – chỉ bắt đầu khi có lệnh "Code"*

---

## 1. CÁCH LÀM TỔNG QUÁT
- **Người viết code:** Claude Code (trong phiên làm việc này và các phiên tiếp theo).
- **Người quyết định:** bạn (chủ dự án) – duyệt từng bước, chuyển góp ý của ASIA.
- **Người kiểm tra nghiệp vụ:** ASIA – Quản lý kỹ thuật (QLKT) và 3–5 người dùng chính.
- **Nhịp làm việc:** chia nhỏ thành **10 bước (B1–B10)**; mỗi bước xong có **bản chạy thử để xem**, có **kiểm tra tự động**, và **lưu mốc Git**. Sai thì quay lại mốc trước được ngay.
- **Nguyên tắc:** làm phần lõi chạy được sớm (GĐ 1a), mở rộng dần (GĐ 1b). Không làm tất cả rồi mới cho xem.

```
 Bạn ra lệnh "Code" ─► Claude làm bước Bx ─► tự kiểm tra (test + mở app + chụp màn hình)
        ▲                                              │
        │                                              ▼
   Bạn/ASIA góp ý ◄── Bản chạy thử trên VPS thử nghiệm ◄── Lưu mốc Git
```

---

## 2. CÔNG NGHỆ (đã tra 26/11/2026 – sẽ kiểm lại phiên bản ngay khi bắt đầu code)
| Thành phần | Chọn | Lý do | Ghi chú |
|---|---|---|---|
| Ngôn ngữ | TypeScript | Một ngôn ngữ cho cả giao diện và máy chủ, dễ bàn giao | |
| Khung web | Next.js 16.x | Giao diện + máy chủ trong một dự án | Có bản vá bảo mật 11/2026 – dùng bản đã vá |
| Cơ sở dữ liệu | PostgreSQL 19 | Mạnh, miễn phí, lưu được dữ liệu linh hoạt (cấu hình, số đo) | Mới ra 19/11/2026; nếu gặp vấn đề tương thích thì dùng bản 18 |
| Truy cập CSDL | Drizzle ORM | Nhẹ, gần SQL, có công cụ tạo bảng (migration) | Prisma là phương án dự phòng |
| Đăng nhập | Better Auth | Thư viện được khuyến nghị cho dự án mới, có sẵn xác thực 2 lớp | Auth.js nay do nhóm Better Auth bảo trì |
| Bộ máy công thức | mathjs chế độ hộp cát + số thập phân chính xác + giới hạn thời gian chạy | Đã có tài liệu bảo mật cho chế độ hộp cát | ⚠️ **Không dùng expr-eval** – có lỗ hổng bảo mật đã công bố (CVE-2025-12735, CVE-2026-12866) |
| Xuất PDF | Trình duyệt chạy ngầm (Playwright hoặc Gotenberg trong Docker) | In đúng bố cục HTML/CSS | Cài phông tiếng Việt vào máy chủ, thử với chữ có dấu |
| Giao diện | Thư viện thành phần tự dựng theo Tài liệu 05 (dựa trên bản mẫu) | Đồng nhất, chuyên nghiệp | |
| Triển khai | Docker Compose trên VPS | Đơn giản, dựng lại nhanh | Có thể thêm bảng điều khiển Coolify (chưa tra kỹ, kiểm lại khi làm B1) |
| Sao lưu | Sao lưu CSDL tự động + bản sao ra nơi lưu trữ ngoài VPS | Không mất dữ liệu khi VPS hỏng | |
| AI (giai đoạn sau) | Claude API | Đọc email, phiếu giấy | Không dùng trong GĐ 0–1 |

---

## 3. HẠ TẦNG
| Hạng mục | Đề xuất | Ai chuẩn bị |
|---|---|---|
| **VPS chính thức** | Đặt tại Việt Nam (theo Luật Bảo vệ dữ liệu cá nhân); cấu hình khởi điểm **4 vCPU, 8 GB RAM, 160 GB SSD**, Ubuntu bản LTS mới nhất | ASIA/bạn thuê – Claude hướng dẫn chọn và kiểm tra |
| **Môi trường thử nghiệm** | Chạy chung VPS hoặc VPS nhỏ thứ hai (2 vCPU, 4 GB) – dữ liệu giả, dùng cho tập dượt | Như trên |
| **Tên miền** | Ví dụ `lims.<tenmienASIA>.vn` + `thu.lims…` cho môi trường thử nghiệm | ASIA |
| **Chứng chỉ HTTPS** | Miễn phí, tự gia hạn | Claude cấu hình |
| **Nơi lưu bản sao lưu** | Một kho lưu trữ đám mây khác nhà cung cấp VPS (hoặc ổ NAS tại văn phòng) | ASIA chọn, Claude cấu hình |
| **Email gửi kết quả** | Hộp thư/ dịch vụ gửi email của ASIA | ASIA cung cấp thông tin trong tệp `.env` (không dán vào chat) |
| **Thiết bị** | 1 máy in nhãn (khuyến nghị Zebra ZD421 bản in truyền nhiệt + decal nhựa), 2–3 máy tính bảng 10–11" cho phòng thí nghiệm | ASIA mua |

> Mật khẩu, khóa truy cập VPS, email… **không bao giờ dán vào chat**. Claude sẽ tạo tệp `.env.example` và hướng dẫn điền vào tệp `.env` trên máy.

---

## 4. TỔ CHỨC DỰ ÁN ĐỂ CLAUDE CODE LÀM VIỆC TỐT NHẤT
```
PM ASIA/
├── Thiet ke phan mem/        ← tài liệu thiết kế (đã có)
├── app/                      ← mã nguồn phần mềm
│   ├── CLAUDE.md             ← quy ước, nghiệp vụ, từ điển thuật ngữ ngành, quy tắc bắt buộc
│   ├── src/ (giao diện, máy chủ, bộ máy công thức, sinh PDF)
│   ├── cau-hinh/             ← kho cấu hình: biểu mẫu, bảng tra, mức yêu cầu, số mẫu, mẫu in, sổ xác minh
│   ├── tests/ca-kiem-tra/    ← ca kiểm tra lấy từ Excel ASIA
│   └── docker/               ← tệp triển khai
└── .claude/
    ├── skills/               ← "kỹ năng" lặp lại: thêm nhóm vật liệu từ Excel, thêm chỉ tiêu, cập nhật mức yêu cầu, xác minh nguồn
    └── settings.json         ← hook: tự chạy kiểm tra trước khi lưu mốc
```
- **CLAUDE.md** ghi các quy tắc không được vi phạm: số đo gốc bắt buộc, không xóa cứng, khóa phiếu sau duyệt, cấu hình 🔴 không được phát hành…
- **Hook tự động:** mỗi lần lưu mốc, chạy toàn bộ ca kiểm tra công thức + kiểm tra phân quyền; hỏng là chặn.
- **Skill "Thêm nhóm vật liệu":** đưa file Excel cũ → Claude dựng cấu hình + ca kiểm tra + mẫu in → QLKT duyệt. Dùng cho 5 nhóm ở GĐ 1b và các nhóm sau này.
- **Nhánh Git:** `main` = bản chính thức; mỗi bước làm trên nhánh riêng, xong và đạt kiểm tra mới gộp.

---

## 5. KẾ HOẠCH THEO TUẦN

### GĐ 0 + GĐ 1a – Gạch đất sét nung + Cốt liệu lớn (mục tiêu 8 tuần + 2–4 tuần chạy song song)
| Tuần | Bước | Việc Claude làm | Kết quả để xem | ASIA cần làm trong tuần |
|---|---|---|---|---|
| 0 | Chuẩn bị | Chốt danh sách đầu vào (mục 6), góp ý bản mẫu | Bản mẫu v2 (nếu có góp ý) | Góp ý bản mẫu; gửi logo, phiếu thật, danh sách người dùng |
| 1 | **B1 Nền móng** | Dựng dự án, CSDL, đăng nhập + 2 lớp, phân quyền động, nhật ký, VPS thử nghiệm, sao lưu | Đăng nhập trên VPS thử nghiệm, tạo người dùng/vai trò | Cấp VPS, tên miền |
| 2 | **B2 Danh mục** | Khách hàng & cài đặt khách, nhân viên, thiết bị, phòng, tiêu chuẩn; nhập ~240 chỉ tiêu & đơn giá từ bảng giá | Danh mục đầy đủ | Rà danh mục chỉ tiêu, thiết bị (hạn hiệu chuẩn) |
| 3 | **B3 Bộ máy công thức & Cấu hình** | Bộ máy công thức (loại mẫu lệch, làm tròn), kho cấu hình, phiên bản, ca kiểm tra, sổ xác minh, màn hình Cấu hình | QLKT tự sửa 1 bảng mức yêu cầu và chạy thử | QLKT làm thử |
| 4 | **B4 Cấu hình 2 nhóm** | Gạch đất sét + Cốt liệu lớn: số mẫu, công đoạn, biểu mẫu, mức yêu cầu, mẫu in; ca kiểm tra khớp Excel | Bảng đối chiếu kết quả với Excel | **QLKT xác minh bản gốc V01–V05, V09–V13** (gửi ảnh trang tiêu chuẩn) |
| 5 | **B5 Tiếp nhận → Thử nghiệm** | Tiếp nhận hàng loạt + giá, kiểm đủ mẫu, phân viên, tem QR, công đoạn & "Hôm nay", phiên thử (giấy/trực tiếp), môi trường, cờ nghi ngờ | Đi được từ nhận mẫu tới nhập xong số liệu | 1 tiếp nhận + 1 TNV làm thử |
| 6 | **B6 Soát xét → Phát hành** | Soát xét theo ngoại lệ, duyệt (cả điện thoại), PDF đúng mẫu, QR xác thực, trả kết quả, mẫu lưu, bản thay thế, thử lại | Phiếu PDF đúng mẫu ASIA | TP + GĐ làm thử; so PDF với phiếu thật |
| 7 | **B7 Tiền, tra cứu, KPI** | Công nợ tối thiểu, tra cứu & xuất Excel, KPI cơ bản, thông báo, truy vết ảnh hưởng | Tổng quan GĐ | Kế toán làm thử |
| 8 | **B8 Hoàn thiện & đào tạo** | Kiểm thử tổng thể, rà bảo mật, diễn tập khôi phục, tài liệu hướng dẫn, video 2 phút/vai trò, dựng môi trường chính thức | Sẵn sàng chạy song song | Đào tạo 20 người; **đo KPI mốc trên Excel** |
| 9–12 | **Chạy song song** | Sửa lỗi, tinh chỉnh theo phản hồi hằng ngày | Báo cáo đối chiếu hằng tuần | Làm cả Excel và phần mềm cho 2 nhóm |
| ~13 | **Chạy chính thức GĐ 1a** | Chuyển hẳn 2 nhóm sang phần mềm | — | GĐ ký nghiệm thu GĐ 1a |

### GĐ 1b – 5 nhóm còn lại (mỗi nhóm 1–2 tuần, có thể gối đầu với chạy song song 1a)
| Thứ tự | Nhóm | Ghi chú |
|---|---|---|
| 1 | Cốt liệu mịn | Gần giống cốt liệu lớn, nhanh |
| 2 | Gạch bê tông | Cần chốt cách nội suy hệ số hình dạng (L14/V07) |
| 3 | Vữa/keo dán gạch | Công đoạn dưỡng hộ 28 ngày, quy tắc ±20 % |
| 4 | Ống nhựa HDPE/PVC | Nhiều chỉ tiêu dạng chữ |
| 5 | Phần hoàn thiện B10 | Xem xét năng lực khi nhận, thầu phụ, môi trường theo thiết bị, dữ liệu máy, giao nhận mẫu |
Mỗi nhóm đi đúng quy trình: dùng skill "Thêm nhóm vật liệu" → ca kiểm tra → QLKT xác minh → chạy song song ngắn (1 tuần) → chính thức.

*Thời gian là ước tính; nhanh hay chậm phụ thuộc chủ yếu vào tốc độ ASIA cung cấp đầu vào và xác minh tiêu chuẩn.*

---

## 6. ĐẦU VÀO CẦN TỪ ASIA (và thời hạn)
| # | Đầu vào | Cần trước |
|---|---|---|
| 1 | Logo, màu thương hiệu, thông tin công ty in trên phiếu | B1 |
| 2 | Danh sách 20 người dùng, vai trò; chỉ định **QL kỹ thuật** | B1 |
| 3 | VPS, tên miền, nơi lưu bản sao lưu, hộp thư gửi kết quả | B1 |
| 4 | Danh sách thiết bị (mã, tên, hạn hiệu chuẩn), phòng, tủ sấy, bể ngâm | B2 |
| 5 | Xác nhận bảng đơn giá dùng làm chuẩn ("Don gia chot"), khuôn đánh số | B2 |
| 6 | **Bản gốc các tiêu chuẩn** ASIA đang lưu: TCVN 6355-2, -3, -4; 1450; 1451; 7570; 7572 (các phần dùng); QCVN 16 (VBHN 138/2026) | B4 |
| 7 | Xác nhận các điểm L13, L14; quyết định nội bộ V19–V21 (số mẫu lưu, hạn lưu, giới hạn sửa giá) | B4 |
| 8 | 1 bộ phiếu thật đã ký cho mỗi nhóm vật liệu | B6 |
| 9 | Mua máy in nhãn, máy tính bảng | B5 |
| 10 | Bố trí người làm thử mỗi tuần (1–2 giờ/người) | Suốt quá trình |

---

## 7. VAI TRÒ & TRÁCH NHIỆM
| Việc | Claude Code | Bạn (chủ dự án) | QLKT ASIA | Người dùng ASIA | GĐ ASIA |
|---|---|---|---|---|---|
| Viết code, kiểm tra tự động, lưu mốc | **Làm** | Xem | | | |
| Duyệt kết quả từng bước | Báo cáo | **Quyết** | Góp ý | Góp ý | |
| Cấu hình nghiệp vụ, xác minh tiêu chuẩn | Soạn, hỗ trợ | Điều phối | **Làm** | | Duyệt phát hành |
| Làm thử, phản hồi | Sửa | Tổng hợp | Tham gia | **Làm** | |
| Hạ tầng (VPS, tên miền, thiết bị) | Hướng dẫn, cấu hình | Điều phối | | | **Cấp kinh phí** |
| Nghiệm thu từng giai đoạn | Chuẩn bị bằng chứng | Trình | Xác nhận kỹ thuật | Xác nhận sử dụng | **Ký** |

---

## 8. KIỂM SOÁT CHẤT LƯỢNG
1. **Ca kiểm tra công thức** từ Excel ASIA – chạy tự động mỗi lần thay đổi.
2. **Kiểm tra phân quyền** – người không có quyền bị chặn ở máy chủ.
3. **Claude tự mở app, bấm thử, chụp màn hình** mỗi bước – bạn không phải đọc code.
4. **Rà bảo mật** trước khi lên chính thức (công cụ rà soát tự động + khuyến nghị **thuê chuyên gia bảo mật/hạ tầng kiểm tra độc lập** trước go-live).
5. **Checklist giao diện** (Tài liệu 05 mục 12) cho từng màn hình.
6. **Làm thử với người dùng thật** mỗi tuần từ B5.
7. **Chạy song song** đối chiếu kết quả với Excel.

---

## 9. ĐƯA VÀO SỬ DỤNG (GO-LIVE)
**Danh mục kiểm tra trước khi chạy chính thức**
- [ ] Ca kiểm tra 100 % đạt; sổ xác minh không còn 🔴 cho 2 nhóm 1a (🟡 đã được GĐ duyệt có điều kiện).
- [ ] 2–4 tuần chạy song song không còn sai lệch chưa giải thích.
- [ ] 20 người đã được đào tạo và đăng nhập được (xác thực 2 lớp cho GĐ, TP, Quản trị).
- [ ] Diễn tập khôi phục từ bản sao lưu thành công (< 4 giờ).
- [ ] Mẫu PDF được GĐ duyệt; máy in nhãn hoạt động.
- [ ] Chuyên gia đã rà bảo mật (khuyến nghị).

**Phương án quay lui:** trong 2 tuần đầu sau go-live vẫn giữ file Excel sẵn sàng; nếu phần mềm có sự cố nghiêm trọng → quay về Excel, sửa lỗi, chạy lại.

---

## 10. RỦI RO & CÁCH XỬ LÝ
| Rủi ro | Ảnh hưởng | Cách xử lý |
|---|---|---|
| ASIA chậm gửi tiêu chuẩn gốc / xác minh | Không phát hành được phiếu | Phát hành có điều kiện (🟡 + GĐ duyệt); nhắc lịch trong sổ xác minh |
| Người dùng ngại đổi thói quen | Dùng song song kéo dài | Làm thử từ sớm (B5), giao diện nhanh như Excel, đào tạo ngắn |
| Sai công thức | Phiếu sai | Ca kiểm tra + sổ xác minh + truy vết ảnh hưởng |
| QCVN 16:2026 ban hành 01/01/2027 | Phải cập nhật mức yêu cầu | Cấu hình phiên bản – chỉ sửa bảng, không sửa phần mềm |
| VPS hỏng / mất dữ liệu | Ngừng hoạt động | Sao lưu ngoài VPS, diễn tập khôi phục, tài liệu vận hành |
| Lỗ hổng bảo mật thư viện | Rủi ro dữ liệu | Theo dõi bản vá hằng tháng; đã tránh thư viện có lỗ hổng (expr-eval) |
| Phạm vi phình to | Trễ tiến độ | Yêu cầu mới ghi vào danh sách chờ, xét ở giai đoạn sau |

---

## 11. CHI PHÍ PHÁT SINH (ước tính – báo giá thực tế khi mua)
| Hạng mục | Loại chi phí | Ghi chú |
|---|---|---|
| VPS chính thức + thử nghiệm | Hằng tháng | Theo cấu hình mục 3; chọn nhà cung cấp tại Việt Nam |
| Tên miền | Hằng năm | Nếu ASIA chưa có |
| Lưu trữ bản sao lưu | Hằng tháng | Vài chục GB/năm |
| Máy in nhãn (Zebra ZD421 tham khảo ~7,3 triệu) + tem, ribbon | Một lần + vật tư | |
| Máy tính bảng 2–3 chiếc | Một lần | |
| Chuyên gia rà bảo mật | Một lần trước go-live | Khuyến nghị |
| Claude Code (gói bạn đang dùng) | Theo gói | Công cụ làm phần mềm |
| Claude API, ký số, hóa đơn điện tử | Giai đoạn sau | Không phát sinh trong GĐ 0–1 |

---

## 12. VẬN HÀNH SAU KHI CHẠY CHÍNH THỨC
- **Hỗ trợ:** kênh báo lỗi (nút "Báo sự cố" trong phần mềm + nhóm chat); lỗi chặn công việc xử lý trong ngày.
- **Cập nhật:** bản vá bảo mật hằng tháng; tính năng mới theo đợt, luôn qua môi trường thử nghiệm trước.
- **Theo dõi văn bản:** QLKT kiểm tra hằng tháng (phần mềm nhắc); chuẩn bị QCVN 16:2026 từ 01/12/2026.
- **Sao lưu:** kiểm tra tự động hằng ngày; diễn tập khôi phục mỗi quý.
- **Lộ trình tiếp:** GĐ 2 (AI đọc email/phiếu giấy, cổng khách hàng) → GĐ 3 (báo giá, hợp đồng, công nợ, hóa đơn điện tử) → GĐ 4 (ký số từ xa, công bố năng lực, báo cáo Sở XD).

---

## 13. BƯỚC NGAY BÂY GIỜ
1. Bạn duyệt phương án này (hoặc góp ý chỉnh).
2. Gửi bản mẫu giao diện cho ASIA góp ý + xin các đầu vào mục 6 (số 1–3 trước).
3. Khi có VPS (hoặc tạm thời chạy trên máy của bạn) → bạn ra lệnh **"Code"** → Claude bắt đầu **B1 – Nền móng**.

*Nguồn tra công nghệ (26/11/2026): [Thư viện đăng nhập Next.js 2026 – LogRocket](https://blog.logrocket.com/best-auth-library-nextjs-2026/) · [Auth.js nay thuộc Better Auth – GitHub](https://github.com/nextauthjs/next-auth/discussions/13252) · [Drizzle vs Prisma – Bytebase](https://bytebase.com/blog/drizzle-vs-prisma) · [Bảo mật biểu thức mathjs](https://mathjs.org/docs/expressions/security.html) · [CVE-2025-12735 – NVD](https://nvd.nist.gov/vuln/detail/cve-2025-12735) · [So sánh công cụ HTML→PDF](https://dev.to/onedoc/html-to-pdf-renderers-a-simple-comparison-4kia) · [Next.js blog](https://nextjs.org/blog) · [PostgreSQL 19](https://postgresql.org/about/news/postgresql-19-released-3449)*
