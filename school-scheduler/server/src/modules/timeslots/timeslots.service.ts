import { getPrisma } from "../../config/prisma.js";
import type {
  ListQueryInput,
  TimeSlotCreateInput,
  TimeSlotUpdateInput,
} from "../../database/database.schemas.js";
import { ApiError } from "../../utils/api-error.js";
import type { SchoolScope } from "../../utils/school-scope.js";
import {
  assertSameWorkspace,
  createWorkspaceWhere,
  requireWorkspaceWriteAccess,
} from "../../utils/school-scope.js";

export const timeSlotsService = {
  listTimeSlots: async ({ limit, offset }: ListQueryInput, scope: SchoolScope) => {
    const prisma = await getPrisma();

    return prisma.timeSlot.findMany({
      orderBy: [{ sortOrder: "asc" }, { startTime: "asc" }],
      skip: offset,
      take: limit,
      where: createWorkspaceWhere(scope),
    });
  },

  createTimeSlot: async ({
    actorId,
    input,
    scope,
  }: {
    actorId: string;
    input: TimeSlotCreateInput;
    scope: SchoolScope;
  }) => {
    const prisma = await getPrisma();

    await requireWorkspaceWriteAccess({
      schoolId: scope.schoolId,
      userId: actorId,
    });

    return prisma.timeSlot.create({
      data: {
        endTime: input.endTime,
        isBreak: input.isBreak,
        label: input.label,
        ownerId: scope.schoolId ? null : actorId,
        periodNumber: input.periodNumber,
        schoolId: scope.schoolId,
        slotType: input.slotType,
        sortOrder: input.sortOrder,
        startTime: input.startTime,
      },
    });
  },

  updateTimeSlot: async ({
    actorId,
    input,
    scope,
    timeSlotId,
  }: {
    actorId: string;
    input: TimeSlotUpdateInput;
    scope: SchoolScope;
    timeSlotId: string;
  }) => {
    const prisma = await getPrisma();
    const timeSlot = await prisma.timeSlot.findUnique({
      where: {
        id: timeSlotId,
      },
    });

    if (!timeSlot) {
      throw new ApiError(404, "TIMESLOT_NOT_FOUND", "Time slot was not found.");
    }

    assertSameWorkspace(timeSlot, scope);
    await requireWorkspaceWriteAccess({
      schoolId: scope.schoolId,
      userId: actorId,
    });

    return prisma.timeSlot.update({
      data: {
        endTime: input.endTime,
        isBreak: input.isBreak,
        label: input.label,
        periodNumber: input.periodNumber,
        slotType: input.slotType,
        sortOrder: input.sortOrder,
        startTime: input.startTime,
      },
      where: {
        id: timeSlotId,
      },
    });
  },

  deleteTimeSlot: async ({
    actorId,
    scope,
    timeSlotId,
  }: {
    actorId: string;
    scope: SchoolScope;
    timeSlotId: string;
  }) => {
    const prisma = await getPrisma();
    const timeSlot = await prisma.timeSlot.findUnique({
      where: {
        id: timeSlotId,
      },
    });

    if (!timeSlot) {
      throw new ApiError(404, "TIMESLOT_NOT_FOUND", "Time slot was not found.");
    }

    assertSameWorkspace(timeSlot, scope);
    await requireWorkspaceWriteAccess({
      schoolId: scope.schoolId,
      userId: actorId,
    });

    await prisma.timeSlot.delete({
      where: {
        id: timeSlotId,
      },
    });

    return { success: true as const };
  },
};
