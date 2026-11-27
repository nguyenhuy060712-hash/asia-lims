# Triển khai ASIA LIMS lên VPS

> Phần này chưa chạy thử được trên máy phát triển (máy chưa có Docker). Sẽ kiểm tra thật khi có VPS.

## 1. Chuẩn bị VPS (Ubuntu LTS, đặt tại Việt Nam)
1. Cài Docker Engine + Docker Compose theo tài liệu chính thức của Docker.
2. Cài reverse proxy có HTTPS tự động (ví dụ Caddy) trỏ tên miền → `127.0.0.1:3000`.
3. Đặt múi giờ máy chủ: `Asia/Ho_Chi_Minh`.
4. Tường lửa: chỉ mở cổng 22 (SSH bằng khóa), 80, 443.

## 2. Cài ứng dụng
```bash
git clone <kho-ma-nguon> asia-lims && cd asia-lims/app
cp docker/.env.vps.example .env   # điền mật khẩu CSDL, khóa bí mật (openssl rand -base64 32), địa chỉ
docker compose up -d --build
docker compose exec app npx tsx scripts/setup.ts   # tạo vai trò + tài khoản quản trị đầu tiên
```
Tài khoản quản trị đầu tiên: đặt `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` trong `.env` trước khi chạy setup, đổi mật khẩu và bật xác thực 2 lớp ngay sau lần đăng nhập đầu.
**Không chạy `seed:demo` trên VPS** (script tự từ chối).

## 3. Sao lưu
- Dịch vụ `backup` tự chạy `pg_dump` lúc 01:00 mỗi đêm vào volume `backups`, giữ 30 bản.
- **Bắt buộc** chép thêm ra nơi lưu trữ ngoài VPS (kho lưu trữ đám mây khác nhà cung cấp hoặc NAS văn phòng):
  1. Cài rclone trên VPS, chạy `rclone config` tạo một remote (thông tin đăng nhập nằm trên VPS, không gửi qua chat).
  2. Ghi `OFFSITE_REMOTE=<tên-remote>:asia-lims-backup` vào `.env`.
  3. `chmod +x docker/offsite-backup.sh` rồi thêm cron: `0 3 * * * /đường-dẫn/app/docker/offsite-backup.sh >> /var/log/asia-lims-offsite.log 2>&1`.
- Bản sao lưu và tệp đính kèm nằm ở `./vps-data/backups`, `./vps-data/files` (đổi bằng `BACKUP_HOST_DIR`, `FILES_HOST_DIR`).

## 3b. Giám sát
- `https://<tên-miền>/api/suc-khoe` → `{"trang_thai":"tot"}` (200) hoặc `"loi"` (503) – gắn vào UptimeRobot/Uptime Kuma để nhắn khi sập.
- Chi tiết (CSDL, kho tệp, tuổi bản sao lưu trên VPS và bên ngoài): gửi tiêu đề `x-health-token: <HEALTH_TOKEN>` hoặc mở khi đăng nhập quản trị.
- Docker tự kiểm tra mỗi phút (healthcheck trong docker-compose.yml).

## 3c. Chạy kiểm thử trên PostgreSQL thật (trước khi đưa vào dùng)
```bash
TEST_DATABASE_URL=postgres://asia:<mật-khẩu>@127.0.0.1:5432/postgres npm test
```
Mỗi nhóm kiểm thử tạo CSDL tạm `lims_test_…` rồi tự xóa khi xong; toàn bộ phải đạt.
- Diễn tập khôi phục mỗi quý: `pg_restore --clean -d <url> <tệp .dump>` trên môi trường thử nghiệm.

## 4. Cập nhật phiên bản
```bash
git pull && docker compose up -d --build   # cấu trúc CSDL tự cập nhật khi khởi động
```
