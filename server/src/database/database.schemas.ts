import { z } from "zod";

export const databaseIdSchema = z.string().uuid();
export const nullableDatabaseIdSchema = databaseIdSchema.nullable();

export const databaseUserRoleSchema = z.enum(["Teacher", "Admin", "SuperAdmin"]);
export const platformUserRoleSchema = z.enum([
  "PersonalTeacher",
  "Teacher",
  "SchoolAdmin",
  "SchoolOwner",
  "PlatformAdmin",
  "Admin",
  "SuperAdmin",
]);
export const schoolMemberRoleSchema = z.enum(["SchoolOwner", "SchoolAdmin", "Teacher"]);
export const schoolMembershipRoleUpdateSchema = z
  .object({
    role: schoolMemberRoleSchema.exclude(["SchoolOwner"]),
  })
  .strict();
export const roomTypeSchema = z.string().trim().min(1).max(80);
export const dayOfWeekSchema = z.enum([
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]);
export const scheduleStatusSchema = z.enum(["Published", "Archived"]);
export const scheduleRequestStatusSchema = z.enum(["Pending", "Approved", "Rejected"]);
export const notificationTypeSchema = z.enum([
  "Info",
  "Success",
  "Warning",
  "Danger",
  "Schedule",
  "Request",
  "System",
]);
export const auditActionSchema = z.enum([
  "Create",
  "Update",
  "Delete",
  "Login",
  "Logout",
  "Approve",
  "Reject",
  "Publish",
  "Archive",
  "Generate",
  "Override",
]);

const nonEmptyStringSchema = z.string().trim().min(1);
const optionalNullableStringSchema = z.string().trim().min(1).nullable().optional();
const colorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/)
  .nullable()
  .optional();

export const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(500).default(100),
  offset: z.coerce.number().int().min(0).default(0),
});

export const scheduleListQuerySchema = listQuerySchema.extend({
  teacherId: databaseIdSchema.optional(),
  classId: databaseIdSchema.optional(),
  roomId: databaseIdSchema.optional(),
  subjectId: databaseIdSchema.optional(),
  timeSlotId: databaseIdSchema.optional(),
  dayOfWeek: dayOfWeekSchema.optional(),
  status: scheduleStatusSchema.optional(),
});

export const globalSearchQuerySchema = z.object({
  q: z.string().trim().min(1).max(120),
});

export type ListQueryInput = z.infer<typeof listQuerySchema>;
export type ScheduleListQueryInput = z.infer<typeof scheduleListQuerySchema>;
export type GlobalSearchQueryInput = z.infer<typeof globalSearchQuerySchema>;

export const schoolCreateSchema = z
  .object({
    academicYear: nonEmptyStringSchema.max(24),
    country: z.string().trim().max(120).nullable().optional(),
    logo: z.string().url().nullable().optional(),
    name: nonEmptyStringSchema.max(180),
    timezone: nonEmptyStringSchema.max(80).default("UTC"),
    workingDays: z.array(dayOfWeekSchema).min(1).max(7),
    requireApprovalForTeacherEdits: z.boolean().default(true),
  })
  .strict();

export const schoolUpdateSchema = schoolCreateSchema.partial();

export const invitationCreateSchema = z
  .object({
    email: z.string().email().nullable().optional(),
    role: schoolMemberRoleSchema.exclude(["SchoolOwner"]),
  })
  .strict();

export const invitationAcceptSchema = z
  .object({
    token: nonEmptyStringSchema,
  })
  .strict();

export type SchoolCreateInput = z.infer<typeof schoolCreateSchema>;
export type SchoolUpdateInput = z.infer<typeof schoolUpdateSchema>;
export type InvitationCreateInput = z.infer<typeof invitationCreateSchema>;
export type InvitationAcceptInput = z.infer<typeof invitationAcceptSchema>;
export type SchoolMembershipRoleUpdateInput = z.infer<
  typeof schoolMembershipRoleUpdateSchema
>;

export const notificationListQuerySchema = listQuerySchema.extend({
  isRead: z.coerce.boolean().optional(),
});

export const auditLogListQuerySchema = listQuerySchema.extend({
  entity: z.string().trim().min(1).optional(),
  entityId: databaseIdSchema.optional(),
});

export const scheduleRequestListQuerySchema = listQuerySchema.extend({
  requestStatus: scheduleRequestStatusSchema.optional(),
  teacherId: databaseIdSchema.optional(),
});

export const scheduleRequestMutationSchema = z
  .object({
    scheduleId: nullableDatabaseIdSchema.optional(),
    proposedTeacherId: databaseIdSchema.optional(),
    proposedClassId: databaseIdSchema.optional(),
    proposedSubjectId: databaseIdSchema.optional(),
    proposedRoomId: nullableDatabaseIdSchema.optional(),
    proposedTimeSlotId: databaseIdSchema.optional(),
    proposedDayOfWeek: dayOfWeekSchema.optional(),
    proposedNotes: z.string().trim().nullable().optional(),
    reason: nonEmptyStringSchema.max(1000),
  })
  .strict();

