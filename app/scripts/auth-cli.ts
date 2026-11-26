// Chỉ dùng cho công cụ sinh bảng của Better Auth: npm run auth:generate
import { betterAuth } from "better-auth";
import { createDb } from "../src/db/create";
import { authOptions } from "../src/lib/auth-options";

export const auth = betterAuth(authOptions(createDb("pglite:memory")));
