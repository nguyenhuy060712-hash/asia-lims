import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db/client";
import { authOptions } from "./auth-options";

const base = authOptions(db);

export const auth = betterAuth({
  ...base,
  plugins: [...base.plugins, nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
