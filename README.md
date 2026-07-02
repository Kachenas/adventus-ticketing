# Adventus - Internal Ticketing System MVP

A production-quality internal ticketing system built with Express 5 (backend) and Vue 3 (frontend).

## Architecture

```
┌─────────────┐     HTTP/JSON     ┌──────────────────────────────────────────┐
│   Vue 3 +   │ ◄──────────────►  │  Express 5                               │
│   Vite      │                   │                                          │
│             │                   │  Routes ─► Controllers ─► Services       │
│  Components │                   │    │                          │           │
│  Composables│                   │  Middleware                 Prisma ORM   │
│  Stores     │                   │  (Helmet, CORS,              │           │
│  Services   │                   │   Rate Limit,              PostgreSQL    │
│             │                   │   Validation)                            │
└─────────────┘                   └──────────────────────────────────────────┘
```

## Folder Structure

### Backend (`adventus-be/`)

```
src/
├── app.ts                    # Express app setup
├── server.ts                 # HTTP server + startup
├── config/                   # Zod-validated env config
├── db/prisma.ts              # Prisma singleton
├── middlewares/
│   ├── security.ts           # Helmet, CORS, rate limit, sanitizer
│   ├── validation.ts         # Joi body validation
│   ├── validateQuery.ts      # Joi query validation
│   └── errorHandler.ts       # Global error handler
├── modules/
│   ├── ticket/               # Ticket CRUD + status + assignment
│   ├── agent/                # Agent list
│   └── comment/              # Comment creation
├── routes/index.ts           # Route aggregator
└── utils/                    # Logger, error utils
prisma/
├── schema.prisma             # Database models
├── seed.ts                   # Agent seed data
└── migrations/               # SQL migrations
```

### Frontend (`adventus-fe/`)

```
src/
├── components/
│   ├── ui/                   # Badge, Button, Input, Select, etc.
│   └── domains/              # TicketCard, TicketForm, CommentList, etc.
├── composables/              # useTicket, useAgent, useComment, useApi
├── constants/enums.ts        # Priority, Category, Status + labels/colors
├── layouts/MainLayout.vue    # Navigation + Toaster
├── schemas/                  # Zod validation schemas
├── services/                 # API service functions
├── stores/                   # Pinia stores (ticket, agent)
├── types/                    # TypeScript interfaces
├── views/                    # TicketList, TicketCreate, TicketDetail
└── router/index.ts           # Route definitions
```

## Setup

### Prerequisites

- Node.js >= 24
- Docker (for PostgreSQL)
- npm

### 1. Start Database

```bash
cd adventus-be
docker compose up db -d
```

### 2. Backend

```bash
cd adventus-be
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev                   # http://localhost:4000
```

### 3. Frontend

```bash
cd adventus-fe
npm install
npm run dev                   # http://localhost:5173
```

## Environment Variables

### Backend (`adventus-be/.env`)

| Variable       | Default                                              | Description        |
|----------------|------------------------------------------------------|--------------------|
| `APP_ENV`      | `development`                                        | Environment name   |
| `PORT`         | `4000`                                               | Server port        |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/app`   | PostgreSQL URL     |
| `FRONT_URL`    | `http://localhost:5173`                               | CORS allowed origin|
| `LOG_LEVEL`    | `info`                                               | Pino log level     |

### Frontend (`adventus-fe/.env`)

| Variable             | Default                        | Description    |
|----------------------|--------------------------------|----------------|
| `VITE_API_BASE_URL`  | `http://localhost:4000/api`    | API base URL   |

## API Endpoints

| Method | Endpoint                      | Description                   |
|--------|-------------------------------|-------------------------------|
| GET    | `/api/health`                 | Health check                  |
| POST   | `/api/tickets`                | Create a ticket               |
| GET    | `/api/tickets`                | List tickets (filterable)     |
| GET    | `/api/tickets/:id`            | Get ticket detail             |
| PATCH  | `/api/tickets/:id/status`     | Update ticket status          |
| PATCH  | `/api/tickets/:id/assign`     | Assign/unassign agent         |
| POST   | `/api/tickets/:id/comments`   | Add comment to ticket         |
| GET    | `/api/agents`                 | List all agents               |

### Query Filters (GET /api/tickets)

| Param      | Values                         |
|------------|--------------------------------|
| `status`   | `OPEN`, `IN_PROGRESS`, `RESOLVED` |
| `priority` | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |

Filters use AND logic. Results are ordered newest first.

### Error Response Format

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["Title is required", "Priority is required"]
}
```

## Testing

### Backend

```bash
cd adventus-be
npm test
```

18 integration tests covering tickets, agents, and comments.

### Frontend

```bash
cd adventus-fe
npm test
```

5 component tests for the TicketForm component.

## Seeded Data

The database is seeded with 4 support agents:

- Alice
- Bob
- Charlie
- Diana

## Assumptions

- No authentication/authorization (internal tool)
- No pagination (MVP scope)
- No ticket editing or deletion
- No comment editing or deletion
- No file uploads or email notifications
- No real-time updates (refresh to see changes)
- Agents are pre-seeded, not created via UI

## Future Improvements

- Authentication and role-based access
- Pagination and full-text search
- Real-time updates via Socket.IO
- Email notifications on status changes
- File attachments
- Ticket editing and deletion
- SLA tracking and analytics dashboard
