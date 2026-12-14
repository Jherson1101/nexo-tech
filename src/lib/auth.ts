import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { dbPool } from "@/lib/db";

export const auth = betterAuth({
  database: dbPool,
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [process.env.BETTER_AUTH_URL ?? "http://localhost:3000"],
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },
  plugins: [admin()],
});
