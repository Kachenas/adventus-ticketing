import { Router } from 'express';
import ticketRouter from '../modules/ticket/route';
import agentRouter from '../modules/agent/route';

const router = Router();

router.use('/tickets', ticketRouter);
router.use('/agents', agentRouter);

export default router;
