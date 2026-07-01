import type { Prisma } from "@prisma/client";

import { getPrisma } from "../../config/prisma.js";
import type {
  ConflictCheckInput,
  ScheduleRequestListQueryInput,
  ScheduleRequestMutationInput,
  ScheduleRequestReviewInput,
  ScheduleRequestUpdateInput,
} from "../../database/database.schemas.js";
import { auditService } from "../audit/audit.service.js";
import { notificationsService } from "../notifications/notifications.service.js";
import { conflictsService } from "../schedules/conflicts.service.js";
import { ApiError } from "../../utils/api-error.js";
import { emitRealtimeEvent } from "../../utils/realtime.js";
import type { SchoolScope } from "../../utils/school-scope.js";
import { assertSameSchool, requireSchoolMembership } from "../../utils/school-scope.js";

type AuthActor = {
  role:
    | "PersonalTeacher"
    | "Teacher"
    | "SchoolAdmin"
    | "SchoolOwner"
    | "PlatformAdmin"
    | "Admin"
    | "SuperAdmin";
  userId: string;
};

const scheduleRequestInclude = {
  proposedClass: true,
  proposedRoom: true,
  proposedSubject: true,
  proposedTeacher: {
    select: {
      color: true,
      department: true,
      employeeCode: true,
      fullName: true,
      id: true,
      userId: true,
    },
  },
  proposedTimeSlot: true,
  reviewedBy: {
    select: {
      email: true,
      id: true,
      role: true,
    },
  },
  schedule: {
    include: {
      class: true,
      room: true,
      subject: true,
      teacher: true,
      timeSlot: true,
    },
  },
  teacher: {
    select: {
      color: true,
      department: true,
      employeeCode: true,
      fullName: true,
      id: true,
      userId: true,
    },
  },
} as const satisfies Prisma.ScheduleRequestInclude;

type IncludedScheduleRequest = Prisma.ScheduleRequestGetPayload<{
  include: typeof scheduleRequestInclude;
}>;

const toJson = (value: unknown): Prisma.InputJsonValue =>
  JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;

const isAdminActor = (actor: AuthActor): boolean =>
  actor.role === "SchoolAdmin" ||
  actor.role === "SchoolOwner" ||
  actor.role === "Admin" ||
  actor.role === "SuperAdmin";

const requireScopeAccess = async (actor: AuthActor, scope: SchoolScope): Promise<void> => {
  if (!scope.schoolId) {
    return;
  }

  await requireSchoolMembership({
    allowedRoles: isAdminActor(actor) ? ["SchoolOwner", "SchoolAdmin"] : undefined,
    schoolId: scope.schoolId,
    userId: actor.userId,
  });
};

const getTeacherProfile = async (userId: string) => {
  const prisma = await getPrisma();

  return prisma.teacher.findUnique({
    select: {
      id: true,
      userId: true,
    },
    where: {
      userId,
    },
  });
};

const requireTeacherProfile = async (actor: AuthActor) => {
  const teacher = await getTeacherProfile(actor.userId);

  if (!teacher) {
    throw new ApiError(403, "TEACHER_PROFILE_REQUIRED", "Teacher profile is required.");
  }

  return teacher;
};

const requirePendingRequest = async (requestId: string): Promise<IncludedScheduleRequest> => {
  const prisma = await getPrisma();
  const request = await prisma.scheduleRequest.findUnique({
    include: scheduleRequestInclude,
    where: {
      id: requestId,
    },
  });

  if (!request) {
    throw new ApiError(404, "SCHEDULE_REQUEST_NOT_FOUND", "Request was not found.");
  }

  if (request.requestStatus !== "Pending") {
    throw new ApiError(
      409,
      "SCHEDULE_REQUEST_CLOSED",
      "Only pending requests can be changed.",
    );
  }

  return request;
};

const ensureCanModifyRequest = async (
  actor: AuthActor,
  request: IncludedScheduleRequest,
): Promise<void> => {
  if (isAdminActor(actor)) {
    return;
  }

  const teacher = await requireTeacherProfile(actor);

  if (request.teacherId !== teacher.id) {
    throw new ApiError(403, "SCHEDULE_REQUEST_FORBIDDEN", "This request belongs to another teacher.");
  }
};

const ensureTeacherOwnsSchedule = async (
  actor: AuthActor,
  scheduleId: string | null | undefined,
): Promise<void> => {
  if (isAdminActor(actor) || !scheduleId) {
    return;
  }

  const prisma = await getPrisma();
  const teacher = await requireTeacherProfile(actor);
  const schedule = await prisma.schedule.findUnique({
    select: {
      teacherId: true,
    },
    where: {
      id: scheduleId,
    },
  });

  if (!schedule) {
    throw new ApiError(404, "SCHEDULE_NOT_FOUND", "Schedule entry was not found.");
  }

  if (schedule.teacherId !== teacher.id) {
    throw new ApiError(403, "SCHEDULE_REQUEST_FORBIDDEN", "Teachers can request changes only for their own schedule.");
  }
};