export const scheduleRequestUpdateSchema = scheduleRequestMutationSchema.partial();

export const scheduleRequestReviewSchema = z
  .object({
    comments: z.string().trim().nullable().optional(),
    overrideConflicts: z.boolean().default(false),
    proposedTeacherId: databaseIdSchema.optional(),
    proposedClassId: databaseIdSchema.optional(),
    proposedSubjectId: databaseIdSchema.optional(),
    proposedRoomId: nullableDatabaseIdSchema.optional(),
    proposedTimeSlotId: databaseIdSchema.optional(),
    proposedDayOfWeek: dayOfWeekSchema.optional(),
    proposedNotes: z.string().trim().nullable().optional(),
  })
  .strict();

export const conflictCheckSchema = z
  .object({
    schoolId: nullableDatabaseIdSchema.optional(),
    ownerId: nullableDatabaseIdSchema.optional(),
    scheduleId: nullableDatabaseIdSchema.optional(),
    teacherId: databaseIdSchema,
    classId: databaseIdSchema,
    subjectId: databaseIdSchema,
    roomId: nullableDatabaseIdSchema.optional(),
    timeSlotId: databaseIdSchema,
    dayOfWeek: dayOfWeekSchema,
  })
  .strict();

export type NotificationListQueryInput = z.infer<typeof notificationListQuerySchema>;
export type AuditLogListQueryInput = z.infer<typeof auditLogListQuerySchema>;
export type ScheduleRequestListQueryInput = z.infer<
  typeof scheduleRequestListQuerySchema
>;
export type ScheduleRequestMutationInput = z.infer<
  typeof scheduleRequestMutationSchema
>;
export type ScheduleRequestUpdateInput = z.infer<typeof scheduleRequestUpdateSchema>;
export type ScheduleRequestReviewInput = z.infer<typeof scheduleRequestReviewSchema>;
export type ConflictCheckInput = z.infer<typeof conflictCheckSchema>;

export const userCreateSchema = z
  .object({
    email: z.string().email(),
    passwordHash: z.string().min(20).nullable().optional(),
    googleId: optionalNullableStringSchema,
    role: platformUserRoleSchema.default("PersonalTeacher"),
    isActive: z.boolean().default(true),
  })
  .strict();

export const userUpdateSchema = userCreateSchema.partial();

export const teacherCreateSchema = z
  .object({
    schoolId: nullableDatabaseIdSchema.optional(),
    userId: databaseIdSchema,
    fullName: nonEmptyStringSchema.max(160),
    employeeCode: nonEmptyStringSchema.max(64),
    department: nonEmptyStringSchema.max(120),
    phone: optionalNullableStringSchema,
    avatar: z.string().url().nullable().optional(),
    color: colorSchema,
  })
  .strict();

export const teacherUpdateSchema = teacherCreateSchema.partial();

export type TeacherCreateInput = z.infer<typeof teacherCreateSchema>;
export type TeacherUpdateInput = z.infer<typeof teacherUpdateSchema>;

export const subjectCreateSchema = z
  .object({
    schoolId: nullableDatabaseIdSchema.optional(),
    name: nonEmptyStringSchema.max(160),
    shortCode: nonEmptyStringSchema.max(32),
    color: colorSchema,
  })
  .strict();

export const subjectUpdateSchema = subjectCreateSchema.partial();

export type SubjectCreateInput = z.infer<typeof subjectCreateSchema>;
export type SubjectUpdateInput = z.infer<typeof subjectUpdateSchema>;

export const roomCreateSchema = z
  .object({
    schoolId: nullableDatabaseIdSchema.optional(),
    roomNumber: nonEmptyStringSchema.max(64),
    building: nonEmptyStringSchema.max(120),
    capacity: z.number().int().min(1).max(1000),
    roomType: roomTypeSchema,
  })
  .strict();

export const roomUpdateSchema = roomCreateSchema.partial();

export type RoomCreateInput = z.infer<typeof roomCreateSchema>;
export type RoomUpdateInput = z.infer<typeof roomUpdateSchema>;

export const classCreateSchema = z
  .object({
    schoolId: nullableDatabaseIdSchema.optional(),
    name: nonEmptyStringSchema.max(80),
    section: z.string().trim().max(16),
    academicYear: nonEmptyStringSchema.max(24),
  })
  .strict();

export const classUpdateSchema = classCreateSchema.partial();

export type ClassCreateInput = z.infer<typeof classCreateSchema>;
export type ClassUpdateInput = z.infer<typeof classUpdateSchema>;

