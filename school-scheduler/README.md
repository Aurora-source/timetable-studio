# School Scheduler

Production-ready foundation for a School Timetable Management System. This scaffold focuses on structure, tooling, authentication placeholders, routing, and deployment readiness. Timetable business logic is intentionally not implemented yet.

## Stack

- React 19, Vite, TypeScript, TailwindCSS v4, shadcn-style UI primitives
- TanStack Query, React Router, React Hook Form, Zod
- Express, TypeScript, Passport.js, JWT placeholders, Socket.IO
- Prisma ORM with PostgreSQL schema, migrations, seed data, and read-only APIs
- pnpm workspace, ESLint, Prettier, Husky, lint-staged
- PM2, Nginx, Cloudflare deployment path

## Requirements

- Node.js 20+
- pnpm 9+
- PostgreSQL 15+

Enable pnpm with Corepack:

```bash
corepack enable
corepack prepare pnpm@9.15.4 --activate
```

## Local Development

```bash
pnpm install
pnpm dev
```

The frontend runs at `http://localhost:5173`.
The API runs at `http://localhost:4000`.

Environment files:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

The server includes safe development defaults. Database-backed routes require PostgreSQL and migrated schema.

## Production

```bash
pnpm install
pnpm build
pm2 start ecosystem.config.js
```

See [deployment.md](./deployment.md) for the Ubuntu VPS setup with PM2, Nginx, and Cloudflare.

## Scripts

```bash
pnpm dev          # run shared watch, API, and Vite
pnpm build        # build shared, API, and frontend
pnpm typecheck    # strict TypeScript checks
pnpm test         # backend tests
pnpm lint         # ESLint
pnpm format       # Prettier write
```

## Workspace

```text
school-scheduler/
├── client/
├── server/
├── shared/
├── docs/
├── .github/workflows/
├── ecosystem.config.js
├── nginx.conf
├── package.json
└── pnpm-workspace.yaml
```

## Backend Modules

- auth
- users
- teachers
- classes
- rooms
- subjects
- schedules
- timeslots
- notifications
- analytics
- generator
- audit
- reports

Auth routes validate request shapes and return scaffold responses only. The Phase 2 database resources expose read-only GET endpoints.

## Prisma

Prisma models, migrations, and seed data live in `server/prisma`.

```bash
cp server/.env.example server/.env
pnpm --filter @school-scheduler/server prisma:generate
pnpm --filter @school-scheduler/server prisma:deploy
pnpm --filter @school-scheduler/server prisma:seed
```

Read-only endpoints:

- `GET /api/users`
- `GET /api/teachers`
- `GET /api/classes`
- `GET /api/rooms`
- `GET /api/subjects`
- `GET /api/schedules`
- `GET /api/timeslots`

See [docs/database.md](./docs/database.md) for the ER diagram, relationship notes, and index strategy.

## No Containers

This project intentionally does not include Dockerfiles or Docker Compose configuration. It is designed for a small VPS running Node.js directly behind Nginx and Cloudflare.
