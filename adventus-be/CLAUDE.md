# Adventus Backend

## Stack

- **Runtime:** Node.js >= 24, TypeScript 6.0 (CommonJS, ES2022 target)
- **Framework:** Express 5.2
- **Database:** PostgreSQL 17 via Prisma ORM 7.8
- **Infrastructure:** Docker (PostgreSQL 17 + Redis 7)
- **Auth:** JWT (jsonwebtoken) + bcryptjs + AES-256-CBC encryption
- **Validation:** Joi 18 for request schemas (primary), Zod 4 for config validation
- **Logging:** Pino 10 with pino-pretty
- **File Uploads:** Multer (memory storage) -> AWS S3
- **Email:** Nodemailer + AWS SES
- **Real-time:** Socket.IO 4.8
- **Queue:** BullMQ 5 (Redis-backed, currently scaffolded)
- **Caching:** ioredis 5
- **Security:** Helmet 8, CORS, compression, express-rate-limit, hpp, sanitize-html (XSS)

## Folder Structure

```
src/
  app.ts                  # Express app setup (middleware + route mounting)
  server.ts               # HTTP server, Socket.IO, Prisma connect, startup
  config/                 # Zod-validated env config (dev/staging/prod profiles)
    index.ts              # Config selector via APP_ENV
    types.ts              # Zod base schema defining AppConfig
    defineConfig.ts       # Zod safeParse wrapper
    dev.ts / staging.ts / prod.ts
  generated/
    prisma/               # Prisma-generated client (DO NOT EDIT)
  modules/
    example/              # Domain module (one folder per resource)
      controller.ts       # Request handlers (thin: parse input, call service, send response)
      service.ts          # Business logic and database operations via Prisma
      route.ts            # Express.Router() with middleware chain
      schema.ts           # Joi validation schemas
  middlewares/            # Express middleware functions
    auth.ts               # JWT authentication (authenticate, requireAdmin, requireAdminOrPartner)
    validation.ts         # Joi validateBody() middleware factory
    sanitizer.ts          # sanitize-html on all string req.body fields (XSS prevention)
    security.ts           # Helmet + CORS + compression + rate limiting
    errorHandler.ts       # Global error handler (mounted last)
  routes/
    index.ts              # Central router aggregator mounted at /api
  db/
    prisma.ts             # PrismaClient singleton (connect + disconnect)
    redis.ts              # ioredis connection
  sockets/
    socket.ts             # Socket.IO connection handlers
  jobs/
    queue.ts              # BullMQ queue scaffold
  utils/
    logger.ts             # Pino singleton
    errorUtil.ts          # isError() type guard
    asyncHandler.ts       # Async error wrapper
    listRoutes.ts         # Route discovery logging
  types/
    index.ts              # Express augmentation (req.user, req.token)
prisma/
  schema.prisma           # Single source of truth for all database models
  migrations/             # Prisma-generated migration files
  seed.ts                 # Database seed script
prisma.config.ts          # Prisma config (datasource URL from env)
docker-compose.yml        # PostgreSQL 17 + Redis 7 (+ optional app service)
Dockerfile                # Multi-stage build (build + production)
.dockerignore             # Docker build exclusions
```

## Naming Conventions

### Files
- **Module folders:** `modules/{domain}/` containing `controller.ts`, `service.ts`, `route.ts`, `schema.ts`
- **Middlewares:** `camelCase.ts` (e.g., `auth.ts`, `validation.ts`)
- **Utils:** `camelCase.ts` or `camelCaseUtil.ts` (e.g., `errorUtil.ts`)

### Variables & Functions
- Variables: `camelCase`
- Constants: `UPPER_SNAKE_CASE` for env/config values, `camelCase` for module-level
- Functions: verb-first `camelCase` (e.g., `createOrder`, `getById`, `uploadSingleFile`)
- Controller exports: named exports matching HTTP action (`createOrder`, `getOrders`, `updateOrder`, `deleteOrder`)
- Service exports: generic CRUD names (`create`, `getAll`, `getById`, `update`, `remove`)
- Middleware: descriptive verb (`authenticate`, `requireAdmin`, `sanitizeInput`, `validateBody`)

