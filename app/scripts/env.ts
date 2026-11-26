// Nạp biến môi trường từ .env.local / .env cho các script chạy ngoài Next.js
import { existsSync } from "node:fs";

for (const f of [".env.local", ".env"]) {
  if (existsSync(f)) process.loadEnvFile(f);
}
