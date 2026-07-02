import { prisma } from '../../db/prisma';
import { logger } from '../../utils/logger';

export const create = async (ticketId: string, data: { author: string; message: string }) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) {
    return null;
  }

  const comment = await prisma.comment.create({
    data: {
      ticketId,
      author: data.author,
      message: data.message,
    },
  });
  logger.info({ commentId: comment.id, ticketId }, 'Comment added to ticket');
  return comment;
};
