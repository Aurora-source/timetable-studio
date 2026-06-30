import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPrisma } from "../../config/prisma.js";
import type { SchoolCreateInput } from "../../database/database.schemas.js";
import { createId } from "../../utils/id.js";
import { schoolsService } from "./schools.service.js";

vi.mock("../../config/prisma.js", () => ({
  getPrisma: vi.fn(),
}));

const mockedGetPrisma = vi.mocked(getPrisma);
const ownerId = "11111111-1111-4111-8111-111111111111";
const schoolId = "22222222-2222-4222-8222-222222222222";

const input: SchoolCreateInput = {
  academicYear: "2026-2027",
  country: "India",
  logo: null,
  name: "Greenfield School",
  requireApprovalForTeacherEdits: true,
  timezone: "Asia/Kolkata",
  workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
};

describe("schoolsService", () => {
  beforeEach(() => {
    mockedGetPrisma.mockReset();
  });

  it("returns the school, owner membership, and active role", async () => {
    const school = {
      academicYear: input.academicYear,
      country: input.country,
      createdAt: new Date(),
      id: schoolId,
      isActive: true,
      logo: input.logo,
      name: input.name,
      ownerId,
      slug: "greenfield-school-test",
      timezone: input.timezone,
      updatedAt: new Date(),
    };
    const membership = {
      createdAt: new Date(),
      id: createId(),
      role: "SchoolOwner" as const,
      school,
      schoolId,
      updatedAt: new Date(),
      userId: ownerId,
    };
    const transaction = {
      school: {
        create: vi.fn().mockResolvedValue(school),
      },
      schoolMembership: {
        create: vi.fn().mockResolvedValue(membership),
      },
      user: {
        update: vi.fn().mockResolvedValue({}),
      },
    };
    const runTransaction = vi.fn(
      async (callback: (client: typeof transaction) => Promise<unknown>) =>
        callback(transaction),
    );

    mockedGetPrisma.mockResolvedValue({
      $transaction: runTransaction,
    } as unknown as Awaited<ReturnType<typeof getPrisma>>);

    const result = await schoolsService.createSchool(ownerId, input);

    expect(result).toEqual({
      activeRole: "SchoolOwner",
      membership,
      school,
    });
    expect(result.membership.schoolId).toBe(schoolId);
    expect(result.school.name).toBe("Greenfield School");
    expect(runTransaction).toHaveBeenCalledOnce();
    expect(transaction.school.create).toHaveBeenCalledOnce();
    expect(transaction.schoolMembership.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          schoolId,
          userId: ownerId,
        }),
      }),
    );
    expect(transaction.user.update).not.toHaveBeenCalled();
  });

  it("creates a personal notification for an existing invite recipient", async () => {
    const recipientId = "44444444-4444-4444-8444-444444444444";
    const invitation = {
      acceptedAt: null,
      acceptedById: null,
      createdAt: new Date(),
      email: "teacher@example.test",
      expiresAt: new Date(Date.now() + 60_000),
      id: createId(),
      invitedById: ownerId,
      role: "Teacher" as const,
      schoolId,
      status: "Pending" as const,
      tokenHash: "token-hash",
      updatedAt: new Date(),
    };
    const notification = {
      createdAt: new Date(),
      id: createId(),
      isRead: false,
      message: "You have a pending institution invitation.",
      schoolId: null,
      title: "Institution invitation",
      type: "Info" as const,
      userId: recipientId,
    };
    const transaction = {
      invitation: {
        create: vi.fn().mockResolvedValue(invitation),
      },
      notification: {
        create: vi.fn().mockResolvedValue(notification),
      },
    };
    const prisma = {
      $transaction: async (
        callback: (client: typeof transaction) => Promise<unknown>,
      ) => callback(transaction),
      schoolMembership: {
        findUnique: vi.fn().mockResolvedValue({
          role: "SchoolOwner",
          schoolId,
          userId: ownerId,
        }),
      },
      user: {
        findFirst: vi.fn().mockResolvedValue({ id: recipientId }),
      },
    };

    mockedGetPrisma.mockResolvedValue(
      prisma as unknown as Awaited<ReturnType<typeof getPrisma>>,
    );

    await schoolsService.createInvitation({
      actorId: ownerId,
      input: {
        email: "teacher@example.test",
        role: "Teacher",
      },
      schoolId,
    });

    expect(transaction.notification.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        schoolId: null,
        userId: recipientId,
      }),
    });
  });
});