const timeSlotBaseSchema = z
  .object({
    schoolId: nullableDatabaseIdSchema.optional(),
    label: nonEmptyStringSchema.max(120).default("Period"),
    slotType: nonEmptyStringSchema.max(80).default("Period"),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    periodNumber: z.number().int().min(1).max(1000),
    startTime: z.coerce.date(),
    endTime: z.coerce.date(),
    isBreak: z.boolean().default(false),
  })
  .strict();

export const timeSlotCreateSchema = timeSlotBaseSchema.refine(
  (value) => value.endTime > value.startTime,
  {
    message: "endTime must be after startTime.",
    path: ["endTime"],
  },
);

export const timeSlotUpdateSchema = timeSlotBaseSchema.partial();

export type TimeSlotCreateInput = z.infer<typeof timeSlotCreateSchema>;
export type TimeSlotUpdateInput = z.infer<typeof timeSlotUpdateSchema>;

export const scheduleCreateSchema = z
  .object({
    schoolId: nullableDatabaseIdSchema.optional(),
    teacherId: databaseIdSchema,
    classId: databaseIdSchema,
    subjectId: databaseIdSchema,
    roomId: nullableDatabaseIdSchema.optional(),
    timeSlotId: databaseIdSchema,
    dayOfWeek: dayOfWeekSchema,
    status: scheduleStatusSchema.default("Published"),
    notes: z.string().trim().nullable().optional(),
  })
  .strict();

export const scheduleUpdateSchema = scheduleCreateSchema.partial();

export const scheduleRequestCreateSchema = z
  .object({
    schoolId: nullableDatabaseIdSchema.optional(),
    scheduleId: nullableDatabaseIdSchema.optional(),
    teacherId: databaseIdSchema,
    proposedTeacherId: nullableDatabaseIdSchema.optional(),
    proposedClassId: nullableDatabaseIdSchema.optional(),
    proposedSubjectId: nullableDatabaseIdSchema.optional(),
    proposedRoomId: nullableDatabaseIdSchema.optional(),
    proposedTimeSlotId: nullableDatabaseIdSchema.optional(),
    proposedDayOfWeek: dayOfWeekSchema.nullable().optional(),
    proposedNotes: z.string().trim().nullable().optional(),
    reason: nonEmptyStringSchema,
    requestStatus: scheduleRequestStatusSchema.default("Pending"),
    reviewedById: nullableDatabaseIdSchema.optional(),
    reviewedAt: z.coerce.date().nullable().optional(),
    comments: z.string().trim().nullable().optional(),
  })
  .strict();

export const legacyScheduleRequestUpdateSchema = scheduleRequestCreateSchema.partial();

export const notificationCreateSchema = z
  .object({
    schoolId: nullableDatabaseIdSchema.optional(),
    userId: databaseIdSchema,
    title: nonEmptyStringSchema.max(160),
    message: nonEmptyStringSchema,
    type: notificationTypeSchema.default("Info"),
    isRead: z.boolean().default(false),
  })
  .strict();

export const notificationUpdateSchema = notificationCreateSchema.partial();

export const auditLogCreateSchema = z
  .object({
    schoolId: nullableDatabaseIdSchema.optional(),
    actorId: databaseIdSchema,
    entity: nonEmptyStringSchema.max(120),
    entityId: databaseIdSchema,
    action: auditActionSchema,
    previousData: z.unknown().nullable().optional(),
    newData: z.unknown().nullable().optional(),
  })
  .strict();

export const auditLogUpdateSchema = auditLogCreateSchema.partial();

export const schoolSettingsCreateSchema = z
  .object({
    schoolId: nullableDatabaseIdSchema.optional(),
    singletonKey: z.literal("default").default("default"),
    schoolName: nonEmptyStringSchema.max(180),
    workingDays: z.array(dayOfWeekSchema).min(1).max(7),
    academicYear: nonEmptyStringSchema.max(24),
    defaultPeriodLength: z.number().int().min(1).max(240),
    timezone: nonEmptyStringSchema.max(80).default("UTC"),
    requireApprovalForTeacherEdits: z.boolean().default(true),
  })
  .strict();

export const schoolSettingsUpdateSchema = schoolSettingsCreateSchema.partial();

export type SchoolSettingsCreateInput = z.infer<typeof schoolSettingsCreateSchema>;
export type SchoolSettingsUpdateInput = z.infer<typeof schoolSettingsUpdateSchema>;

export const refreshTokenCreateSchema = z
  .object({
    userId: databaseIdSchema,
    tokenHash: z.string().min(32),
    expiresAt: z.coerce.date(),
    revokedAt: z.coerce.date().nullable().optional(),
  })
  .strict();

export const refreshTokenUpdateSchema = refreshTokenCreateSchema.partial();
