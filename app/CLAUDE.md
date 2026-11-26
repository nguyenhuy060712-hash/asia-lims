@AGENTS.md

# ASIA LIMS – quy ước cho Claude Code

Phần mềm quản lý phòng thí nghiệm vật liệu xây dựng cho Công ty ASIA. Thiết kế đầy đủ ở `../Thiet ke phan mem/` (03 – thiết kế chi tiết, 03b – đặc tả phép thử, 05 – giao diện, 06 – kế hoạch). Người dùng cuối nói tiếng Việt: **mọi chữ hiển thị, thông báo lỗi, nhật ký bằng tiếng Việt**; tên biến/hàm trong code bằng tiếng Anh.

## Quy tắc không được vi phạm
1. **Quyền luôn kiểm tra ở máy chủ**: trang dùng `requirePermission`/`requireUser`, Server Action dùng `checkPermission` (src/lib/dal.ts). Ẩn nút chỉ là phụ.
2. **Ghi nhật ký mọi thay đổi** qua `audit()` (dal.ts) – có trước/sau, lý do khi cần. Bảng `audit_log` chỉ thêm, không sửa/xóa.
3. **Không xóa cứng** dữ liệu nghiệp vụ (người dùng chỉ khóa; sau này mẫu/phiếu chỉ hủy có lý do).
4. **Chống tự khóa cửa**: thay đổi vai trò/người dùng bọc trong `withLockoutGuard` (admin-core.ts).
5. **Số đo gốc bắt buộc, máy tự tính** (từ B3): không có ô nhập kết quả trực tiếp cho chỉ tiêu định lượng.
6. Cấu hình (công thức, mức yêu cầu, bảng tra) có **phiên bản + nhãn xác minh**; cấu hình 🔴 không được dùng để phát hành phiếu.
7. **Không dùng thư viện expr-eval** (lỗ hổng CVE-2025-12735, CVE-2026-12866).
8. Không bao giờ in/đọc bí mật trong `.env.local`; tài khoản thử dùng `npm run seed:demo` (mật khẩu demo ở đầu scripts/seed-demo.ts).

## Kiến trúc
- Next.js 16 (App Router, **Cache Components bật**): phần đọc phiên đăng nhập phải nằm trong `<Suspense>`; mỗi trang trong `(app)` có dạng `Page() → <Suspense><PageContent/></Suspense>`.
- CSDL: Drizzle ORM. Máy phát triển dùng PGlite (`DATABASE_URL=pglite:../.lims-data`, đặt NGOÀI thư mục app để máy chủ dev không tự tải lại); VPS dùng PostgreSQL 19.
- Đăng nhập: Better Auth (email + mật khẩu, không tự đăng ký, TOTP 2 lớp). Bảng đăng nhập sinh bằng `npm run auth:generate`.
- Phân quyền: danh mục quyền cố định ở `src/lib/permissions.ts`; vai trò/gán/ủy quyền trong CSDL (`src/db/schema/rbac.ts`).
- Bộ máy công thức (`src/engine/`): `expr.ts` chỉ dùng **parse** của mathjs + danh sách nút/hàm cho phép (không evaluate của mathjs), số thập phân decimal.js, làm tròn nửa lên ở kết quả công bố; `run.ts` chạy biểu mẫu (từng viên → loại mẫu lệch → kết quả → so mức yêu cầu → cờ).
- Cấu hình kỹ thuật: tệp JSON trong `cau-hinh/{bieu-mau,muc-yeu-cau,bang-tra}/` → `npm run db:migrate` nạp thành **bản nháp** (`src/lib/config-import.ts`); trình → Giám đốc duyệt (người duyệt ≠ người soạn) → đang dùng. Sửa bản đang dùng = tạo phiên bản mới. Mỗi biểu mẫu phải có ca kiểm tra (`cases`) lấy từ số liệu thật; mức dùng suy từ sổ xác minh V01–V21.
- Luồng nghiệp vụ: `src/lib/lab-core.ts` (tiếp nhận, công đoạn, lưu số liệu, thử lại), `report-core.ts` (soát xét, duyệt, PDF `src/lib/pdf/`), `money-core.ts`, `kpi-core.ts`, `trace-core.ts`, `notify-core.ts`. Máy chủ luôn tính lại kết quả – không tin số trình duyệt gửi.
- Bốn mắt: người nhập ≠ người soát xét ≠ người duyệt (kiểm tra ở máy chủ). Phiếu phát hành lưu ảnh chụp số liệu (`report.snapshot`) + PDF + mã băm; sửa sau phát hành = bản thay thế -R1.
- Tệp (PDF, ảnh phiếu giấy): chỉ qua `src/lib/files.ts` (thư mục `FILES_DIR` ngoài app).
- Thay đổi bảng: sửa schema → `npm run db:generate` → kiểm tra tệp trong `drizzle/` → `npm run db:migrate`.

## Lệnh
| Lệnh | Việc |
|---|---|
| `npm run setup` | Lần đầu: tạo .env.local, CSDL, vai trò, quản trị viên |
| `npm run seed:demo` | Tài khoản demo cho mỗi vai trò (chỉ máy phát triển) |
| `npm run dev` | Chạy thử (dừng server trước khi chạy script đụng CSDL PGlite) |
| `npm test` | Kiểm thử tự động – phải đạt 100 % trước khi lưu mốc |
| `npm run typecheck` / `npm run lint` / `npm run build` | Kiểm tra kiểu, quy ước, bản dựng |
| `npm run backup` | Sao lưu CSDL + tệp đính kèm/PDF |
| `npm run restore -- <tệp>` | Diễn tập khôi phục (thêm `--vao <URL>` để khôi phục thật vào CSDL trống) |
