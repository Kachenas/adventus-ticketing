# Skill: Working with Prisma Schema & Migrations

## When to Use
When adding a new database model, modifying an existing one, defining relations, creating indexes, or running migrations.

## File Location
`prisma/schema.prisma` (single source of truth for ALL models)

## Template: Adding a New Model

```prisma
// prisma/schema.prisma

enum WidgetStatus {
  ACTIVE
  INACTIVE
  ARCHIVED
}

model Widget {
  id          String       @id @default(uuid())
  name        String
  description String
  status      WidgetStatus @default(ACTIVE)
  tags        String[]
  creatorId   String
  creator     User         @relation(fields: [creatorId], references: [id])
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  @@index([creatorId])
  @@index([status, createdAt])
  @@map("widgets")
}
```

## Conventions

### Model Naming
- Model names: `PascalCase` singular (e.g., `Widget`, `Order`, `User`)
- Table mapping: `@@map("plural_snake_case")` (e.g., `@@map("widgets")`, `@@map("financial_goals")`)
- Field names: `camelCase` (e.g., `creatorId`, `createdAt`)
- Enum names: `PascalCase` (e.g., `WidgetStatus`, `OrderStatus`)
- Enum values: `UPPER_SNAKE_CASE` (e.g., `ACTIVE`, `IN_PROGRESS`)

### ID Fields
- Always use UUID: `id String @id @default(uuid())`
- Never use auto-increment integers for primary keys

### Timestamps
- Always include both:
  ```prisma
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  ```

### Relations

**One-to-Many:**
```prisma
model User {
  id      String   @id @default(uuid())
  orders  Order[]
  @@map("users")
}

model Order {
  id      String @id @default(uuid())
  userId  String
  user    User   @relation(fields: [userId], references: [id])
  @@index([userId])
  @@map("orders")
}
```

**Many-to-Many (implicit):**
```prisma
model Post {
  id    String @id @default(uuid())
  tags  Tag[]
  @@map("posts")
}

model Tag {
  id    String @id @default(uuid())
  posts Post[]
  @@map("tags")
}
```

**Many-to-Many (explicit join table):**
```prisma
model Post {
  id       String    @id @default(uuid())
  postTags PostTag[]
  @@map("posts")
}

model Tag {
  id       String    @id @default(uuid())
  postTags PostTag[]
  @@map("tags")
}

model PostTag {
  postId String
  tagId  String
  post   Post   @relation(fields: [postId], references: [id])
  tag    Tag    @relation(fields: [tagId], references: [id])

  @@id([postId, tagId])
  @@map("post_tags")
}
```

### Indexes
- Always index foreign key fields: `@@index([userId])`
- Compound indexes for common query patterns: `@@index([status, createdAt])`
- Unique constraints: `@@unique([email])` or `@unique` on the field

### Unique Constraints

```prisma
model User {
  id    String @id @default(uuid())
  email String @unique
  @@map("users")
}

// Compound unique
model OrderItem {
  id       String @id @default(uuid())
  orderId  String
  productId String

  @@unique([orderId, productId])
  @@map("order_items")
}
```

### Optional Fields & Defaults

```prisma
model Widget {
  description String?              // nullable
  status      WidgetStatus @default(ACTIVE)  // default enum value
  count       Int          @default(0)       // default number
  isPublished Boolean      @default(false)   // default boolean
  metadata    Json?                // nullable JSON field
}
```

### File Metadata
Store file metadata as a JSON field:
```prisma
model Product {
  id         String @id @default(uuid())
  coverImage Json?  // { key: string, url: string, type: string }
  @@map("products")
}
```

## Workflow: Adding a New Model

### 1. Edit `prisma/schema.prisma`
Add the new model with fields, relations, indexes, and `@@map()`.

### 2. Generate migration
```bash
npx prisma migrate dev --name add_widgets
```
This creates a migration file in `prisma/migrations/`, applies it to the database, and regenerates the Prisma Client.

### 3. Use in services
```typescript
import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const create = async (data: Prisma.WidgetCreateInput) => {
  return await prisma.widget.create({ data });
};
```

> **No model registration step.** Unlike Mongoose, Prisma does not require adding models to a registry array. The schema is the single source of truth.

## Migration Commands

| Command | Purpose |
|---------|---------|
| `npx prisma migrate dev --name <name>` | Create and apply a migration (development) |
| `npx prisma migrate deploy` | Apply pending migrations (production/CI) |
| `npx prisma migrate reset` | Drop database, re-apply all migrations, run seed |
| `npx prisma db push` | Push schema changes without creating migration (prototyping only) |
| `npx prisma generate` | Regenerate Prisma Client (after schema changes) |
| `npx prisma studio` | Open visual database browser |

## Seeding

Create `prisma/seed.ts`:

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.widget.createMany({
    data: [
      { name: 'Widget A', description: 'First widget', status: 'ACTIVE' },
      { name: 'Widget B', description: 'Second widget', status: 'INACTIVE' },
    ],
  });

  console.log('Seed data created');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Add to `package.json`:
```json
{
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
}
```

Run: `npx prisma db seed`

## Common Prisma Error Codes

| Code | Meaning | How to Handle |
|------|---------|---------------|
| `P2002` | Unique constraint violation | Return 409 — resource already exists |
| `P2025` | Record not found (update/delete) | Return 404 — resource not found |
| `P2003` | Foreign key constraint failure | Return 400 — referenced resource doesn't exist |
| `P2014` | Required relation violation | Return 400 — violates relation requirement |
| `P2021` | Table does not exist | Run `npx prisma migrate dev` |
| `P2022` | Column does not exist | Run `npx prisma migrate dev` |

## Prisma Client Singleton

The Prisma Client is instantiated once in `src/db/prisma.ts` and imported everywhere:

```typescript
// src/db/prisma.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export { prisma };
```

> **NEVER instantiate PrismaClient in service files.** Always import from `src/db/prisma.ts`.
