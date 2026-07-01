import { Prisma } from "@prisma/client";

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

const throwWorkspaceConflict = (field: "periodNumber" | "sortOrder"): never => {
  if (field === "sortOrder") {
    throw new ApiError(
      409,
      "TIMESLOT_ORDER_CONFLICT",
      "Time slot order already exists in this workspace.",
    );
  }

  throw new ApiError(
    409,
    "TIMESLOT_PERIOD_CONFLICT",
    "Time slot period already exists in this workspace.",
  );
};

const validateWorkspaceUniqueness = async ({
  excludeId,
  periodNumber,
  scope,
  sortOrder,
}: {
  excludeId?: string;
  periodNumber: number;
  scope: SchoolScope;
  sortOrder: number;
}) => {
  const prisma = await getPrisma();
  const duplicate = await prisma.timeSlot.findFirst({
    select: {
      periodNumber: true,
      sortOrder: true,
    },
    where: {
      ...createWorkspaceWhere(scope),
      ...(excludeId ? { id: { not: excludeId } } : {}),
      OR: [{ periodNumber }, { sortOrder }],
    },
  });

  if (duplicate?.sortOrder === sortOrder) {
    throwWorkspaceConflict("sortOrder");
  }

  if (duplicate?.periodNumber === periodNumber) {
    throwWorkspaceConflict("periodNumber");
  }
};

const handleUniqueConstraintError = (error: unknown): never => {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    const target = Array.isArray(error.meta?.target)
      ? error.meta.target.map(String)
      : [];

    throwWorkspaceConflict(
      target.some((field) => field.includes("sort_order") || field.includes("sortOrder"))
        ? "sortOrder"
        : "periodNumber",
    );
  }

  throw error;
};

export const timeSlotsService = {
  listTimeSlots: async ({ limit, offset }: ListQueryInput, scope: SchoolScope) => {
    const prisma = await getPrisma();

    return prisma.timeSlot.findMany({
      orderBy: [{ startTime: "asc" }, { sortOrder: "asc" }],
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

    await validateWorkspaceUniqueness({
      periodNumber: input.periodNumber,
      scope,
      sortOrder: input.sortOrder,
    });

    try {
      return await prisma.timeSlot.create({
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
    } catch (error) {
      return handleUniqueConstraintError(error);
    }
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

    await validateWorkspaceUniqueness({
      excludeId: timeSlotId,
      periodNumber: input.periodNumber ?? timeSlot.periodNumber,
      scope,
      sortOrder: input.sortOrder ?? timeSlot.sortOrder,
    });

    try {
      return await prisma.timeSlot.update({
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
    } catch (error) {
      return handleUniqueConstraintError(error);
    }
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

    const scheduleCount = await prisma.schedule.count({
      where: {
        timeSlotId,
      },
    });

    if (scheduleCount > 0) {
      throw new ApiError(
        409,
        "TIMESLOT_IN_USE",
        "This time slot is used by schedules. Remove or move those schedules before deleting it.",
        { scheduleCount },
      );
    }

    try {
      await prisma.timeSlot.delete({
        where: {
          id: timeSlotId,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2003"
      ) {
        throw new ApiError(
          409,
          "TIMESLOT_IN_USE",
          "This time slot is used by schedules. Remove or move those schedules before deleting it.",
        );
      }

      throw error;
    }

    return { success: true as const };
  },
};
