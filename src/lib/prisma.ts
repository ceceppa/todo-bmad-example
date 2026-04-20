import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

/**
 * Singleton Prisma Client instance
 * Initialize with minimal configuration for SQLite
 * 
 * Security: Logging is controlled by NODE_ENV
 * - Development: logs warnings only (not all queries to prevent noise)
 * - Production: logs errors only
 */
const createPrismaClient = () => {
  return new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['warn', 'error'] // Reduced from ['query', 'error', 'warn'] to avoid logging sensitive data
        : ['error'], // Production: errors only
  });
};

export const prisma = globalForPrisma.prisma || createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

