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

  it("returns institution member counts to an owner", async () => {
    const memberships = [
      {
        createdAt: new Date(),
        id: createId(),
        role: "SchoolOwner" as const,
        schoolId,
        user: {
          email: "owner@example.test",
          id: ownerId,
          teacher: { fullName: "Owner" },
        },
        userId: ownerId,
      },
      {
        createdAt: new Date(),
        id: createId(),
        role: "Teacher" as const,
        schoolId,
        user: {
          email: "teacher@example.test",
          id: createId(),
          teacher: { fullName: "Teacher" },
        },
        userId: createId(),
      },
    ];
    const prisma = {
      invitation: {
        count: vi.fn().mockResolvedValue(2),
      },
      school: {
        findUnique: vi.fn().mockResolvedValue({
          id: schoolId,
          name: "Greenfield School",
        }),
      },
      schoolMembership: {
        findMany: vi.fn().mockResolvedValue(memberships),
        findUnique: vi.fn().mockResolvedValue({
          role: "SchoolOwner",
          schoolId,
          userId: ownerId,
        }),
      },
    };

    mockedGetPrisma.mockResolvedValue(
      prisma as unknown as Awaited<ReturnType<typeof getPrisma>>,
    );

    const result = await schoolsService.getInstitutionManagement({
      actorId: ownerId,
      schoolId,
    });

    expect(result.counts).toEqual({
      admins: 1,
      members: 2,
      pendingInvitations: 2,
      teachers: 1,
    });
  });

  it("does not allow a teacher to remove institution members", async () => {
    mockedGetPrisma.mockResolvedValue({
      schoolMembership: {
        findUnique: vi.fn().mockResolvedValue({
          role: "Teacher",
          schoolId,
          userId: ownerId,
        }),
      },
    } as unknown as Awaited<ReturnType<typeof getPrisma>>);

    await expect(
      schoolsService.removeInstitutionMember({
        actorId: ownerId,
        membershipId: createId(),
        schoolId,
      }),
    ).rejects.toMatchObject({
      code: "SCHOOL_FORBIDDEN",
      statusCode: 403,
    });
  });

  it("protects the institution owner from removal", async () => {
    const membershipId = createId();
    mockedGetPrisma.mockResolvedValue({
      schoolMembership: {
        findFirst: vi.fn().mockResolvedValue({
          id: membershipId,
          role: "SchoolOwner",
          schoolId,
          userId: ownerId,
        }),
        findUnique: vi.fn().mockResolvedValue({
          role: "SchoolOwner",
          schoolId,
          userId: ownerId,
        }),
      },
    } as unknown as Awaited<ReturnType<typeof getPrisma>>);

    await expect(
      schoolsService.removeInstitutionMember({
        actorId: ownerId,
        membershipId,
        schoolId,
      }),
    ).rejects.toMatchObject({
      code: "LAST_OWNER_PROTECTED",
      statusCode: 409,
    });
  });

  it("creates a timetable notification for each institution member", async () => {
    const createNotification = vi.fn(({ data }) => ({
      ...data,
      createdAt: new Date(),
      id: createId(),
      isRead: false,
    }));
    mockedGetPrisma.mockResolvedValue({
      notification: {
        create: createNotification,
      },
      schoolMembership: {
        findMany: vi.fn().mockResolvedValue([
          { userId: ownerId },
          { userId: "44444444-4444-4444-8444-444444444444" },
        ]),
        findUnique: vi.fn().mockResolvedValue({
          role: "SchoolOwner",
          schoolId,
          userId: ownerId,
        }),
      },
    } as unknown as Awaited<ReturnType<typeof getPrisma>>);

    await expect(
      schoolsService.notifyInstitutionMembers({
        actorId: ownerId,
        schoolId,
      }),
    ).resolves.toEqual({ notified: 2 });
    expect(createNotification).toHaveBeenCalledWith({
      data: expect.objectContaining({
        schoolId,
        title: "Timetable published",
      }),
    });
  });
});
