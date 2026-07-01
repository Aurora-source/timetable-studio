# Scheduling

The scheduling module now separates published timetables from teacher-submitted change requests. Automatic timetable generation and analytics remain out of scope.

## Schedule Model

`Schedule` is the published timetable table. Each row links:

- Teacher
- Subject
- Class
- Room
- Time slot
- Day of week
- Optional notes
- Status

The backend includes related records in schedule responses so the frontend can render calendar events without making per-event lookups.

## Permissions

Teachers cannot publish directly. They create `ScheduleRequest` records for their own schedules, edit pending requests, or cancel pending requests.

Admins and SuperAdmins can review all requests, approve, reject, and override conflicts when appropriate.

Read access remains public for this phase so visitor timetable views can be built on the same endpoints.

## Frontend Architecture

Schedule-specific frontend code lives in `client/src/features/schedules`.

- `schedule-api.ts`: request functions for schedules and supporting resources.
- `schedule-hooks.ts`: TanStack Query hooks for schedules, requests, notifications, conflicts, and audit reads.
- `ScheduleDialog.tsx`: reusable create/edit/details dialog with React Hook Form and Zod validation.
- `DeleteScheduleDialog.tsx`: delete confirmation dialog.
- `schedule-utils.ts`: date, day, time slot, and FullCalendar event mapping helpers.
- `schedule-types.ts`: typed API shapes used by the page and hooks.

`client/src/pages/Schedule.tsx` owns the page-level state for view mode, filters, selected schedule, and responsive rendering.

## Calendar Rendering

FullCalendar is used as the scheduling engine for desktop week view. Drag and resize are disabled in Phase 4A.

The app overrides FullCalendar’s default styles in `client/src/styles/globals.css` so the calendar follows the same surface, border, text, and accent tokens as the rest of the UI.

Desktop behavior:

- Week view from Monday to Friday.
- Click an empty time cell to create a schedule entry.
- Click an event to edit or view details.

Mobile behavior:

- Day-card layout instead of a compressed calendar grid.
- Swipe or arrow controls move between weekdays.
- Large touch targets open the same edit/details dialog.

## Filters And Views

The page supports three schedule views:

- Teacher schedule
- Class schedule
- Room schedule

Quick filters are available for teacher, class, room, and subject. The selected view determines the primary query filter, and the subject filter can be combined with any view.

## Conflict Detection

Server-side conflict checks run before direct admin writes and before schedule requests are approved.

Detected conflicts include:

- Teacher overlap
- Room overlap
- Class overlap
- Duplicate entries
- School closed day
- Break period assignment

Teachers cannot override conflicts. Admin override is explicit and audited.

## Future Generation Integration

Automatic generation should create preview candidates outside `Schedule`, run the same conflict service, then publish selected entries through an audited admin action.
