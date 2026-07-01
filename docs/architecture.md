# Architecture

The repository is a pnpm workspace with three packages:

- `client`: React application served by Vite in development and Nginx in production.
- `server`: Express API managed by PM2 in production.
- `shared`: Type-safe constants, roles, route names, and API response contracts.

## Boundaries

The application now supports personal timetable mode and school workspaces. School is the tenant boundary; service modules receive the active school scope through `X-School-Id`.

- `auth`: email/password, Google OAuth, JWT, refresh token scaffolding
- `schools`: school registration, memberships, invitations, platform school listing
- `schedules`: timetable APIs and conflict checks
- `teachers`: teacher-facing data and permissions
- `notifications`: Socket.IO-backed notifications
- `analytics`: workload and utilization summaries
- `generator`: timetable generation entry points
- `audit`: approval and mutation history
- `reports`: exports and administrative reporting

## Runtime

Nginx serves `client/dist` and proxies API plus Socket.IO traffic to the Express process on port `4000`. PM2 keeps the API process online with a single forked instance for small VPS memory limits.

## Client Runtime

The React app includes:

- `SchoolProvider` for active school context.
- `RealtimeProvider` for Socket.IO cache invalidation.
- PWA service worker registration.
- Browser reminder helpers for class notifications while the app is open.
