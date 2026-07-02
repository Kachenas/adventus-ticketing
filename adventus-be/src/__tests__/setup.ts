import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/app';
const adapter = new PrismaPg({ connectionString });
export const testPrisma = new PrismaClient({ adapter });

export async function cleanDatabase() {
  await testPrisma.comment.deleteMany();
  await testPrisma.ticket.deleteMany();
  await testPrisma.agent.deleteMany();
}

export async function seedAgents() {
  await testPrisma.agent.createMany({
    data: [
      { name: 'Alice' },
      { name: 'Bob' },
      { name: 'Charlie' },
      { name: 'Diana' },
    ],
    skipDuplicates: true,
  });
  return testPrisma.agent.findMany({ orderBy: { name: 'asc' } });
}
