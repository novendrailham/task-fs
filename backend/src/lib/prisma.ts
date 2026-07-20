import { PrismaClient } from '@prisma/client';
import { env } from '../config/env';

/**
 * A single shared PrismaClient instance. In development the client is cached
 * on `globalThis` so that hot-reloads (tsx watch) don't exhaust the SQLite
 * connection pool by creating a new client on every reload.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
