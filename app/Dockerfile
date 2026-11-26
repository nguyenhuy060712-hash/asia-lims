# ASIA LIMS – ảnh chạy ứng dụng trên VPS
# Dựng: docker compose build   |   Chạy: docker compose up -d   (xem docker/README.md)
FROM node:26-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:26-bookworm-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:26-bookworm-slim AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 TZ=Asia/Ho_Chi_Minh
# pg_dump để sao lưu; phông tiếng Việt cho xuất PDF ở các bước sau
RUN apt-get update && apt-get install -y --no-install-recommends postgresql-client fonts-noto-core tzdata && rm -rf /var/lib/apt/lists/*
COPY --from=build /app ./
RUN useradd -r -u 1001 lims && chown -R lims /app
USER lims
EXPOSE 3000
# Cập nhật cấu trúc CSDL rồi khởi động
CMD ["sh", "-c", "npx tsx scripts/migrate.ts && npx next start -p 3000"]
