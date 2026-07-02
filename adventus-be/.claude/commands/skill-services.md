# Skill: Writing Services

## When to Use
When adding business logic or database operations for a domain resource.

## File Location
`src/services/{Domain}Service.ts` (PascalCase)

## Template

```typescript
import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const create = async (data: Prisma.WidgetCreateInput) => {
  return await prisma.widget.create({ data });
};

export const getAll = async () => {
  return await prisma.widget.findMany();
};

export const getById = async (id: string) => {
  return await prisma.widget.findUnique({ where: { id } });
};

export const update = async (id: string, data: Prisma.WidgetUpdateInput) => {
  return await prisma.widget.update({ where: { id }, data });
};

export const remove = async (id: string) => {
  return await prisma.widget.delete({ where: { id } });
};
```

## Conventions

### Exports
- Named function exports (not class instances)
- Standard CRUD names: `create`, `getAll`, `getById`, `update`, `remove`
- Additional domain-specific functions as needed (e.g., `updateOrderStatusAsAdmin`)

### Database Queries — Prisma Client Methods

> **Prisma uses parameterized queries internally — SQL injection is prevented automatically. No need for manual query sanitization.**

- **List all:** `prisma.widget.findMany()`
- **List with filter:** `prisma.widget.findMany({ where: { status: 'ACTIVE' } })`
- **List with sorting:** `prisma.widget.findMany({ orderBy: { createdAt: 'desc' } })`
- **List with pagination:** `prisma.widget.findMany({ skip: 0, take: 20 })`
- **Get by ID:** `prisma.widget.findUnique({ where: { id } })`
- **Get by unique field:** `prisma.widget.findUnique({ where: { email } })`
- **Get first match:** `prisma.widget.findFirst({ where: { status: 'ACTIVE' } })`
- **Create:** `prisma.widget.create({ data })`
- **Update:** `prisma.widget.update({ where: { id }, data })`
- **Upsert:** `prisma.widget.upsert({ where: { email }, create: data, update: data })`
- **Delete:** `prisma.widget.delete({ where: { id } })`
- **Count:** `prisma.widget.count({ where: { status: 'ACTIVE' } })`

### Including Relations

```typescript
// Include related records
export const getById = async (id: string) => {
  return await prisma.widget.findUnique({
    where: { id },
    include: { creator: true, tags: true },
  });
};

// Select specific fields
export const getAll = async () => {
  return await prisma.widget.findMany({
    select: { id: true, name: true, status: true },
  });
};
```

### Type Safety — Use Prisma Generated Types

> **Do NOT create manual interfaces for model data.** Prisma generates all types from `schema.prisma`. Import them from `@prisma/client`.

```typescript
import type { Widget, Prisma } from '@prisma/client';

// Input types (for create/update)
type CreateInput = Prisma.WidgetCreateInput;
type UpdateInput = Prisma.WidgetUpdateInput;

// Output type (query result)
type WidgetResult = Widget;

// With relations
type WidgetWithCreator = Prisma.WidgetGetPayload<{
  include: { creator: true };
}>;
```

### Transactions

```typescript
export const transferOwnership = async (widgetId: string, newOwnerId: string) => {
  return await prisma.$transaction(async (tx) => {
    const widget = await tx.widget.update({
      where: { id: widgetId },
      data: { creatorId: newOwnerId },
    });

    await tx.auditLog.create({
      data: {
        action: 'TRANSFER',
        resourceId: widgetId,
        userId: newOwnerId,
      },
    });

    return widget;
  });
};
```

### Business Logic
- All validation of business rules happens here (not in controllers)
- Throw `new Error('descriptive message')` for business rule violations
- Services can call other services when cross-domain logic is needed
- Handle idempotency checks where applicable (e.g., `idempotencyKey` lookups)

### Prisma Error Handling in Services

```typescript
import { Prisma } from '@prisma/client';

export const create = async (data: Prisma.WidgetCreateInput) => {
  try {
    return await prisma.widget.create({ data });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2002') {
        throw new Error('Widget with that name already exists');
      }
    }
    throw err;
  }
};
```

### Common Prisma Error Codes

| Code | Meaning | Typical Response |
|------|---------|-----------------|
| `P2002` | Unique constraint violation | 409 Conflict |
| `P2025` | Record not found (update/delete on missing row) | 404 Not Found |
| `P2003` | Foreign key constraint failure | 400 Bad Request |
| `P2014` | Required relation violation | 400 Bad Request |

### File Upload Handling
When a service needs to handle uploaded files:

```typescript
import { uploadSingleFile } from '../services/UploadService';

export const create = async (data: Prisma.WidgetCreateInput & { file?: Express.Multer.File }) => {
  if (data.file) {
    const uploadedFile = await uploadSingleFile(data.file);
    data.coverImage = uploadedFile;
  }
  const { file, ...widgetData } = data;
  return await prisma.widget.create({ data: widgetData });
};
```

### Cross-Service Calls
```typescript
import { calculateOrderPricing } from './PricingService';

export const create = async (orderData: Prisma.OrderCreateInput) => {
  const pricingResult = await calculateOrderPricing(orderData.items, orderData.promoCode);
  // Use pricingResult in order creation
};
```

### Error Patterns
- `throw new Error('Email is already registered')` — business rule
- `throw new Error('Invalid credentials')` — auth failure
- `throw new Error('Invalid or expired token')` — token validation
- Let Prisma errors propagate to the controller for code-specific handling
