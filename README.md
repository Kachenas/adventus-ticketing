# Adventus - Internal Ticketing System

A production-quality internal ticketing system for managing support requests. Agents can create tickets, assign them, track status, and collaborate through comments.

---

## Tech Stack & Rationale

| Layer | Choice | Why |
|-------|--------|-----|
| **Frontend** | Vue 3 + TypeScript + Vite + Tailwind CSS 4 | Vue's Composition API and Pinia stores give clean, reactive state management with minimal boilerplate. Vite provides fast HMR during development. Tailwind keeps styling co-located and consistent without writing custom CSS. |
| **Backend** | Express 5 + TypeScript + Prisma ORM | Express is the most widely adopted Node.js framework with a mature middleware ecosystem. Prisma provides type-safe database queries and handles migrations, eliminating raw SQL risks. |
| **Database** | PostgreSQL 17 | Relational data (tickets, agents, comments) maps naturally to tables with foreign keys. PostgreSQL is battle-tested, supports UUID primary keys natively, and scales well beyond MVP. |
| **Validation** | Joi (backend) + Zod (frontend) | Joi integrates cleanly with Express middleware for request validation. Zod provides TypeScript-first schema inference on the frontend. |
| **Infrastructure** | Docker Compose | Removes "works on my machine" problems. PostgreSQL and Redis run in containers with zero local installation. |

---

## Setup & Run Instructions

### Prerequisites

