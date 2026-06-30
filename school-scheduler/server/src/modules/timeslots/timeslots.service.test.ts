import type { TimeSlot } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPrisma } from "../../config/prisma.js";
import type { TimeSlotCreateInput } from "../../database/database.schemas.js";
import type { ApiError } from "../../utils/api-error.js";
import { createId } from "../../utils/id.js";
import type { SchoolScope } from "../../utils/school-scope.js";
import { timeSlotsService } from "./timeslots.service.js";

vi.mock("../../config/prisma.js", () => ({
  getPrisma: vi.fn(),
}));

const mockedGetPrisma = vi.mocked(getPrisma);
const ownerId = "11111111-1111-4111-8111-111111111111";
const schoolAId = "22222222-2222-4222-8222-222222222222";
const schoolBId = "33333333-3333-4333-8333-333333333333";

type TimeSlotWhere = {
  id?: { not: string };
  ownerId?: string;
  schoolId?: string;
  OR?: Array<{ periodNumber?: number; sortOrder?: number }>;
};

const baseInput: TimeSlotCreateInput = {
  endTime: new Date("1970-01-01T09:15:00.000Z"),
  isBreak: false,
  label: "Period 1",
  periodNumber: 1,
  slotType: "Period",
  sortOrder: 1,
  startTime: new Date("1970-01-01T08:30:00.000Z"),
};

const createTestPrisma = (
  timeSlots: TimeSlot[],
  usedTimeSlotIds = new Set<string>(),
) => ({
  schedule: {
    count: async ({ where }: { where: { timeSlotId: string } }) =>
      usedTimeSlotIds.has(where.timeSlotId) ? 1 : 0,
  },
  schoolMembership: {
    findUnique: async ({
      where,
    }: {
      where: { schoolId_userId: { schoolId: string; userId: string } };
    }) => ({
      createdAt: new Date(),
      id: createId(),
      role: "SchoolOwner" as const,
      schoolId: where.schoolId_userId.schoolId,
      updatedAt: new Date(),
      userId: where.schoolId_userId.userId,
    }),
  },
  timeSlot: {
    create: async ({ data }: { data: Omit<TimeSlot, "createdAt" | "id" | "updatedAt"> }) => {
      const timeSlot: TimeSlot = {
        ...data,
        createdAt: new Date(),
        id: createId(),
        updatedAt: new Date(),
      };

      timeSlots.push(timeSlot);

      return timeSlot;
    },
    findFirst: async ({ where }: { where: TimeSlotWhere }) =>
      timeSlots.find(
        (timeSlot) =>
          (where.schoolId === undefined || timeSlot.schoolId === where.schoolId) &&
          (where.ownerId === undefined || timeSlot.ownerId === where.ownerId) &&
          (where.id?.not === undefined || timeSlot.id !== where.id.not) &&
          (where.OR?.some(
            (condition) =>
              (condition.periodNumber !== undefined &&
                timeSlot.periodNumber === condition.periodNumber) ||
              (condition.sortOrder !== undefined &&
                timeSlot.sortOrder === condition.sortOrder),
          ) ??
            true),
      ) ?? null,
    findUnique: async ({ where }: { where: { id: string } }) =>
      timeSlots.find((timeSlot) => timeSlot.id === where.id) ?? null,
    delete: async ({ where }: { where: { id: string } }) => {
      const index = timeSlots.findIndex((timeSlot) => timeSlot.id === where.id);

      if (index < 0) {
        throw new Error("Time slot was not found.");
      }

      const [deleted] = timeSlots.splice(index, 1);

      if (!deleted) {
        throw new Error("Time slot delete failed.");
      }

      return deleted;
    },
  },
});

const setup = (usedTimeSlotIds = new Set<string>()) => {
  const timeSlots: TimeSlot[] = [];

  mockedGetPrisma.mockResolvedValue(
    createTestPrisma(timeSlots, usedTimeSlotIds) as unknown as Awaited<
      ReturnType<typeof getPrisma>
    >,
  );

  return timeSlots;
};

const createTimeSlot = (
  scope: SchoolScope,
  input: TimeSlotCreateInput = baseInput,
) =>
  timeSlotsService.createTimeSlot({
    actorId: ownerId,
    input,
    scope,
  });

describe("timeSlotsService", () => {
  beforeEach(() => {
    mockedGetPrisma.mockReset();
  });

  it("creates Period 1 in a personal workspace", async () => {
    setup();

    const timeSlot = await createTimeSlot({ ownerId, schoolId: null });

    expect(timeSlot.ownerId).toBe(ownerId);
    expect(timeSlot.schoolId).toBeNull();
    expect(timeSlot.periodNumber).toBe(1);
  });

  it("allows two schools to each create Period 1", async () => {
    const timeSlots = setup();

    await createTimeSlot({ schoolId: schoolAId });
    await createTimeSlot({ schoolId: schoolBId });

    expect(timeSlots).toHaveLength(2);
    expect(timeSlots.map((timeSlot) => timeSlot.schoolId)).toEqual([
      schoolAId,
      schoolBId,
    ]);
  });

  it("returns a friendly conflict for duplicate sort order in one workspace", async () => {
    setup();
    const scope = { ownerId, schoolId: null };

    await createTimeSlot(scope);

    await expect(
      createTimeSlot(scope, {
        ...baseInput,
        label: "Period 2",
        periodNumber: 2,
      }),
    ).rejects.toMatchObject({
      code: "TIMESLOT_ORDER_CONFLICT",
      message: "Time slot order already exists in this workspace.",
      statusCode: 409,
    } satisfies Partial<ApiError>);
  });

  it("returns a friendly conflict for duplicate period number in one workspace", async () => {
    setup();
    const scope = { ownerId, schoolId: null };

    await createTimeSlot(scope);

    await expect(
      createTimeSlot(scope, {
        ...baseInput,
        label: "Another Period 1",
        sortOrder: 2,
      }),
    ).rejects.toMatchObject({
      code: "TIMESLOT_PERIOD_CONFLICT",
      message: "Time slot period already exists in this workspace.",
      statusCode: 409,
    } satisfies Partial<ApiError>);
  });

  it("returns 409 when deleting a time slot used by schedules", async () => {
    const usedTimeSlotIds = new Set<string>();
    setup(usedTimeSlotIds);
    const timeSlot = await createTimeSlot({ ownerId, schoolId: null });

    usedTimeSlotIds.add(timeSlot.id);

    await expect(
      timeSlotsService.deleteTimeSlot({
        actorId: ownerId,
        scope: { ownerId, schoolId: null },
        timeSlotId: timeSlot.id,
      }),
    ).rejects.toMatchObject({
      code: "TIMESLOT_IN_USE",
      statusCode: 409,
    } satisfies Partial<ApiError>);
  });

  it("deletes an unused time slot", async () => {
    const timeSlots = setup();
    const timeSlot = await createTimeSlot({ ownerId, schoolId: null });

    await expect(
      timeSlotsService.deleteTimeSlot({
        actorId: ownerId,
        scope: { ownerId, schoolId: null },
        timeSlotId: timeSlot.id,
      }),
    ).resolves.toEqual({ success: true });
    expect(timeSlots).toHaveLength(0);
  });
});
