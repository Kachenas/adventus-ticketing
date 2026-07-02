# Skill: Writing Controllers

## When to Use
When adding request handlers for a new or existing domain resource.

## File Location
`src/controllers/{Domain}Controller.ts` (PascalCase)

## Template

```typescript
import { Request, Response } from 'express';
import * as widgetService from '../services/WidgetService';
import { isError } from '../utils/errorUtil';
import { Prisma } from '@prisma/client';

export const createWidget = async (req: Request, res: Response) => {
  try {
    const widget = await widgetService.create(req.body);
    res.status(201).json(widget);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      res.status(409).json({ message: 'Widget with that value already exists' });
    } else {
      res.status(400).json({ message: err instanceof Error ? err.message : 'Unknown error' });
    }
  }
};

export const getWidgets = async (_req: Request, res: Response) => {
  try {
    const widgets = await widgetService.getAll();
    res.json(widgets);
  } catch (err) {
    if (isError(err)) {
      res.status(500).json({ message: err.message });
    } else {
      res.status(500).json({ message: 'Unknown error' });
    }
  }
};

export const getWidgetById = async (req: Request, res: Response) => {
  try {
    const widget = await widgetService.getById(req.params.id as string);
    if (!widget) return res.status(404).json({ message: 'Widget not found' });
    res.json(widget);
  } catch (err) {
    if (isError(err)) {
      res.status(400).json({ message: err.message });
    } else {
      res.status(400).json({ message: 'Unknown error' });
    }
  }
};

export const updateWidget = async (req: Request, res: Response) => {
  try {
    const widget = await widgetService.update(req.params.id as string, req.body);
    res.json(widget);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
      res.status(404).json({ message: 'Widget not found' });
    } else {
      res.status(400).json({ message: err instanceof Error ? err.message : 'Unknown error' });
    }
  }
};

export const deleteWidget = async (req: Request, res: Response) => {
  try {
    await widgetService.remove(req.params.id as string);
    res.json({ message: 'Widget deleted' });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
      res.status(404).json({ message: 'Widget not found' });
    } else if (isError(err)) {
      res.status(400).json({ message: err.message });
    } else {
      res.status(400).json({ message: 'Unknown error' });
    }
  }
};
```

## Conventions

### Exports
- Named function exports (not default export, not class)
- Function names match the action: `createWidget`, `getWidgets`, `getWidgetById`, `updateWidget`, `deleteWidget`

### Error Handling
- Wrap every handler body in `try/catch`
- Use `isError(err)` type guard from `utils/errorUtil` or `err instanceof Error`
- Handle Prisma-specific errors using `Prisma.PrismaClientKnownRequestError`:
  - `P2002` — Unique constraint violation → 409 Conflict
  - `P2025` — Record not found (update/delete) → 404 Not Found
  - `P2003` — Foreign key constraint failure → 400 Bad Request
- Return `{ message: string }` on error
- Status codes: 201 (created), 400 (bad request/validation), 401 (unauth), 403 (forbidden), 404 (not found), 409 (conflict), 500 (server error)

### Response Format
- Success: `res.json(data)` or `res.status(201).json(data)`
- Success message: `res.json({ message: '...' })`
- Not found: `res.status(404).json({ message: 'X not found' })`
- Error: `res.status(N).json({ message: '...' })`
- Validation error: `res.status(400).json({ errors: ['...', '...'] })`

> **NEVER use a response envelope.** Do NOT wrap responses in `{ success: true, data: ... }` or `{ status: 'ok', result: ... }`. Return data directly.

### Request Data
- Body: `req.body` (parsed by express.json or multer)
- Params: `req.params.id` (cast with `as string` in Express 5)
- Query: `req.query`
- User: `req.user` (set by auth middleware)
- File: `req.file` (set by multer middleware)

### Controller Responsibility
- Controllers are THIN: extract input, call service, format response
- NO business logic in controllers
- NO direct database calls in controllers
- Validation is handled by Joi middleware before the controller runs

### Prisma Error Handling Pattern

```typescript
import { Prisma } from '@prisma/client';

// In catch blocks, check for Prisma-specific errors:
if (err instanceof Prisma.PrismaClientKnownRequestError) {
  switch (err.code) {
    case 'P2002': // Unique constraint violation
      res.status(409).json({ message: 'Resource already exists' });
      return;
    case 'P2025': // Record not found
      res.status(404).json({ message: 'Resource not found' });
      return;
    case 'P2003': // Foreign key constraint failure
      res.status(400).json({ message: 'Referenced resource does not exist' });
      return;
  }
}
```
