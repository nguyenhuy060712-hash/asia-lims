import { defineConfig } from "drizzle-kit";

// Sinh tệp di chuyển CSDL (migration) từ mô tả bảng trong src/db/schema
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
});