| Software | Version | Install |
|----------|---------|---------|
| **Node.js** | >= 24 | [nodejs.org](https://nodejs.org) or `nvm install 24` |
| **Docker Desktop** | Latest | [docker.com](https://www.docker.com/products/docker-desktop/) |

No third-party accounts needed. PostgreSQL and Redis run locally in Docker.

### 1. Start Docker Desktop

Make sure Docker Desktop is running before proceeding.

### 2. Backend

```bash
cd adventus-be
cp .env.example .env
docker compose up db redis -d
npm install
npx prisma migrate dev
npx prisma generate
npx prisma db seed
npm run dev
```

Backend runs at **http://localhost:4000**. Verify with `GET http://localhost:4000/api/health`.

### 3. Frontend

Open a second terminal:

```bash
cd adventus-fe
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**.

### Stopping Everything

```bash
# Ctrl+C in both terminal windows, then:
cd adventus-be && docker compose down
```

### Running Tests

```bash
# Backend (18 integration tests)
cd adventus-be && npm test

# Frontend (5 component tests)
cd adventus-fe && npm test
```

### Useful Commands

| Task | Command |
|------|---------|
| Start Docker containers | `cd adventus-be && docker compose up db redis -d` |
| Stop Docker containers | `cd adventus-be && docker compose down` |
| Browse database visually | `cd adventus-be && npx prisma studio` |
| Lint backend | `cd adventus-be && npm run lint` |
| Production build (frontend) | `cd adventus-fe && npm run build` |

### Environment Variables

**Backend** (`adventus-be/.env`):

| Variable | Default | Description |
|----------|---------|-------------|
| `APP_ENV` | `development` | Environment profile |
| `PORT` | `4000` | Express server port |
| `FRONT_URL` | `http://localhost:5173` | CORS allowed origin |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/app` | PostgreSQL connection |
| `LOG_LEVEL` | `info` | Pino log level |

**Frontend** (`adventus-fe/.env`):

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `http://localhost:4000/api` | Backend API URL |

---

## What Was Built

### Core Features

- **Ticket creation** with title, description, priority (Low/Medium/High/Critical), category (IT/HR/Facilities), and requester name
- **Ticket listing** with status and priority filters (AND logic), ordered newest-first
- **Ticket detail view** showing full metadata, assigned agent, and comment thread
- **Status workflow**: Open -> In Progress -> Resolved
- **Agent assignment**: assign or unassign one of four pre-seeded support agents to any ticket
- **Comments**: add timestamped comments to tickets with author name and message

### API (8 endpoints)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/tickets` | Create ticket |
| `GET` | `/api/tickets` | List tickets (filterable by `?status=` and `?priority=`) |
| `GET` | `/api/tickets/:id` | Ticket detail with comments |
| `PATCH` | `/api/tickets/:id/status` | Update status |
| `PATCH` | `/api/tickets/:id/assign` | Assign/unassign agent |
| `POST` | `/api/tickets/:id/comments` | Add comment |
| `GET` | `/api/agents` | List agents |

### Security

- Helmet security headers, CORS whitelist, rate limiting (100 req/15 min)
- XSS protection via `sanitize-html` on all mutation routes
- HTTP Parameter Pollution prevention
- SQL injection prevented via Prisma parameterized queries
- Input validation on every endpoint (Joi schemas)

### Testing

- **Backend**: 18 integration tests (Vitest + Supertest) covering ticket CRUD, validation errors, filtering, status updates, and agent assignment
- **Frontend**: 5 component tests (Vitest + Vue Test Utils) covering form rendering, validation, submission, and error states

### UI/UX

- Responsive design with Tailwind CSS
- Loading states, empty states, and error handling throughout
- Toast notifications for success/error feedback
- Clean table layout for ticket list with color-coded priority and status badges

---

## What Was Left Out

These were intentionally scoped out for MVP:

- **Authentication/authorization** - treated as an internal tool where all users are trusted
- **Pagination** - all tickets load at once; fine for MVP volume, won't scale to thousands
- **Ticket editing and deletion** - tickets can only change status and agent assignment
- **Comment editing and deletion** - comments are append-only
- **File uploads** - no attachment support
- **Email notifications** - no alerts on status changes or assignments
- **Real-time updates** - must refresh to see changes from other users
- **Agent CRUD** - agents are pre-seeded (Alice, Bob, Charlie, Diana), not managed through the UI
- **Search** - no full-text search across tickets
- **SLA tracking and analytics** - no dashboards or metrics

> Note: Socket.IO, BullMQ, and Redis client are scaffolded in the backend but not actively used. They were included as infrastructure for future real-time and async job features.

---

## Known Limitations

- **No pagination**: the ticket list endpoint returns all tickets. Performance will degrade with large datasets.
- **No optimistic UI updates**: after creating a ticket or adding a comment, the frontend refetches from the server rather than updating state optimistically.
- **Single-origin CORS**: only one frontend origin is allowed. Running the frontend on a different port requires updating the backend `.env`.
- **No graceful reconnection**: if the backend goes down while the frontend is open, users see errors but there's no automatic retry or reconnection logic.
- **Seeded agents only**: there's no way to add, edit, or remove agents without modifying the seed file and re-running it.

---

## What I Would Do Next

If I had another day, I'd focus on these improvements in priority order:

1. **Pagination and search** - Add cursor-based pagination to `GET /api/tickets` and a full-text search parameter. The frontend would need infinite scroll or page controls. This is the first thing that breaks at scale.

2. **Real-time updates via Socket.IO** - The infrastructure is already scaffolded. I'd wire up event broadcasting so ticket status changes and new comments appear instantly for all connected users without manual refresh.

3. **Authentication** - Add JWT-based auth with a simple login screen. Each comment and ticket would be tied to the logged-in user instead of requiring a manually typed name. Role-based access (admin vs. agent vs. requester) would control who can reassign tickets or change status.

4. **Ticket editing and deletion** - Allow editing ticket title, description, and priority after creation. Add soft-delete with a confirmation modal.

5. **Email notifications** - Use BullMQ (already scaffolded) to queue notification jobs when a ticket is assigned, status changes, or a new comment is added. Process them with a worker that sends emails via a transactional email service.

6. **E2E tests** - Add Playwright or Cypress tests covering the main user flows: create a ticket, filter the list, view details, change status, assign an agent, and add a comment.
