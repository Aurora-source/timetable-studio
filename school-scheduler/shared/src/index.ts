import { z } from "zod";

export const userRoleSchema = z.enum([
  "Visitor",
  "PersonalTeacher",
  "Teacher",
  "SchoolAdmin",
  "SchoolOwner",
  "PlatformAdmin",
  "Admin",
  "SuperAdmin",
]);

export type UserRole = z.infer<typeof userRoleSchema>;

export const authTokenPayloadSchema = z.object({
  userId: z.string().min(1),
  role: userRoleSchema,
  email: z.string().email(),
});

export type AuthTokenPayload = z.infer<typeof authTokenPayloadSchema>;

export type ApiMeta = {
  requestId?: string;
  timestamp: string;
};

export type ApiSuccess<TData> = {
  data: TData;
  meta: ApiMeta;
};

export type ApiFailure = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta: ApiMeta;
};

export type ApiResponse<TData> = ApiSuccess<TData> | ApiFailure;

export const appRoutes = {
  landing: "/",
  login: "/login",
  register: "/register",
  googleCallback: "/auth/google/callback",
  onboarding: "/onboarding",
  unauthorized: "/unauthorized",
  forbidden: "/forbidden",
  sessionExpired: "/session-expired",
  loading: "/loading",
  serverError: "/server-error",
  dashboard: "/dashboard",
  schedule: "/schedule",
  myRequests: "/requests",
  pendingApprovals: "/approvals",
  requestHistory: "/requests/history",
  createSchool: "/schools/new",
  schools: "/schools",
  platform: "/platform",
  availability: "/availability",
  notifications: "/notifications",
  teachers: "/teachers",
  classes: "/classes",
  rooms: "/rooms",
  subjects: "/subjects",
  timeSlots: "/time-slots",
  analytics: "/analytics",
  admin: "/admin",
  userManagement: "/user-management",
  systemSettings: "/system-settings",
  settings: "/settings",
  profile: "/profile",
} as const;

export const apiRoutes = {
  health: "/health",
  auth: "/api/auth",
  users: "/api/users",
  teachers: "/api/teachers",
  classes: "/api/classes",
  rooms: "/api/rooms",
  subjects: "/api/subjects",
  schedules: "/api/schedules",
  scheduleRequests: "/api/schedule-requests",
  schools: "/api/schools",
  invitations: "/api/invitations",
  timeslots: "/api/timeslots",
  notifications: "/api/notifications",
  analytics: "/api/analytics",
  generator: "/api/generator",
  audit: "/api/audit",
  reports: "/api/reports",
} as const;
