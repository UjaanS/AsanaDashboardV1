# Asana Executive Operations Dashboard

Localhost-first executive command center built on top of Asana.

## Stack
- Next.js App Router + API Routes
- React + TailwindCSS
- Prisma + SQLite

## Quick start
1. Copy `.env.example` to `.env` and set values.
2. Set `DATABASE_URL="file:./dev.db"` in `.env`.
3. Run:
   - `npm install`
   - `npm run prisma:generate`
   - `npm run prisma:migrate`
   - `npm run seed`
   - `npm run dev`

## API Endpoints
- `GET /api/tasks`
- `GET /api/projects`
- `GET /api/users`
- `GET /api/summary`
- `GET /api/health`
- `POST /api/auth/pat`
- `POST /api/sync`
