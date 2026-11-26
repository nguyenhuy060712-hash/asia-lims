// Áp dụng các tệp di chuyển CSDL (thư mục drizzle/). Chạy: npm run db:migrate
import "./env";
import { createDb } from "../src/db/create";
import { migrateDb } from "../src/db/migrate";

const db = createDb(process.env.DATABASE_URL);
await migrateDb(db, process.env.DATABASE_URL);
console.log("✓ Đã cập nhật cấu trúc CSDL");
process.exit(0);
