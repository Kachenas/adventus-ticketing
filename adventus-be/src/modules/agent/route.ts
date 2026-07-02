import { Router } from 'express';
import * as agentController from './controller';

const router = Router();

router.get('/', agentController.getAgents);

export default router;
