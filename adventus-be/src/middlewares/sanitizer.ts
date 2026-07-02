import { Request, Response, NextFunction } from 'express';
import sanitizeHtml from 'sanitize-html';

// Standalone sanitizer middleware for use in route chains.
// Strips HTML tags from all string fields in req.body and req.params
// to prevent stored XSS attacks.
export const sanitizeInput = (req: Request, _res: Response, next: NextFunction) => {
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
  if (req.params) sanitize(req.params);
  next();
};
