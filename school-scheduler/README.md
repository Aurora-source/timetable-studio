# School Scheduler

Production-ready foundation for a School Timetable Management System. The app now includes the core database layer, backend authentication, frontend session management, and direct timetable CRUD for published schedules.

## Stack

- React 19, Vite, TypeScript, TailwindCSS v4, shadcn-style UI primitives
- TanStack Query, React Router, React Hook Form, Zod
- Express, TypeScript, Passport.js, JWT authentication, Socket.IO
- Prisma ORM with PostgreSQL schema, migrations, seed data, and schedule CRUD APIs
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

For LAN testing or production, configure all credentialed frontend origins in
`server/.env`:

```bash
CLIENT_ORIGINS=http://localhost:5173,http://192.168.29.56:5173,https://schedule.rikon-karmakar.quest
```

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

Authentication is fully implemented for email/password, Google ID tokens, JWT access tokens, refresh token rotation, logout, and role middleware.

## Prisma

Prisma models, migrations, and seed data live in `server/prisma`.

```bash
cp server/.env.example server/.env
pnpm --filter @school-scheduler/server prisma:generate
pnpm --filter @school-scheduler/server prisma:deploy
pnpm --filter @school-scheduler/server prisma:seed
```

Core resource endpoints:

- `GET /api/users`
- `GET /api/teachers`
- `GET /api/classes`
- `GET /api/rooms`
- `GET /api/subjects`
- `GET /api/timeslots`
- `GET /api/schedules`
- `GET /api/schedules/:id`
- `POST /api/schedules`
- `PUT /api/schedules/:id`
- `DELETE /api/schedules/:id`

See [docs/database.md](./docs/database.md) for the ER diagram, relationship notes, and index strategy.
See [docs/api.md](./docs/api.md) and [docs/scheduling.md](./docs/scheduling.md) for the timetable CRUD API and frontend scheduling architecture.

## No Containers

This project intentionally does not include Dockerfiles or Docker Compose configuration. It is designed for a small VPS running Node.js directly behind Nginx and Cloudflare.
