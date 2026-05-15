/**
 * @module db
 * Database connection management for PiazzaViva.
 *
 * Uses Prisma ORM with the LibSQL adapter to support both:
 * - **Development:** Local SQLite via `DATABASE_URL` (falling back to `prisma/dev.db`)
 * - **Production:** Turso (LibSQL over HTTP)
 *
 * The client is cached on `globalThis` in development to survive
 * hot module reloads without creating multiple connections.
 *
 * @example
 * ```ts
 * import { prisma } from "@/lib/db";
 * const users = await prisma.user.findMany();
 * ```
 */

import { PrismaClient } from "@/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import path from "path";
import { fileURLToPath } from "url";

/**
 * Resolve the path to the fallback local SQLite database file.
 * Tries the working directory first, then relative to the module.
 * @returns Absolute path to `prisma/dev.db`.
 */
function resolveDatabasePath() {
  const candidates = [
    path.resolve(process.cwd(), "prisma/dev.db"),
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../prisma/dev.db"),
  ];
  return candidates[0];
}

/**
 * Create a Prisma client with the appropriate adapter.
 * Auto-detects Turso credentials for production, falls back to local SQLite.
 * @returns A configured PrismaClient instance.
 */
function createPrismaClient() {
  const tursoUrl = process.env.TURSO_DATABASE_URL;
  const tursoToken = process.env.TURSO_AUTH_TOKEN;

  // Production: connect to Turso (LibSQL over HTTP)
  if (tursoUrl && tursoToken) {
    const adapter = new PrismaLibSql({
      url: tursoUrl,
      authToken: tursoToken,
    });
    return new PrismaClient({ adapter });
  }

  const localDatabaseUrl = process.env.DATABASE_URL;
  if (localDatabaseUrl) {
    const adapter = new PrismaLibSql({ url: localDatabaseUrl });
    return new PrismaClient({ adapter });
  }

  // Development fallback: local SQLite file via LibSQL adapter
  const dbPath = resolveDatabasePath();
  const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/** Singleton Prisma client instance (cached on globalThis in dev). */
export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/**
 * Check database connectivity and measure latency.
 * @returns An object with `ok`, `latencyMs`, and optional `message`.
 */
export async function checkDatabaseConnection(): Promise<{ ok: boolean; latencyMs: number; message?: string }> {
  const start = Date.now();
  try {
    await prisma.user.count();
    return { ok: true, latencyMs: Date.now() - start };
  } catch (err) {
    return { ok: false, latencyMs: Date.now() - start, message: err instanceof Error ? err.message : "Connection failed" };
  }
}
