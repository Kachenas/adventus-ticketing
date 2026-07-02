import { Request, Response, NextFunction } from 'express';
import { Prisma } from '../generated/prisma/client';
import { logger } from '../utils/logger';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  logger.error({ err, path: req.path, method: req.method }, 'Unhandled error');

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        res.status(409).json({
          success: false,
          message: 'A record with that value already exists',
          errors: [],
        });
        return;
      case 'P2025':
        res.status(404).json({
          success: false,
          message: 'Record not found',
          errors: [],
        });
        return;
      case 'P2003':
        res.status(400).json({
          success: false,
          message: 'Related record not found',
          errors: [],
        });
        return;
    }
  }

  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error',
    errors: [],
  });
}
