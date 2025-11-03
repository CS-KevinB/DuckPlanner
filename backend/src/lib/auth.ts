import { PrismaClient } from "@prisma/client";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

const prisma = new PrismaClient();

export const auth = betterAuth({
  user: { deleteUser: { enabled: true }, changeEmail: { enabled: true } },
  emailAndPassword: { enabled: true },
  trustedOrigins: ["http://localhost:3000", "http://localhost:3000/trips"],
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
});
