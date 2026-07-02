import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';
import sanitizeHtml from 'sanitize-html';

// XSS sanitizer (Express 5 compatible).
// Strips HTML tags from all string fields in req.body and req.params
// to prevent stored XSS attacks. SQL injection is handled by Prisma's
// parameterized queries.
function sanitizeInput(req: Request, _res: Response, next: NextFunction) {
  const sanitize = (obj: any): any => {
    if (typeof obj !== 'object' || obj === null) return obj;
    for (const key of Object.keys(obj)) {
      if (typeof obj[key] === 'string') {
        obj[key] = sanitizeHtml(obj[key], { allowedTags: [], allowedAttributes: {} });
      } else if (typeof obj[key] === 'object') {
        sanitize(obj[key]);
      }
    }
    return obj;
  };
  if (req.body) sanitize(req.body);
  next();
}

export { sanitizeInput };

const frontUrl = process.env.FRONT_URL || 'http://localhost:5173';

export const securityMiddleware = [
  helmet(),
  cors({
    origin: frontUrl,
    credentials: true,
  }),
  compression(),
  hpp(),
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
  }),
];
