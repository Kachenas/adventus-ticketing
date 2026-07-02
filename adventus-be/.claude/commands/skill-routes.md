# Skill: Adding Routes

## When to Use
When adding a new API endpoint or a new domain resource to the backend.

## Steps

### 1. Create the route file

Create `src/routes/{domain}.ts` (plural, camelCase or kebab-case for multi-word):

```typescript
import { Router } from 'express';
import * as widgetController from '../controllers/WidgetController';
import { validateBody } from '../middlewares/validation';
import { sanitizeInput } from '../middlewares/sanitizer';
import { createWidgetSchema, updateWidgetSchema } from '../schemas/widget.schema';
import { authenticate } from '../middlewares/auth';

const router = Router();

// --- Public routes (if any) ---

// --- Authenticated routes ---
router.use(authenticate);

router.get('/', widgetController.getWidgets);
router.get('/:id', widgetController.getWidgetById);
router.post(
  '/',
  sanitizeInput,
  validateBody(createWidgetSchema),
  widgetController.createWidget,
);
router.put(
  '/:id',
  sanitizeInput,
  validateBody(updateWidgetSchema),
  widgetController.updateWidget,
);
router.delete('/:id', widgetController.deleteWidget);

export default router;
```

### 2. Register in the central router

Edit `src/routes/index.ts`:

```typescript
import widgetRouter from './widgets';
// ...
router.use('/widgets', widgetRouter);
```

### 3. Middleware chain order for mutation routes

> **CRITICAL: This order is NON-NEGOTIABLE. Violating it will cause silent failures.**

```
uploadImage('field')   // only if file upload — MUST BE FIRST
  -> parseJsonFields() // only if multipart form — MUST be after Multer
  -> sanitizeInput     // sanitize string fields
  -> validateBody(schema)
  -> controller
```

**WHY Multer must be first:** Multer parses the raw `multipart/form-data` stream into `req.file`/`req.files` and `req.body`. If `sanitizeInput` or `validateBody` runs before Multer, `req.body` will be `undefined` and the request will fail.

**For non-file routes:** `sanitizeInput -> validateBody(schema) -> controller`

## Conventions

- Route paths: plural nouns, kebab-case (`/financial-goals`, not `/financialGoals`)
- HTTP methods: GET (list/detail), POST (create), PUT (update), DELETE (remove)
- Use `router.use(authenticate)` to split public vs protected sections
- Admin-only routes: add `requireAdmin` after `authenticate`
- Route parameters: `:id` for UUID lookups
- No versioning prefix (`/api` is the only prefix, set in `app.ts`)

## Don't Forget

After creating a route file, you MUST:
1. **Register it** in `src/routes/index.ts`: `router.use('/widgets', widgetRouter)`
2. **Create the corresponding** controller, service, and Joi schema files
3. **Update `prisma/schema.prisma`** with the new model and run `npx prisma migrate dev` to generate the migration and update the Prisma Client types

## File upload routes

> **WARNING: Multer MUST be the FIRST middleware in the chain. Placing sanitizeInput or validateBody before Multer will silently break the route -- `req.body` and `req.file` will be undefined.**

```typescript
router.post(
  '/',
  uploadImage('paymentProof'),      // 1. Multer FIRST — parses multipart/form-data
  parseJsonFields(),                 // 2. Parse JSON-stringified fields back to objects
  sanitizeInput,                     // 3. Sanitize string body fields
  validateBody(createOrderSchema),   // 4. Joi validation
  orderController.createOrder,       // 5. Controller
);
```

**Common mistake to avoid:**
```typescript
// WRONG — sanitizeInput before uploadImage will cause req.body to be undefined
router.post('/', sanitizeInput, uploadImage('proof'), validateBody(schema), controller);

// CORRECT — Multer always first
router.post('/', uploadImage('proof'), parseJsonFields(), sanitizeInput, validateBody(schema), controller);
```
