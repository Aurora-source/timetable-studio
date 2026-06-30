import type { Prisma } from "@prisma/client";
import type { z } from "zod";

import { getPrisma } from "../../config/prisma.js";
import type {
  ScheduleListQueryInput,
  scheduleCreateSchema,
  scheduleUpdateSchema,
} from "../../database/database.schemas.js";
import { ApiError } from "../../utils/api-error.js";
import type { SchoolScope } from "../../utils/school-scope.js";
import { assertSameSchool, emptyUuid } from "../../utils/school-scope.js";
import { conflictsService } from "./conflicts.service.js";

type AuthActor = {
  email: string;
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

type ScheduleCreateInput = z.infer<typeof scheduleCreateSchema>;
type ScheduleUpdateInput = z.infer<typeof scheduleUpdateSchema>;

const scheduleInclude = {
  teacher: {
    select: {
      id: true,
      fullName: true,
      employeeCode: true,
      department: true,
      color: true,
      userId: true,
    },
  },
  class: true,
  subject: true,
  room: true,
  timeSlot: true,
} as const satisfies Prisma.ScheduleInclude;

const schedulePublicInclude = {
  teacher: {
    select: {
      id: true,
      fullName: true,
      employeeCode: true,
      department: true,
      color: true,
    },
  },
  class: true,
  subject: true,
  room: true,
  timeSlot: true,
} as const satisfies Prisma.ScheduleInclude;

const getTeacherProfile = async (userId: string) => {
  const prisma = await getPrisma();

  return prisma.teacher.findUnique({
    select: {
      id: true,
    },
    where: {
      userId,
    },
  });
};

const ensureTeacherCanUseTeacherId = async (
  actor: AuthActor,
  teacherId: string,
): Promise<void> => {
  if (actor.role !== "Teacher" && actor.role !== "PersonalTeacher") {
    return;
  }

  const teacher = await getTeacherProfile(actor.userId);

  if (!teacher || teacher.id !== teacherId) {
    throw new ApiError(403, "SCHEDULE_FORBIDDEN", "Teachers can only edit their own schedule.");
  }
};

const ensureCanPublishDirectly = async (
  actor: AuthActor,
  scope: SchoolScope,
): Promise<void> => {
  if (actor.role !== "Teacher" && actor.role !== "PersonalTeacher") {
    return;
  }

  if (!scope.schoolId) {
    return;
  }

  const prisma = await getPrisma();
  const settings = await prisma.schoolSettings.findFirst({
    select: {
      requireApprovalForTeacherEdits: true,
    },
    where: {
      schoolId: scope.schoolId,
    },
  });

  if (settings?.requireApprovalForTeacherEdits ?? true) {
    throw new ApiError(
      403,
      "SCHEDULE_REQUIRES_APPROVAL",
      "Teachers must submit schedule requests for admin approval.",
    );
  }
};

const ensureNoScheduleConflicts = async (
  input: ScheduleCreateInput,
  scope: SchoolScope,
  scheduleId?: string,
): Promise<void> => {
  const conflicts = await conflictsService.checkScheduleConflicts({
    classId: input.classId,
    dayOfWeek: input.dayOfWeek,
    roomId: input.roomId,
    scheduleId,
    schoolId: scope.schoolId,
    ownerId: scope.ownerId,
    subjectId: input.subjectId,
    teacherId: input.teacherId,
    timeSlotId: input.timeSlotId,
  });

  if (conflicts.length > 0) {
    throw new ApiError(
      409,
      "SCHEDULE_CONFLICT",
      "The schedule has conflicts.",
      { conflicts },
    );
  }
};

const ensureCanEditExistingSchedule = async (
  actor: AuthActor,
  scheduleId: string,
  scope: SchoolScope,
  nextTeacherId?: string,
) => {
  const prisma = await getPrisma();
  const schedule = await prisma.schedule.findUnique({
    include: scheduleInclude,
    where: {
      id: scheduleId,
    },
  });

  if (!schedule) {
    throw new ApiError(404, "SCHEDULE_NOT_FOUND", "Schedule entry was not found.");
  }

  assertSameSchool(schedule.schoolId, scope);

  if (actor.role === "Teacher" || actor.role === "PersonalTeacher") {
    if (schedule.teacher.userId !== actor.userId) {
      throw new ApiError(
        403,
        "SCHEDULE_FORBIDDEN",
        "Teachers can only edit their own schedule.",
      );
    }

    if (nextTeacherId && nextTeacherId !== schedule.teacherId) {
      throw new ApiError(
        403,
        "SCHEDULE_FORBIDDEN",
        "Teachers cannot assign schedules to another teacher.",
      );
    }
  }

  return schedule;
};

export const schedulesService = {
  listSchedules: async ({
    classId,
    dayOfWeek,
    limit,
    offset,
    roomId,
    subjectId,
    status,
    teacherId,
    timeSlotId,
  }: ScheduleListQueryInput, scope: SchoolScope) => {
    const prisma = await getPrisma();

    return prisma.schedule.findMany({
      where: {
        classId,
        dayOfWeek,
        roomId,
        schoolId: scope.schoolId,
        subjectId,
        status,
        teacherId,
        timeSlotId,
        ...(scope.schoolId
          ? {}
          : {
              teacher: {
                userId: scope.ownerId ?? emptyUuid,
              },
            }),
      },
      orderBy: [
        { dayOfWeek: "asc" },
        { timeSlot: { periodNumber: "asc" } },
        { class: { name: "asc" } },
      ],
      skip: offset,
      take: limit,
      include: schedulePublicInclude,
    });
  },

  getSchedule: async (scheduleId: string, scope: SchoolScope) => {
    const prisma = await getPrisma();
    const schedule = await prisma.schedule.findUnique({
      include: schedulePublicInclude,
      where: {
        id: scheduleId,
      },
    });

    if (!schedule) {
      throw new ApiError(404, "SCHEDULE_NOT_FOUND", "Schedule entry was not found.");
    }

    assertSameSchool(schedule.schoolId, scope);

    return schedule;
  },

  createSchedule: async (actor: AuthActor, input: ScheduleCreateInput, scope: SchoolScope) => {
    const prisma = await getPrisma();

    await ensureCanPublishDirectly(actor, scope);
    await ensureTeacherCanUseTeacherId(actor, input.teacherId);
    await ensureNoScheduleConflicts(input, scope);

    return prisma.schedule.create({
      data: {
        ...input,
        roomId: input.roomId ?? null,
        schoolId: scope.schoolId,
      },
      include: schedulePublicInclude,
    });
  },

  updateSchedule: async (
    actor: AuthActor,
    scheduleId: string,
    input: ScheduleUpdateInput,
    scope: SchoolScope,
  ) => {
    const prisma = await getPrisma();

    await ensureCanPublishDirectly(actor, scope);
    await ensureCanEditExistingSchedule(actor, scheduleId, scope, input.teacherId);
    if (
      input.teacherId &&
      input.classId &&
      input.subjectId &&
      input.timeSlotId &&
      input.dayOfWeek
    ) {
      await ensureNoScheduleConflicts(input as ScheduleCreateInput, scope, scheduleId);
    }

    return prisma.schedule.update({
      data: {
        ...input,
        schoolId: undefined,
      },
      include: schedulePublicInclude,
      where: {
        id: scheduleId,
      },
    });
  },

  deleteSchedule: async (actor: AuthActor, scheduleId: string, scope: SchoolScope) => {
    const prisma = await getPrisma();

    await ensureCanPublishDirectly(actor, scope);
    await ensureCanEditExistingSchedule(actor, scheduleId, scope);

    await prisma.schedule.delete({
      where: {
        id: scheduleId,
      },
    });

    return {
      success: true,
    };
  },

  getEditableTeacherId: async (actor: AuthActor): Promise<string | null> => {
    if (actor.role !== "Teacher" && actor.role !== "PersonalTeacher") {
      return null;
    }

    const teacher = await getTeacherProfile(actor.userId);

    return teacher?.id ?? null;
  },
};
