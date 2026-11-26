// Áp dụng tệp di chuyển CSDL (thư mục drizzle/) và bổ sung dữ liệu nền còn thiếu. Chạy: npm run db:migrate
// An toàn khi chạy lại nhiều lần; không ghi đè chỉnh sửa trên phần mềm. Docker chạy lệnh này mỗi lần khởi động.
import "./env";
import { createDb } from "../src/db/create";
import { migrateDb } from "../src/db/migrate";
import { bootstrapData } from "../src/lib/bootstrap";

const db = createDb(process.env.DATABASE_URL);
await migrateDb(db, process.env.DATABASE_URL);
const b = await bootstrapData(db);
console.log(`✓ Đã cập nhật CSDL (thêm ${b.catalog.params} chỉ tiêu, ${b.standards} văn bản, ${b.verification} mục sổ xác minh, ${b.configs} bản nháp cấu hình; quyền mới: ${b.newPerms.join(", ") || "không"})`);
process.exit(0);
