import { defineConfig, mergeConfig } from "vitest/config";
import base from "./vitest.config";

/** Đo hiệu năng với dữ liệu giả lập một năm (npm run perf) – tách khỏi npm test vì chạy lâu */
const merged = mergeConfig(base, defineConfig({ test: { maxWorkers: 1, testTimeout: 600_000 } }));
// mergeConfig nối mảng → đặt lại để CHỈ chạy tệp đo (không kèm cả bộ kiểm thử, không cần CSDL thử chung)
merged.test!.include = ["tests/perf/**/*.perf.ts"];
merged.test!.globalSetup = [];
export default merged;
