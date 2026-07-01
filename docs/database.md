# Database Design

The database uses PostgreSQL with Prisma ORM and UUID primary keys. The schema is normalized around authenticated users, optional schools, memberships, tenant-scoped timetable resources, published schedules, approval requests, notifications, audit logs, and refresh tokens.

## ER Diagram

```mermaid
erDiagram
  User ||--o| Teacher : "has profile"
  User ||--o{ SchoolMembership : "joins"
  User ||--o{ School : "owns"
  User ||--o{ Notification : "receives"
  User ||--o{ RefreshToken : "owns"
  User ||--o{ AuditLog : "acts"
  User ||--o{ ScheduleRequest : "reviews"

  Teacher ||--o{ Schedule : "teaches"
  Teacher ||--o{ ScheduleRequest : "submits"
  Teacher ||--o{ ScheduleRequest : "proposed teacher"

  Subject ||--o{ Schedule : "assigned"
  Subject ||--o{ ScheduleRequest : "proposed subject"

  Room ||--o{ Schedule : "hosts"
  Room ||--o{ ScheduleRequest : "proposed room"

  Class ||--o{ Schedule : "attends"
  Class ||--o{ ScheduleRequest : "proposed class"

  TimeSlot ||--o{ Schedule : "scheduled at"
  TimeSlot ||--o{ ScheduleRequest : "proposed slot"

  Schedule ||--o{ ScheduleRequest : "change requested"

  SchoolSettings ||--|| SchoolSettings : "single row"
```

## Relationships

- `User` stores authentication identity only. `Teacher` stores staff profile data and is linked one-to-one through `userId`.
- `School` is the SaaS tenant boundary. `schoolId = null` is personal mode.
- `SchoolMembership` stores a user's role inside a school.
- `Schedule` is the published timetable surface. It references one teacher, class, subject, room, time slot, and day of week.
- `ScheduleRequest` stores teacher-submitted proposed changes. It does not mutate `Schedule` directly.
- `Notification` belongs to a user and can be emitted through Socket.IO after creation.
- `AuditLog` records important actions with JSON snapshots for previous and new data.
- `RefreshToken` stores token hashes only. Raw refresh tokens are never persisted.
- `SchoolSettings` is designed as a single-row configuration table using the unique `singletonKey`.
- `Invitation` stores hashed invite tokens for school onboarding.

## Indexes

Primary lookup and filtering indexes:

- `users.email` unique index for login.
- `users.google_id` unique index for Google OAuth.
- `teachers.employee_code` unique index for staff lookup.
- `subjects.short_code` unique index for compact subject references.
- `rooms.room_number` unique index for room search.
- `classes.name, section, academic_year` unique index for class identity.
- `time_slots.period_number` unique index for period ordering.

Schedule query indexes:

- `schedules.teacher_id`
- `schedules.room_id`
- `schedules.class_id`
- `schedules.day_of_week`
- `schedules.time_slot_id`
- `schedules.status`
- `schedules.teacher_id, day_of_week, time_slot_id`
- `schedules.room_id, day_of_week, time_slot_id`
- `schedules.class_id, day_of_week, time_slot_id`

Workflow and activity indexes:

- `schedule_requests.teacher_id`
- `schedule_requests.request_status`
- `schedule_requests.reviewed_by_id`
- `notifications.user_id`
- `notifications.is_read`
- `audit_logs.actor_id`
- `audit_logs.entity, entity_id`
- `refresh_tokens.user_id`
- `refresh_tokens.expires_at`
- Tenant indexes exist on `school_id` for teachers, subjects, rooms, classes, schedules, requests, notifications, and audit logs.

## Future Expansion Notes

- Attendance can attach to `Class`, `Teacher`, `Subject`, `Schedule`, and `TimeSlot` without changing published timetable ownership.
- Conflict detection should initially query the composite schedule indexes before any write is accepted.
- PostgreSQL partial unique indexes can be added later for `Published` schedules if the product needs database-level prevention of teacher, room, or class conflicts.
- Automatic generation should write candidate timetables to a future generated-timetable table before publishing into `Schedule`.
- Audit logs should remain append-only; user deletion should generally be replaced by deactivation to preserve compliance history.
  School ||--o{ SchoolMembership : "has members"
  School ||--o{ Teacher : "scopes"
  School ||--o{ Subject : "scopes"
  School ||--o{ Room : "scopes"
  School ||--o{ Class : "scopes"
  School ||--o{ Schedule : "scopes"
  School ||--o{ ScheduleRequest : "scopes"
  School ||--o{ Notification : "scopes"
  School ||--o{ AuditLog : "scopes"