const resolveRequestScheduleInput = (
  request: IncludedScheduleRequest,
  overrides: Partial<ScheduleRequestReviewInput> = {},
): ConflictCheckInput => {
  const schedule = request.schedule;
  const teacherId =
    overrides.proposedTeacherId ?? request.proposedTeacherId ?? schedule?.teacherId;
  const classId = overrides.proposedClassId ?? request.proposedClassId ?? schedule?.classId;
  const subjectId =
    overrides.proposedSubjectId ?? request.proposedSubjectId ?? schedule?.subjectId;
  const roomId =
    Object.prototype.hasOwnProperty.call(overrides, "proposedRoomId")
      ? (overrides.proposedRoomId ?? null)
      : request.proposedRoomId;
  const timeSlotId =
    overrides.proposedTimeSlotId ?? request.proposedTimeSlotId ?? schedule?.timeSlotId;
  const dayOfWeek =
    overrides.proposedDayOfWeek ?? request.proposedDayOfWeek ?? schedule?.dayOfWeek;

  if (!teacherId || !classId || !subjectId || !timeSlotId || !dayOfWeek) {
    throw new ApiError(
      400,
      "SCHEDULE_REQUEST_INCOMPLETE",
      "A schedule request must include teacher, class, subject, time slot, and day.",
    );
  }

  return {
    classId,
    dayOfWeek,
    roomId,
    schoolId: request.schoolId,
    scheduleId: request.scheduleId,
    subjectId,
    teacherId,
    timeSlotId,
  };
};

const rejectConflicts = async (
  input: ConflictCheckInput,
  overrideConflicts: boolean,
): Promise<void> => {
  const conflicts = await conflictsService.checkScheduleConflicts(input);

  if (conflicts.length > 0 && !overrideConflicts) {
    throw new ApiError(
      409,
      "SCHEDULE_CONFLICT",
      "The proposed schedule has conflicts.",
      { conflicts },
    );
  }
};

