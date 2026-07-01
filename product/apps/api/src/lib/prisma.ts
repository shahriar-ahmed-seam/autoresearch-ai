import { PrismaClient } from '@prisma/client';
import path from 'path';

/**
 * Resolve the database connection URL.
 *
 * For SQLite (`file:` URLs) the relative path is interpreted differently by the
 * Prisma CLI (relative to the schema directory) and the runtime client
 * (relative to the current working directory). To avoid the classic
 * "migrations applied to one file, queries hitting another" bug, we anchor the
 * SQLite file to an absolute path inside the API package: `apps/api/prisma/dev.db`.
 *
 * Non-SQLite URLs (e.g. a Postgres connection string in production) are passed
 * through untouched.
 */
function resolveDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL || 'file:./dev.db';

  if (raw.startsWith('file:')) {
    // API package root, regardless of where the process was launched from.
    const apiRoot = path.resolve(__dirname, '..', '..');
    const absolute = path.join(apiRoot, 'prisma', 'dev.db');
    return `file:${absolute.replace(/\\/g, '/')}`;
  }

  return raw;
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['error', 'warn'],
    datasources: {
      db: { url: resolveDatabaseUrl() },
    },
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
