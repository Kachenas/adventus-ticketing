import { Router } from 'express';
import * as ticketController from './controller';
import * as commentController from '../comment/controller';
import { validateBody } from '../../middlewares/validation';
import { validateQuery } from '../../middlewares/validateQuery';
import { sanitizeInput } from '../../middlewares/security';
import { createTicketSchema, updateStatusSchema, assignAgentSchema, ticketQuerySchema } from './schema';
import { createCommentSchema } from '../comment/schema';

const router = Router();

router.get('/', validateQuery(ticketQuerySchema), ticketController.getTickets);
router.get('/:id', ticketController.getTicketById);
router.post(
  '/',
  sanitizeInput,
  validateBody(createTicketSchema),
  ticketController.createTicket,
);
router.patch(
  '/:id/status',
  sanitizeInput,
  validateBody(updateStatusSchema),
  ticketController.updateTicketStatus,
);
router.patch(
  '/:id/assign',
  sanitizeInput,
  validateBody(assignAgentSchema),
  ticketController.assignTicketAgent,
);
router.post(
  '/:id/comments',
  sanitizeInput,
  validateBody(createCommentSchema),
  commentController.createComment,
);

export default router;