export const scheduleRequestsService = {
  listScheduleRequests: async (
    actor: AuthActor,
    scope: SchoolScope,
    { limit, offset, requestStatus, teacherId }: ScheduleRequestListQueryInput,
  ) => {
    const prisma = await getPrisma();
    const ownTeacher = isAdminActor(actor) ? null : await requireTeacherProfile(actor);

    await requireScopeAccess(actor, scope);

    return prisma.scheduleRequest.findMany({
      include: scheduleRequestInclude,
      orderBy: {
        createdAt: "desc",
      },
      skip: offset,
      take: limit,
      where: {
        requestStatus,
        schoolId: scope.schoolId,
        teacherId: ownTeacher?.id ?? teacherId,
      },
    });
  },

  getScheduleRequest: async (actor: AuthActor, requestId: string, scope: SchoolScope) => {
    const request = await requirePendingRequest(requestId).catch(async (error: unknown) => {
      const prisma = await getPrisma();
      const closedRequest = await prisma.scheduleRequest.findUnique({
        include: scheduleRequestInclude,
        where: {
          id: requestId,
        },
      });

      if (!closedRequest) {
        throw error;
      }

      return closedRequest;
    });

    if (!isAdminActor(actor)) {
      await ensureCanModifyRequest(actor, request);
    }

    assertSameSchool(request.schoolId, scope);

    return request;
  },

  createScheduleRequest: async ({
    actor,
    input,
    ipAddress,
    scope,
  }: {
    actor: AuthActor;
    input: ScheduleRequestMutationInput;
    ipAddress?: string;
    scope: SchoolScope;
  }) => {
    const prisma = await getPrisma();
    await requireScopeAccess(actor, scope);
    const teacher = isAdminActor(actor)
      ? input.proposedTeacherId
        ? { id: input.proposedTeacherId }
        : await requireTeacherProfile(actor)
      : await requireTeacherProfile(actor);

    await ensureTeacherOwnsSchedule(actor, input.scheduleId);

    const draftRequest = {
      schedule: input.scheduleId
        ? await prisma.schedule.findUnique({
            include: {
              class: true,
              room: true,
              subject: true,
              teacher: true,
              timeSlot: true,
            },
            where: {
              id: input.scheduleId,
            },
          })
        : null,
      scheduleId: input.scheduleId ?? null,
      proposedClassId: input.proposedClassId ?? null,
      proposedDayOfWeek: input.proposedDayOfWeek ?? null,
      proposedRoomId: input.proposedRoomId ?? null,
      proposedSubjectId: input.proposedSubjectId ?? null,
      proposedTeacherId: input.proposedTeacherId ?? teacher.id,
      proposedTimeSlotId: input.proposedTimeSlotId ?? null,
      schoolId: scope.schoolId,
    } as IncludedScheduleRequest;

    await rejectConflicts(resolveRequestScheduleInput(draftRequest), isAdminActor(actor));

    const request = await prisma.scheduleRequest.create({
      data: {
        proposedClassId: input.proposedClassId,
        proposedDayOfWeek: input.proposedDayOfWeek,
        proposedNotes: input.proposedNotes,
        proposedRoomId: input.proposedRoomId,
        proposedSubjectId: input.proposedSubjectId,
        proposedTeacherId: input.proposedTeacherId ?? teacher.id,
        proposedTimeSlotId: input.proposedTimeSlotId,
        reason: input.reason,
        scheduleId: input.scheduleId,
        schoolId: scope.schoolId,
        teacherId: teacher.id,
      },
      include: scheduleRequestInclude,
    });

    await Promise.all([
      notificationsService.createAdminNotifications({
        message: `${request.teacher.fullName} submitted a schedule change request.`,
        schoolId: scope.schoolId,
        title: "New schedule request",
        type: "Request",
      }),
      auditService.createAuditLog({
        action: "Create",
        actorId: actor.userId,
        entity: "ScheduleRequest",
        entityId: request.id,
        ipAddress,
        schoolId: scope.schoolId,
        newData: toJson(request),
        reason: input.reason,
      }),
    ]);

    emitRealtimeEvent("request.created", request);

    return request;
  },

  updateScheduleRequest: async ({
    actor,
    input,
    ipAddress,
    requestId,
    scope,
  }: {
    actor: AuthActor;
    input: ScheduleRequestUpdateInput;
    ipAddress?: string;
    requestId: string;
    scope: SchoolScope;
  }) => {
    const prisma = await getPrisma();
    const currentRequest = await requirePendingRequest(requestId);

    await ensureCanModifyRequest(actor, currentRequest);
    assertSameSchool(currentRequest.schoolId, scope);

    const request = await prisma.scheduleRequest.update({
      data: input,
      include: scheduleRequestInclude,
      where: {
        id: requestId,
      },
    });

    await auditService.createAuditLog({
      action: "Update",
      actorId: actor.userId,
      entity: "ScheduleRequest",
      entityId: request.id,
      ipAddress,
      schoolId: scope.schoolId,
      newData: toJson(request),
      previousData: toJson(currentRequest),
      reason: input.reason,
    });

    emitRealtimeEvent("request.updated", request);

    return request;
  },

  cancelScheduleRequest: async ({
    actor,
    ipAddress,
    requestId,
    scope,
  }: {
    actor: AuthActor;
    ipAddress?: string;
    requestId: string;
    scope: SchoolScope;
  }) => {
    const prisma = await getPrisma();
    const currentRequest = await requirePendingRequest(requestId);

    await ensureCanModifyRequest(actor, currentRequest);
    assertSameSchool(currentRequest.schoolId, scope);

    const request = await prisma.scheduleRequest.update({
      data: {
        comments: "Cancelled by requester.",
        requestStatus: "Rejected",
        reviewedAt: new Date(),
      },
      include: scheduleRequestInclude,
      where: {
        id: requestId,
      },
    });

    await auditService.createAuditLog({
      action: "Reject",
      actorId: actor.userId,
      entity: "ScheduleRequest",
      entityId: request.id,
      ipAddress,
      schoolId: scope.schoolId,
      newData: toJson(request),
      previousData: toJson(currentRequest),
      reason: "Cancelled by requester.",
    });

    emitRealtimeEvent("request.updated", request);

    return request;
  },

  approveScheduleRequest: async ({
    actor,
    input,
    ipAddress,
    requestId,
    scope,
  }: {
    actor: AuthActor;
    input: ScheduleRequestReviewInput;
    ipAddress?: string;
    requestId: string;
    scope: SchoolScope;
  }) => {
    if (!isAdminActor(actor)) {
      throw new ApiError(403, "SCHEDULE_REQUEST_FORBIDDEN", "Only admins can approve requests.");
    }

    const prisma = await getPrisma();
    const currentRequest = await requirePendingRequest(requestId);
    await requireScopeAccess(actor, scope);
    assertSameSchool(currentRequest.schoolId, scope);
    const scheduleInput = resolveRequestScheduleInput(currentRequest, input);

    await rejectConflicts(scheduleInput, input.overrideConflicts);

    const notes =
      input.proposedNotes ?? currentRequest.proposedNotes ?? currentRequest.schedule?.notes ?? null;
    const updatedSchedule = currentRequest.scheduleId
      ? await prisma.schedule.update({
          data: {
            classId: scheduleInput.classId,
            dayOfWeek: scheduleInput.dayOfWeek,
            notes,
            roomId: scheduleInput.roomId,
            subjectId: scheduleInput.subjectId,
            teacherId: scheduleInput.teacherId,
            timeSlotId: scheduleInput.timeSlotId,
          },
          include: {
            class: true,
            room: true,
            subject: true,
            teacher: true,
            timeSlot: true,
          },
          where: {
            id: currentRequest.scheduleId,
          },
        })
      : await prisma.schedule.create({
          data: {
            classId: scheduleInput.classId,
            dayOfWeek: scheduleInput.dayOfWeek,
            notes,
            roomId: scheduleInput.roomId,
            subjectId: scheduleInput.subjectId,
            teacherId: scheduleInput.teacherId,
            timeSlotId: scheduleInput.timeSlotId,
            schoolId: scope.schoolId,
          },
          include: {
            class: true,
            room: true,
            subject: true,
            teacher: true,
            timeSlot: true,
          },
        });

    const request = await prisma.scheduleRequest.update({
      data: {
        comments: input.comments,
        proposedClassId: input.proposedClassId ?? currentRequest.proposedClassId,
        proposedDayOfWeek: input.proposedDayOfWeek ?? currentRequest.proposedDayOfWeek,
        proposedNotes: input.proposedNotes ?? currentRequest.proposedNotes,
        proposedRoomId: input.proposedRoomId ?? currentRequest.proposedRoomId,
        proposedSubjectId: input.proposedSubjectId ?? currentRequest.proposedSubjectId,
        proposedTeacherId: input.proposedTeacherId ?? currentRequest.proposedTeacherId,
        proposedTimeSlotId: input.proposedTimeSlotId ?? currentRequest.proposedTimeSlotId,
        requestStatus: "Approved",
        reviewedAt: new Date(),
        reviewedById: actor.userId,
        scheduleId: updatedSchedule.id,
      },
      include: scheduleRequestInclude,
      where: {
        id: requestId,
      },
    });

    await Promise.all([
      notificationsService.createNotification({
        message: input.comments ?? "Your schedule request was approved.",
        schoolId: scope.schoolId,
        title: "Schedule approved",
        type: "Success",
        userId: request.teacher.userId,
      }),
      auditService.createAuditLog({
        action: input.overrideConflicts ? "Override" : "Approve",
        actorId: actor.userId,
        entity: "ScheduleRequest",
        entityId: request.id,
        ipAddress,
        schoolId: scope.schoolId,
        newData: toJson({ request, schedule: updatedSchedule }),
        previousData: toJson(currentRequest),
        reason: input.comments,
      }),
    ]);

    emitRealtimeEvent("schedule.updated", updatedSchedule);
    emitRealtimeEvent("request.updated", request);

    return {
      request,
      schedule: updatedSchedule,
    };
  },

  rejectScheduleRequest: async ({
    actor,
    input,
    ipAddress,
    requestId,
    scope,
  }: {
    actor: AuthActor;
    input: ScheduleRequestReviewInput;
    ipAddress?: string;
    requestId: string;
    scope: SchoolScope;
  }) => {
    if (!isAdminActor(actor)) {
      throw new ApiError(403, "SCHEDULE_REQUEST_FORBIDDEN", "Only admins can reject requests.");
    }

    const prisma = await getPrisma();
    const currentRequest = await requirePendingRequest(requestId);
    await requireScopeAccess(actor, scope);
    assertSameSchool(currentRequest.schoolId, scope);
    const request = await prisma.scheduleRequest.update({
      data: {
        comments: input.comments,
        requestStatus: "Rejected",
        reviewedAt: new Date(),
        reviewedById: actor.userId,
      },
      include: scheduleRequestInclude,
      where: {
        id: requestId,
      },
    });

    await Promise.all([
      notificationsService.createNotification({
        message: input.comments ?? "Your schedule request was rejected.",
        schoolId: scope.schoolId,
        title: "Schedule rejected",
        type: "Warning",
        userId: request.teacher.userId,
      }),
      auditService.createAuditLog({
        action: "Reject",
        actorId: actor.userId,
        entity: "ScheduleRequest",
        entityId: request.id,
        ipAddress,
        schoolId: scope.schoolId,
        newData: toJson(request),
        previousData: toJson(currentRequest),
        reason: input.comments,
      }),
    ]);

    emitRealtimeEvent("request.updated", request);

    return request;
  },
};
