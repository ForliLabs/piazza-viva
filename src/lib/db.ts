import { PrismaClient } from "@/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import path from "path";
import { fileURLToPath } from "url";

function resolveDatabasePath() {
  // Try multiple strategies to find the database
  const candidates = [
    path.resolve(process.cwd(), "prisma/dev.db"),
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../prisma/dev.db"),
  ];
  return candidates[0]; // Both resolve from project root in Next.js
}

function createPrismaClient() {
  const dbPath = resolveDatabasePath();
  const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
