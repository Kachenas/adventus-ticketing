# How to Run — Adventus Ticketing System

## Prerequisites

| Software           | Required Version | How to Install                                                                        |
| ------------------ | ---------------- | ------------------------------------------------------------------------------------- |
| **Node.js**        | >= 24            | [nodejs.org](https://nodejs.org) or `nvm install 24`                                  |
| **npm**            | Comes with Node  | Included with Node.js                                                                 |
| **Docker Desktop** | Latest           | [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/) |

> **No third-party accounts are needed.** PostgreSQL and Redis both run locally inside Docker containers.

---

## 1. Start Docker Desktop

Make sure Docker Desktop is running before proceeding with the steps below.

---

## 2. Backend Setup

Open a terminal and run:

```bash
cd adventus-be

# Copy the example env file
cp .env.example .env

# Start PostgreSQL and Redis containers
docker compose up db redis -d

# Install dependencies
npm install

# Run database migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate

# Seed the database with sample agents
npx prisma db seed

# Start the backend dev server
npm run dev
```

The backend runs at **http://localhost:4000**.

Verify it's working:

```
GET http://localhost:4000/api/health
# Expected response: { "status": "ok" }
```

---

## 3. Frontend Setup

Open a **second terminal** and run:

```bash
cd adventus-fe

# Install dependencies
npm install

# Start the frontend dev server
npm run dev
```

The frontend runs at **http://localhost:5173**. Open that URL in your browser.

---

## Stopping the App

```bash
# Stop the backend dev server
# Press Ctrl+C in the backend terminal

# Stop the frontend dev server
# Press Ctrl+C in the frontend terminal

# Stop Docker containers
cd adventus-be
docker compose down
```

---

## Useful Commands

| Task                     | Command                                           |
| ------------------------ | ------------------------------------------------- |
| Start Docker containers  | `cd adventus-be && docker compose up db redis -d` |
| Stop Docker containers   | `cd adventus-be && docker compose down`           |
| View database visually   | `cd adventus-be && npx prisma studio`             |
| Run backend tests        | `cd adventus-be && npm test`                      |
| Run frontend tests       | `cd adventus-fe && npm test`                      |
| Production build (FE)    | `cd adventus-fe && npm run build`                 |
| Preview production build | `cd adventus-fe && npm run preview`               |

---

## Environment Variables

### Backend (`adventus-be/.env`)

| Variable       | Default                                             | Description                  |
| -------------- | --------------------------------------------------- | ---------------------------- |
| `APP_ENV`      | `development`                                       | Environment profile          |
| `PORT`         | `4000`                                              | Express server port          |
| `FRONT_URL`    | `http://localhost:5173`                             | CORS allowed frontend origin |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/app` | PostgreSQL connection string |
| `LOG_LEVEL`    | `info`                                              | Pino log level               |

### Frontend (`adventus-fe/.env`)

| Variable            | Default                     | Description     |
| ------------------- | --------------------------- | --------------- |
| `VITE_API_BASE_URL` | `http://localhost:4000/api` | Backend API URL |

---

## Seeded Data

The database seed creates four support agents:

1. Alice
2. Bob
3. Charlie
4. Diana

These agents can be assigned to tickets through the UI.

---

## Troubleshooting

### Docker containers won't start

- Ensure Docker Desktop is running.
- Check if ports 5432 (PostgreSQL) or 6379 (Redis) are already in use:
  ```bash
  lsof -i :5432
  lsof -i :6379
  ```

### Database migration fails

- Confirm the `db` container is healthy:
  ```bash
  docker compose ps
  ```
- Wait a few seconds after starting containers before running migrations.

### Frontend can't connect to backend

- Verify the backend is running on port 4000.
- Check that `adventus-fe/.env` has `VITE_API_BASE_URL=http://localhost:4000/api`.
- Ensure the backend's `FRONT_URL` in `.env` matches the frontend URL (`http://localhost:5173`).
