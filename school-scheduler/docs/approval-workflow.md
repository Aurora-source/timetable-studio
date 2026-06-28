# Approval Workflow

Teachers do not directly change published schedules. They submit requests that admins review.

## Sequence

```mermaid
sequenceDiagram
  participant Teacher
  participant API
  participant DB
  participant Admin
  participant Socket

  Teacher->>API: POST /api/schedule-requests
  API->>API: Validate and check conflicts
  API->>DB: Create ScheduleRequest(Pending)
  API->>DB: Create admin notifications
  API->>DB: Create audit log
  API->>Socket: request.created
  Admin->>API: POST /api/schedule-requests/:id/approve
  API->>API: Recheck conflicts
  API->>DB: Update published Schedule
  API->>DB: Mark request Approved
  API->>DB: Notify teacher
  API->>DB: Audit approval
  API->>Socket: schedule.updated + request.updated
```

## Teacher Permissions

- Create schedule requests.
- Edit own pending requests.
- Cancel own pending requests.
- Cannot publish directly.
- Cannot override conflicts.

## Admin Permissions

- View all requests.
- Approve or reject requests.
- Edit proposed values before approval through the review payload.
- Override conflicts explicitly.

## Conflict Handling

Conflict checks return structured conflict objects. Admin direct writes and approvals reject conflicts unless `overrideConflicts` is true. Teacher submissions reject conflicts immediately.

## Audit Logging

Every create, update, approve, reject, cancel, and override action writes an `AuditLog` entry with:

- Actor
- Entity and entity ID
- Previous data when available
- New data
- Reason or comments
- IP address when available
