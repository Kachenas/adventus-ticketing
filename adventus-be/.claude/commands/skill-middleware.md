# Skill: Creating Middleware

## When to Use
When adding authentication guards, input processing, logging, or request transformation.

## File Location
`src/middlewares/{name}.ts` (camelCase)

## Existing Middleware Reference

| Middleware | File | Purpose |
|---|---|---|
| `authenticate` | `auth.ts` | JWT verification, loads `req.user` |
| `requireAdmin` | `auth.ts` | Role check: admin only |
| `requireAdminOrPartner` | `auth.ts` | Role check: admin or partner |
| `validateBody(schema)` | `validation.ts` | Joi schema validation factory |
| `sanitizeInput` | `sanitizer.ts` | sanitize-html on string body fields |
| `parseJsonFields()` | `parseJsonFields.ts` | Parse JSON strings in multipart form data |
| `uploadImage(field)` | `upload.ts` | Multer single image upload |
| `uploadSingleFile` | `upload.ts` | Multer single file (image/pdf/video) |
| `uploadMultipleFiles` | `upload.ts` | Multer multi-file upload |
| `uploadProductFiles` | `upload.ts` | Multer fields: coverImage + uploadedFile |
| `auditLogger()` | `auditLog.ts` | Audit trail for admin/partner requests |
| `applySecurity(app)` | `security.ts` | Helmet + CORS + compression + rate limit |

## Template: Guard Middleware

```typescript
import { Request, Response, NextFunction } from 'express';

export const requireVerified = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  if (!req.user.isActivated) {
    res.status(403).json({ message: 'Email verification required' });
    return;
  }

  next();
};
```

## Template: Factory Middleware

```typescript
import { Request, Response, NextFunction } from 'express';

export const rateLimit = (maxRequests: number, windowMs: number) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    // implementation
    next();
  };
};
```

## Template: Validation Middleware (Joi)

```typescript
import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';

export const validateBody = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({ errors: error.details.map((d) => d.message) });
    }
    next();
  };
};
```

## Conventions

### Signature
- Always type `(req: Request, res: Response, next: NextFunction): Promise<void>` for async middleware
- Use `_req`, `_res` prefix for unused parameters
- Call `next()` to proceed, or send response to terminate chain

### Error Responses
- Return `void` (not the response) from async middleware
- Use `res.status(N).json({ message: '...' })` then `return;`
- Do NOT throw errors; send response directly

### Authentication Pattern
- `authenticate` sets `req.user` and `req.token`
- Role guards (`requireAdmin`) check `req.user.role` after authenticate
- Chain: `authenticate` -> `requireAdmin` -> controller

### Placement in Route Chain
1. File upload (Multer) - must be first for multipart
2. `parseJsonFields()` - after Multer for multipart form data
3. `sanitizeInput` - sanitize strings before validation
4. `validateBody(schema)` - Joi validation
5. Controller handler

### Global vs Per-Route
- Global: Applied in `app.ts` (security, audit logging)
- Section-wide: `router.use(authenticate)` splits public/private routes
- Per-route: Specific middleware in route definition array