### Prisma / Database
- Model names in schema.prisma: `PascalCase` singular (e.g., `Widget`, `Order`)
- Table mapping: `@@map("plural_snake_case")` (e.g., `@@map("widgets")`)
- Field names: `camelCase` (e.g., `creatorId`, `createdAt`)
- Enum names: `PascalCase` (e.g., `WidgetStatus`, `OrderStatus`)
- Enum values: `UPPER_SNAKE_CASE` (e.g., `ACTIVE`, `IN_PROGRESS`)
- IDs: UUID via `@default(uuid())`

### Routes
- RESTful paths: plural nouns, kebab-case for multi-word (`/orders`, `/financial-goals`)
- Base prefix: `/api` (mounted in `app.ts`)
- Subroutes: `router.use('/orders', orderRouter)` in `routes/index.ts`

## Architecture Pattern

```
HTTP Request -> Route -> [Middleware Chain] -> Controller -> Service -> Prisma Client -> PostgreSQL
```

### Layer Responsibilities

1. **Routes** define HTTP endpoints, attach middleware (auth, validation, upload, sanitize), bind controller functions. Public vs authenticated routes split with `router.use(authenticate)`.
2. **Controllers** are thin: destructure `req.body`/`req.params`, call service methods, send `res.json()` or `res.status(N).json()`. Error handling via try/catch with Prisma error code checks.
3. **Services** contain all business logic and database queries via Prisma Client. Exported as plain functions (not classes). Import `prisma` from `db/prisma.ts`.
4. **Prisma Schema** (`prisma/schema.prisma`) is the single source of truth for all models, relations, indexes, and enums. No per-domain model files.

### Dependency Flow
- Controllers import services via `import * as exampleService from './service'`
- Services import Prisma client: `import { prisma } from '../../db/prisma'`
- Services import types: `import type { Prisma } from '../../generated/prisma/client'`
- Enums imported from: `import { ExampleStatus } from '../../generated/prisma/client'`
- No dependency injection container; direct imports throughout.

### Prisma v7 Import Path & Adapter
Prisma v7 generates the client to `src/generated/prisma/`. All imports use relative paths to this directory.
Prisma v7 requires a **driver adapter** — `PrismaClient` cannot be instantiated without one.

```typescript
// From src/db/prisma.ts — PrismaClient with adapter
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// From src/modules/example/service.ts — types
import type { Prisma } from '../../generated/prisma/client';

// From src/modules/example/schema.ts — enums
import { ExampleStatus } from '../../generated/prisma/client';
```

## Error Handling

- Controllers wrap service calls in `try/catch`
- Error responses: `{ message: string }` or `{ errors: string[] }` (validation)
- `isError()` type guard from `utils/errorUtil.ts` for unknown catch values
- Pattern: `err instanceof Error ? err.message : 'Unknown error'`
- Prisma errors: check `err instanceof Prisma.PrismaClientKnownRequestError` then switch on `err.code`
  - `P2002` -> 409 Conflict (unique constraint violation)
  - `P2025` -> 404 Not Found (record not found on update/delete)
  - `P2003` -> 400 Bad Request (foreign key constraint failure)
- Services throw `new Error('...')` for business rule violations
- HTTP status codes: 400 (bad request/validation), 401 (auth required), 403 (forbidden), 404 (not found), 409 (conflict), 500 (server error)

## Response Format

- **Success:** Direct data: `res.json(data)` or `res.status(201).json(data)`
- **Success message:** `res.json({ message: '...' })`
- **Error:** `res.status(N).json({ message: '...' })`
- **Validation error:** `res.status(400).json({ errors: ['...', '...'] })`
- No wrapper envelope (no `{ success: true, data: ... }` pattern)

