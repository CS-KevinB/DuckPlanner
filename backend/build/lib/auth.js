"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auth = void 0;
// backend/src/lib/auth.ts
const client_1 = require("@prisma/client");
const better_auth_1 = require("better-auth");
const prisma_1 = require("better-auth/adapters/prisma");
const prisma = new client_1.PrismaClient();
exports.auth = (0, better_auth_1.betterAuth)({
  emailAndPassword: { enabled: true },
  database: (0, prisma_1.prismaAdapter)(prisma, {
    provider: "postgresql",
  }),
});
