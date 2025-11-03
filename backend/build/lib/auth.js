"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auth = void 0;
const client_1 = require("@prisma/client");
const better_auth_1 = require("better-auth");
const prisma_1 = require("better-auth/adapters/prisma");
const prisma = new client_1.PrismaClient();
exports.auth = (0, better_auth_1.betterAuth)({
  user: { deleteUser: { enabled: true }, changeEmail: { enabled: true } },
  emailAndPassword: { enabled: true },
  trustedOrigins: ["http://localhost:3000", "http://localhost:3000/trips"],
  database: (0, prisma_1.prismaAdapter)(prisma, {
    provider: "postgresql",
  }),
});