## Validation

- **Request validation:** Joi schemas in module `schema.ts` files
- **Middleware:** `validateBody(schema)` in routes before controller
- Validation runs with `{ abortEarly: false }` to return all errors
- Config validation uses Zod (`src/config/types.ts`) — import from `zod/v4`

## Authentication & Authorization

- JWT Bearer token in `Authorization` header
- `authenticate` middleware: verifies token, loads user, checks banned/locked
- `requireAdmin` / `requireAdminOrPartner`: role-based access after `authenticate`
- Routes split into public and authenticated sections using `router.use(authenticate)`
- `req.user` and `req.token` augmented on Express Request type

## Middleware Chain Order (for mutation routes)

```
uploadImage('field') -> parseJsonFields() -> sanitizeInput -> validateBody(schema) -> controller
```

## Prisma Patterns

- **All models defined in `prisma/schema.prisma`** — no per-domain model files
- **IDs:** UUID via `@default(uuid())`
- **Timestamps:** `createdAt DateTime @default(now())` + `updatedAt DateTime @updatedAt`
- **Read queries:** `prisma.widget.findMany()`, `prisma.widget.findUnique({ where: { id } })`
- **Creates:** `prisma.widget.create({ data })`
- **Updates:** `prisma.widget.update({ where: { id }, data })`
- **Deletes:** `prisma.widget.delete({ where: { id } })`
- **Relations:** `include: { creator: true }` to load related records
- **Types:** Import from generated client — `Prisma.WidgetCreateInput`, `Prisma.WidgetUpdateInput`, `Widget`
- **Enums:** Defined in schema.prisma, imported from generated client in TypeScript
- **Transactions:** `prisma.$transaction(async (tx) => { ... })`
- **No `.lean().exec()`** — Prisma always returns plain objects
- **SQL injection prevention** — Prisma uses parameterized queries automatically

## Configuration

- Environment selected via `APP_ENV` env var (`development` | `staging` | `production`)
- All config validated through Zod schema at startup (`defineConfig`)
- Access config via `import { appConfig } from './config'` (or relative path)
- `DATABASE_URL` format: `postgresql://user:pass@host:5432/dbname`
  - Local/Docker dev: `postgresql://postgres:postgres@localhost:5432/app`
  - Docker Compose (app service): `postgresql://postgres:postgres@db:5432/app`

## Docker

- **Dev mode (recommended):** `docker compose up db redis -d` then `npm run dev` on host
- **Full-stack mode:** `docker compose --profile full-stack up --build` runs app + db + redis
- PostgreSQL 17 on port 5432, Redis 7 on port 6379
- Data persisted via Docker volumes (`pgdata`, `redisdata`)

## Scripts

- `npm run dev` — nodemon with ts-node
- `npm run build` — TypeScript compile
- `npm run start` — run compiled output
- `npm run lint` / `npm run format`
- `npm run db:migrate` — `npx prisma migrate dev`
- `npm run db:studio` — `npx prisma studio`
- `npm run db:generate` — `npx prisma generate`
- `npm run db:seed` — `npx prisma db seed`
- `npm run docker:up` — `docker compose up db redis -d`
- `npm run docker:down` — `docker compose down`
- `npm run docker:build` — `docker compose --profile full-stack build`

## Key Patterns to Follow

1. One module folder per domain containing route, controller, service, and schema files
2. All database models in `prisma/schema.prisma` (no per-domain model files)
3. One Joi schema file per domain in the module folder
4. Services use Prisma Client methods — types imported from `../../generated/prisma/client`
5. Enums defined in `prisma/schema.prisma`, imported from generated client in TypeScript code
6. Middleware applied per-route or via `router.use()` for section-wide auth
7. File uploads: Multer memory storage -> S3 via `UploadService`
8. Migrations are explicit via `npx prisma migrate dev` (no auto-migration on startup)
9. Prisma Client singleton from `src/db/prisma.ts` — never instantiate elsewhere
