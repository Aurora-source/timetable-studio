# Authentication

Authentication is split between the Express API and the React client. The backend owns credentials, token issuance, refresh token rotation, and authorization checks. The frontend owns login UX, session persistence, silent refresh, protected routes, and role-aware navigation.

## Endpoints

- `POST /api/auth/login`
- `POST /api/auth/google`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`

All request bodies are validated with Zod. Login endpoints are rate limited.

## Email And Password

Passwords are hashed with Argon2id. Password hashes are never returned by API responses.

Login flow:

```mermaid
sequenceDiagram
  participant Client
  participant API
  participant DB

  Client->>API: POST /api/auth/login
  API->>API: Validate email and password
  API->>DB: Find active user by email
  API->>API: Verify Argon2id password hash
  API->>DB: Store hashed refresh token
  API-->>Client: Access token + refresh token + user
```

Invalid email, missing password hash, inactive account, and invalid password all return the same generic failure to reduce user enumeration risk.

## JWT Lifecycle

Access tokens:

- Signed with `JWT_ACCESS_SECRET`
- Valid for 15 minutes
- Sent as `Authorization: Bearer <token>`
- Used by `requireAuth` and role middleware

Refresh tokens:

- Signed with `JWT_REFRESH_SECRET`
- Valid for 7 days
- Stored in the database as SHA-256 hashes
- Rotated on every refresh
- Revoked on logout

Frontend session behavior:

- Access and refresh tokens are stored in `localStorage` when "Remember me" is selected.
- Access and refresh tokens are stored in `sessionStorage` when "Remember me" is not selected.
- The client restores the stored session on page refresh.
- The client silently refreshes the access token before it expires.
- If the refresh token is expired or rejected, the client clears the session and redirects to `/session-expired`.

## Refresh Token Flow

```mermaid
sequenceDiagram
  participant Client
  participant API
  participant DB

  Client->>API: POST /api/auth/refresh
  API->>API: Verify refresh JWT
  API->>DB: Find hashed refresh token
  API->>DB: Revoke old refresh token
  API->>DB: Store new hashed refresh token
  API-->>Client: New access token + new refresh token
```

Reusing an old rotated token returns `401 REFRESH_TOKEN_INVALID`.

## Logout

`POST /api/auth/logout` accepts the refresh token and revokes the matching database record. The endpoint is intentionally refresh-token based so clients can revoke a session even when the short-lived access token has expired.

## Google OAuth

`POST /api/auth/google` accepts a Google ID token from the frontend Google Identity Services flow.

The backend verifies:

- Google token signature
- Configured audience from `GOOGLE_CLIENT_ID`
- Verified Google email
- Existing `User.googleId`
- Active user status

Google login never creates users. If the Google account is not already linked to an active user, the API returns `403 GOOGLE_ACCOUNT_NOT_ALLOWED`.

```mermaid
sequenceDiagram
  participant Client
  participant API
  participant Google
  participant DB

  Client->>API: POST /api/auth/google
  API->>Google: Verify ID token
  API->>DB: Find active user by googleId
  alt User exists
    API->>DB: Store hashed refresh token
    API-->>Client: Access token + refresh token + user
  else User missing
    API-->>Client: 403 GOOGLE_ACCOUNT_NOT_ALLOWED
  end
```

## Authorization Middleware

Reusable middleware:

- `requireAuth`: valid access token required
- `requireTeacher`: authenticated teacher role
- `requireAdmin`: school admin, school owner, legacy admin, or super admin
- `requireSuperAdmin`: platform admin or super admin

Role failures return `403 AUTH_FORBIDDEN`. Missing or invalid access tokens return `401`.

## Frontend Flow

```mermaid
sequenceDiagram
  participant User
  participant Client
  participant API

  User->>Client: Submit login form
  Client->>API: POST /api/auth/login
  API-->>Client: Access token + refresh token + user
  Client->>Client: Store session
  Client->>Client: Render role-aware navigation
  Client->>API: GET /api/auth/me with Bearer token
  API-->>Client: Current user
```

The React app provides:

- `AuthProvider` for session restoration and refresh scheduling.
- `useAuth` for current session state.
- `useCurrentUser`, `useLogin`, `useGoogleLogin`, `useRefreshSession`, and `useLogout` hooks.
- `ProtectedRoute` for authenticated screens.
- `RoleGuard` for Teacher, Admin, and SuperAdmin route boundaries.
- Global `401` handling through the shared API client.
- Toast notifications for login, logout, session expiry, and network failures.

## Role-Aware Navigation

Guest users only see public routes and the login screen.

Teachers:

- Dashboard
- Schedule
- My Requests
- Notifications
- Profile

School Admins and Owners:

- Dashboard
- Teachers
- Classes
- Rooms
- Subjects
- Schedule
- Analytics
- Settings

Platform Admins:

- Platform
- User Management
- System Settings

## School Context

The frontend stores the active school context and sends it as `X-School-Id`.

- `X-School-Id: personal` selects personal timetable mode.
- `X-School-Id: <uuid>` selects a school workspace.

The backend enforces tenant access in service-layer queries and membership checks.

## Frontend Configuration

```bash
VITE_API_URL=http://localhost:4000
VITE_APP_VERSION=0.1.0
VITE_GOOGLE_CLIENT_ID=
```

`VITE_GOOGLE_CLIENT_ID` is optional in development. When it is empty, the Google button remains visible but reports that Google sign-in is not configured.

## Development Seed Password

Seeded users use the known development password:

```text
SchoolScheduler#2026
```

This password is for local development data only and must not be reused in production.
