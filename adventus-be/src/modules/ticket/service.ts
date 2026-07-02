import { prisma } from '../../db/prisma';
import type { Prisma } from '../../generated/prisma/client';
import { TicketStatus, TicketPriority, TicketCategory } from '../../generated/prisma/client';
import { logger } from '../../utils/logger';

interface TicketFilters {
  status?: TicketStatus;
  priority?: TicketPriority;
}

export const create = async (data: {
  title: string;
  description: string;
  priority: TicketPriority;
  category: TicketCategory;
  requesterName: string;
}) => {
  const ticket = await prisma.ticket.create({
    data: {
      ...data,
      status: TicketStatus.OPEN,
    },
  });
  logger.info({ ticketId: ticket.id, title: ticket.title }, 'Ticket created');
  return ticket;
};

export const getAll = async (filters: TicketFilters) => {
  const where: Prisma.TicketWhereInput = {};

  if (filters.status) {
    where.status = filters.status;
  }
  if (filters.priority) {
    where.priority = filters.priority;
  }

  return await prisma.ticket.findMany({
    where,
    include: {
      assignedAgent: true,
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getById = async (id: string) => {
  return await prisma.ticket.findUnique({
    where: { id },
    include: {
      assignedAgent: true,
      comments: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });
};

export const updateStatus = async (id: string, status: TicketStatus) => {
  const ticket = await prisma.ticket.update({
    where: { id },
    data: { status },
    include: {
      assignedAgent: true,
      comments: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  logger.info({ ticketId: id, status }, 'Ticket status updated');
  return ticket;
};

export const assignAgent = async (id: string, agentId: string | null) => {
  const ticket = await prisma.ticket.update({
    where: { id },
    data: { assignedAgentId: agentId },
    include: {
      assignedAgent: true,
      comments: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  logger.info({ ticketId: id, agentId }, 'Ticket agent assigned');
  return ticket;
};
