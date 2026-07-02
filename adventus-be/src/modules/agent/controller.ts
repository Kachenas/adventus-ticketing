import { Request, Response } from 'express';
import * as agentService from './service';

export const getAgents = async (_req: Request, res: Response) => {
  try {
    const agents = await agentService.getAll();
    res.json(agents);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : 'Unknown error',
      errors: [],
    });
  }
};
