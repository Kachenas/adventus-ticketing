# Adventus — How to Run

## Prerequisites

- Node.js >= 24
- npm
- Docker Desktop (running)

---

## Backend (`adventus-be`)

### 1. Start the database and Redis

```bash
cd ~/Projects/Adventus/adventus-be
docker compose up db redis -d
```

This starts PostgreSQL 17 on port 5432 and Redis 7 on port 6379.

### 2. Install dependencies (first time only)

```bash
npm install
```

### 3. Run database migrations

```bash
npx prisma migrate dev
```

### 4. Start the dev server

```bash
npm run dev
```

The API runs at **http://localhost:4000**. Health check: `GET /api/health`.

### Useful commands

| Command | Description |
|---|---|
| `npm run dev` | Start dev server (nodemon + ts-node) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Run compiled output |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:studio` | Open Prisma Studio (visual DB browser) |
| `npm run db:seed` | Seed the database |
| `npm run docker:up` | Start PostgreSQL + Redis containers |
| `npm run docker:down` | Stop all Docker containers |

### Environment

Copy `.env.example` to `.env` and fill in the values. The defaults work for local Docker development. Key variable:

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/app
```

---

## Frontend (`adventus-fe`)

### 1. Install dependencies (first time only)

```bash
cd ~/Projects/Adventus/adventus-fe
npm install
```

### 2. Start the dev server

```bash
npm run dev
```

The frontend runs at **http://localhost:5173** (Vite default).

### Environment

Create a `.env` file if one doesn't exist. Point the API base URL to the backend:

```
VITE_API_URL=http://localhost:4000/api
```

---

## Running Both Together

Open two terminal tabs:

**Tab 1 — Backend:**
```bash
cd ~/Projects/Adventus/adventus-be
docker compose up db redis -d
npm run dev
```

**Tab 2 — Frontend:**
```bash
cd ~/Projects/Adventus/adventus-fe
npm run dev
```

### Stopping everything

```bash
# Stop the backend dev server: Ctrl+C in Tab 1
# Stop the frontend dev server: Ctrl+C in Tab 2

# Stop Docker containers
cd ~/Projects/Adventus/adventus-be
docker compose down
```
