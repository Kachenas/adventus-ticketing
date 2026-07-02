import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { logger } from '../utils/logger';

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/app';

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export async function connectPrisma() {
  try {
    await prisma.$connect();
    logger.info('PostgreSQL connected via Prisma');
  } catch (err) {
    logger.error({ err }, 'PostgreSQL connection error');
    throw err;
  }
}

export async function disconnectPrisma() {
  await prisma.$disconnect();
  logger.info('Prisma disconnected');
}

export { prisma };
