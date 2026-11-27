#!/bin/sh
# CHÉP BẢN SAO LƯU RA NGOÀI VPS (A13) – chạy bằng cron của VPS, ví dụ 03:00 mỗi đêm:
#   0 3 * * * /srv/asia-lims/app/docker/offsite-backup.sh >> /var/log/asia-lims-offsite.log 2>&1
# Cần rclone (https://rclone.org/install/) và một "remote" đã cấu hình bằng `rclone config` NGAY TRÊN VPS
# (Google Drive / OneDrive / S3 / NAS văn phòng qua SFTP…). Thông tin đăng nhập nằm trong rclone.conf trên VPS,
# KHÔNG gửi qua chat, KHÔNG đưa lên Git.
#   OFFSITE_REMOTE  tên remote + thư mục, ví dụ: asia-drive:asia-lims-backup   (đặt trong .env)
set -eu
cd "$(dirname "$0")/.."
[ -f .env ] && . ./.env
: "${OFFSITE_REMOTE:?Chưa đặt OFFSITE_REMOTE trong .env}"
SRC="${BACKUP_HOST_DIR:-./vps-data/backups}"
FILES="${FILES_HOST_DIR:-./vps-data/files}"
# Bản CSDL: chỉ chép thêm (không xóa bên ngoài) – giữ lịch sử dài hơn 30 bản trên VPS
rclone copy "$SRC" "$OFFSITE_REMOTE/csdl" --include "asia-lims-*" --transfers 2
# Tệp đính kèm & PDF phiếu: tên không bao giờ đổi → copy là đủ
rclone copy "$FILES" "$OFFSITE_REMOTE/tep" --transfers 4
# Đánh dấu thời điểm chép thành công để /api/suc-khoe báo tuổi bản sao lưu ngoài
date -Iseconds > "$SRC/offsite-ok"
echo "$(date -Iseconds) Da chep sao luu ra $OFFSITE_REMOTE"
