import { prisma } from '../../db/prisma';

export const getAll = async () => {
  return await prisma.agent.findMany({
    orderBy: { name: 'asc' },
  });
};
