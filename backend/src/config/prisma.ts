import { PrismaClient } from "@prisma/client";

// Singleton pattern so hot-reload (ts-node-dev/nodemon) doesn't
// exhaust database connections in development.
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma = global.__prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.__prisma = prisma;
}
