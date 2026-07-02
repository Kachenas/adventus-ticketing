import { Request, Response } from 'express';
import * as commentService from './service';

export const createComment = async (req: Request, res: Response) => {
  try {
    const comment = await commentService.create(req.params.id as string, req.body);
    if (!comment) {
      res.status(404).json({ success: false, message: 'Ticket not found', errors: [] });
      return;
    }
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : 'Unknown error',
      errors: [],
    });
  }
};
