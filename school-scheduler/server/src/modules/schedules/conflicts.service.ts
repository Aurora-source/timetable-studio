import type { Prisma } from "@prisma/client";

import { getPrisma } from "../../config/prisma.js";
import type { ConflictCheckInput } from "../../database/database.schemas.js";
import { emptyUuid } from "../../utils/school-scope.js";

export type ScheduleConflictType =
  | "SchoolClosed"
  | "BreakPeriod"
  | "DuplicateEntry"
  | "TeacherOverlap"
  | "RoomOverlap"
  | "ClassOverlap";

export type ScheduleConflict = {
  type: ScheduleConflictType;
  message: string;
  scheduleId?: string;
  entity?: {
    id: string;
    label: string;
    kind: "teacher" | "room" | "class" | "timeSlot" | "school";
  };
};

const conflictScheduleInclude = {
  class: true,
  room: true,
  subject: true,
  teacher: true,
  timeSlot: true,
} as const satisfies Prisma.ScheduleInclude;

const isDifferentSchedule = (
  scheduleId: string,
  currentScheduleId: string | null | undefined,
): boolean => !currentScheduleId || scheduleId !== currentScheduleId;

export const conflictsService = {
  checkScheduleConflicts: async (
    input: ConflictCheckInput,
  ): Promise<ScheduleConflict[]> => {
    const prisma = await getPrisma();
    const [settings, timeSlot, schedules] = await Promise.all([
      prisma.schoolSettings.findFirst({
        where: {
          schoolId: input.schoolId ?? null,
        },
      }),
      prisma.timeSlot.findUnique({
        where: {
          id: input.timeSlotId,
        },
      }),
      prisma.schedule.findMany({
        include: conflictScheduleInclude,
        where: {
          dayOfWeek: input.dayOfWeek,
          schoolId: input.schoolId ?? null,
          status: "Published",
          timeSlotId: input.timeSlotId,
          ...(input.schoolId
            ? {}
            : {
                teacher: {
                  userId: input.ownerId ?? emptyUuid,
                },
              }),
        },
      }),
    ]);
    const conflicts: ScheduleConflict[] = [];

    if (settings && !settings.workingDays.includes(input.dayOfWeek)) {
      conflicts.push({
        entity: {
          id: settings.id,
          kind: "school",
          label: settings.schoolName,
        },
        message: `${input.dayOfWeek} is not a working day.`,
        type: "SchoolClosed",
      });
    }

    if (timeSlot?.isBreak) {
      conflicts.push({
        entity: {
          id: timeSlot.id,
          kind: "timeSlot",
          label: `Period ${timeSlot.periodNumber}`,
        },
        message: "Schedules cannot be assigned to break periods.",
        type: "BreakPeriod",
      });
    }

    for (const schedule of schedules) {
      if (!isDifferentSchedule(schedule.id, input.scheduleId)) {
        continue;
      }

      if (
        schedule.teacherId === input.teacherId &&
        schedule.classId === input.classId &&
        schedule.subjectId === input.subjectId &&
        schedule.roomId === input.roomId
      ) {
        conflicts.push({
          message: "This exact schedule entry already exists.",
          scheduleId: schedule.id,
          type: "DuplicateEntry",
        });
      }

      if (schedule.teacherId === input.teacherId) {
        conflicts.push({
          entity: {
            id: schedule.teacherId,
            kind: "teacher",
            label: schedule.teacher.fullName,
          },
          message: `${schedule.teacher.fullName} is already assigned at this time.`,
          scheduleId: schedule.id,
          type: "TeacherOverlap",
        });
      }

      if (
        input.roomId &&
        schedule.roomId === input.roomId &&
        schedule.room
      ) {
        conflicts.push({
          entity: {
            id: input.roomId,
            kind: "room",
            label: schedule.room.roomNumber,
          },
          message: `Room ${schedule.room.roomNumber} is occupied at this time.`,
          scheduleId: schedule.id,
          type: "RoomOverlap",
        });
      }

      if (schedule.classId === input.classId) {
        conflicts.push({
          entity: {
            id: schedule.classId,
            kind: "class",
            label: schedule.class.name,
          },
          message: `${schedule.class.name} already has a schedule at this time.`,
          scheduleId: schedule.id,
          type: "ClassOverlap",
        });
      }
    }

    return conflicts;
  },
};
