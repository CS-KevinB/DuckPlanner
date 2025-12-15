/**
 * auth.js contains all the better authentication (better auth)
 * tools for the sign in page. This helps keep everything secure
 */
import { PrismaClient } from "@prisma/client";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
const prisma = new PrismaClient();
export const auth = betterAuth({
  user: { deleteUser: { enabled: true }, changeEmail: { enabled: true } },
  emailAndPassword: { enabled: true },
  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:3000/trips",
    "https://travel-planner-gamma-navy.vercel.app/",
    "https://travel-planner-gamma-navy.vercel.app/trips",
  ],
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
});
