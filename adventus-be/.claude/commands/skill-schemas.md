# Skill: Writing Validation Schemas

## When to Use
When defining request body validation for a new or existing endpoint.

## File Location
`src/schemas/{domain}.schema.ts` (camelCase + `.schema.ts`)

## Validation Library
**Joi 17** is used for all request validation schemas. Zod is reserved for config validation only.

## Template

```typescript
import Joi from 'joi';
import { WidgetStatus } from '@prisma/client';

export const createWidgetSchema = Joi.object({
  name: Joi.string().required().min(1).max(200),
  description: Joi.string().required(),
  status: Joi.string().valid(...Object.values(WidgetStatus)).required(),
  creatorId: Joi.string().uuid().required(), // UUID primary key
  tags: Joi.array().items(Joi.string()).optional(),
});

export const updateWidgetSchema = Joi.object({
  name: Joi.string().min(1).max(200).optional(),
  description: Joi.string().optional(),
  status: Joi.string().valid(...Object.values(WidgetStatus)).optional(),
  tags: Joi.array().items(Joi.string()).optional(),
});
```

## Conventions

### Naming
- File: `{domain}.schema.ts` (e.g., `order.schema.ts`, `lead.schema.ts`)
- Create schema: `create{Domain}Schema`
- Update schema: `update{Domain}Schema`
- Special-purpose schemas: descriptive name (e.g., `forwardOrderSchema`, `testEmailSchema`)

### Common Field Patterns

```typescript
// UUID (primary key / foreign key)
Joi.string().uuid()

// Email
Joi.string().email().required()

// Enum values (import from @prisma/client)
import { OrderStatus } from '@prisma/client';
Joi.string().valid(...Object.values(OrderStatus))

// Currency code
Joi.string().length(3)

// Positive number
Joi.number().positive()

// Integer with min
Joi.number().integer().min(1)

// Optional with default
Joi.number().integer().min(1).optional().default(1)

// Allow empty string
Joi.string().optional().allow('')

// Nested object
Joi.object({
  key: Joi.string().optional(),
  url: Joi.string().uri().optional(),
})

// Array with min items
Joi.array().items(Joi.object({ ... })).min(1).required()

// Custom validation
Joi.object({ ... }).custom((value, helpers) => {
  if (someCondition) {
    return helpers.error('any.invalid', { message: 'Error description' });
  }
  return value;
})

// Alternatives
Joi.alternatives().try(
  Joi.string(),
  Joi.object({ ... }),
  Joi.allow(null, ''),
)
```

### Usage in Routes

```typescript
import { validateBody } from '../middlewares/validation';
import { createWidgetSchema } from '../schemas/widget.schema';

router.post('/', sanitizeInput, validateBody(createWidgetSchema), controller.createWidget);
```

### Validation Behavior
- `abortEarly: false` is set in the validation middleware (returns all errors, not just the first)
- Validation errors return: `{ errors: ['message1', 'message2'] }`
- HTTP status: 400

### Schema Design Rules
- Create schemas: most fields `.required()`
- Update schemas: most fields `.optional()` (partial updates)
- Server-computed fields (e.g., `totalAmount`): mark `.optional()` with comment
- System fields (`createdAt`, `updatedAt`): omit from validation schemas entirely

### ID Validation

> **Use `Joi.string().uuid()` for all ID fields.** This project uses UUID primary keys, not MongoDB ObjectIds.

```typescript
// CORRECT — UUID validation
creatorId: Joi.string().uuid().required()

// WRONG — MongoDB ObjectId pattern (do NOT use)
// creatorId: Joi.string().hex().length(24).required()
```

### Enum Value Sync (CRITICAL)

> **Joi enum values MUST exactly match Prisma enum values.** Mismatches cause silent validation failures — the request will be rejected with a generic error and no clear indication that the enum value is wrong.

```typescript
// In the Prisma schema (prisma/schema.prisma):
// enum WidgetStatus {
//   ACTIVE
//   INACTIVE
//   ARCHIVED
// }

// In the Joi schema (src/schemas/widget.schema.ts):
// CORRECT — import from @prisma/client and spread
import { WidgetStatus } from '@prisma/client';
status: Joi.string().valid(...Object.values(WidgetStatus))

// ALSO CORRECT — hardcoded values matching Prisma enum
status: Joi.string().valid('ACTIVE', 'INACTIVE', 'ARCHIVED')

// WRONG — wrong casing
status: Joi.string().valid('active', 'inactive', 'archived')
```

**Best practice:** Import the enum from `@prisma/client` and use `Object.values()` to guarantee sync:
```typescript
import { WidgetStatus } from '@prisma/client';
status: Joi.string().valid(...Object.values(WidgetStatus))
```
