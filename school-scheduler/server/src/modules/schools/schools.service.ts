import { createHash, randomBytes } from "node:crypto";

import { getPrisma } from "../../config/prisma.js";
import type {
  InvitationAcceptInput,
  InvitationCreateInput,
  ListQueryInput,
  SchoolCreateInput,
} from "../../database/database.schemas.js";
import { ApiError } from "../../utils/api-error.js";
import { requireSchoolMembership } from "../../utils/school-scope.js";

const createSlug = (name: string): string =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);

const hashInvitationToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

const createInvitationToken = (): string => randomBytes(32).toString("base64url");

export const schoolsService = {
  listMySchools: async (userId: string) => {
    const prisma = await getPrisma();

    return prisma.schoolMembership.findMany({
      include: {
        school: true,
      },
      orderBy: {
        createdAt: "asc",
      },
      where: {
        userId,
      },
    });
  },

  listPlatformSchools: async ({ limit, offset }: ListQueryInput) => {
    const prisma = await getPrisma();

    return prisma.school.findMany({
      orderBy: {
        createdAt: "desc",
      },
      skip: offset,
      take: limit,
      include: {
        owner: {
          select: {
            email: true,
            id: true,
          },
        },
        _count: {
          select: {
            memberships: true,
          },
        },
      },
    });
  },

  createSchool: async (ownerId: string, input: SchoolCreateInput) => {
    const prisma = await getPrisma();
    const baseSlug = createSlug(input.name);
    const slug = `${baseSlug}-${randomBytes(3).toString("hex")}`;

    return prisma.$transaction(async (transaction) => {
      const school = await transaction.school.create({
        data: {
          academicYear: input.academicYear,
          country: input.country,
          logo: input.logo,
          name: input.name,
          ownerId,
          slug,
          timezone: input.timezone,
          settings: {
            create: {
              academicYear: input.academicYear,
              defaultPeriodLength: 45,
              requireApprovalForTeacherEdits: input.requireApprovalForTeacherEdits,
              schoolName: input.name,
              singletonKey: `school-${slug}`,
              timezone: input.timezone,
              workingDays: input.workingDays,
            },
          },
        },
      });

      const membership = await transaction.schoolMembership.create({
        data: {
          role: "SchoolOwner",
          schoolId: school.id,
          userId: ownerId,
        },
        include: {
          school: true,
        },
      });

      await transaction.user.update({
        data: {
          role: "SchoolOwner",
        },
        where: {
          id: ownerId,
        },
      });

      return {
        activeRole: membership.role,
        membership,
        school: membership.school,
      };
    });
  },

  createInvitation: async ({
    actorId,
    input,
    schoolId,
  }: {
    actorId: string;
    input: InvitationCreateInput;
    schoolId: string;
  }) => {
    const prisma = await getPrisma();

    await requireSchoolMembership({
      allowedRoles: ["SchoolOwner", "SchoolAdmin"],
      schoolId,
      userId: actorId,
    });

    const token = createInvitationToken();
    const invitation = await prisma.invitation.create({
      data: {
        email: input.email,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        invitedById: actorId,
        role: input.role,
        schoolId,
        tokenHash: hashInvitationToken(token),
      },
    });

    return {
      invitation,
      token,
    };
  },

  acceptInvitation: async (userId: string, input: InvitationAcceptInput) => {
    const prisma = await getPrisma();
    const tokenHash = hashInvitationToken(input.token);
    const invitation = await prisma.invitation.findUnique({
      where: {
        tokenHash,
      },
    });

    if (!invitation || invitation.status !== "Pending" || invitation.expiresAt <= new Date()) {
      throw new ApiError(400, "INVITATION_INVALID", "Invitation is invalid or expired.");
    }

    return prisma.$transaction(async (transaction) => {
      await transaction.schoolMembership.upsert({
        create: {
          role: invitation.role,
          schoolId: invitation.schoolId,
          userId,
        },
        update: {
          role: invitation.role,
        },
        where: {
          schoolId_userId: {
            schoolId: invitation.schoolId,
            userId,
          },
        },
      });

      const acceptedInvitation = await transaction.invitation.update({
        data: {
          acceptedAt: new Date(),
          acceptedById: userId,
          status: "Accepted",
        },
        where: {
          id: invitation.id,
        },
      });

      await transaction.user.update({
        data: {
          role: invitation.role,
        },
        where: {
          id: userId,
        },
      });

      return acceptedInvitation;
    });
  },

  deactivateSchool: async (schoolId: string) => {
    const prisma = await getPrisma();

    return prisma.school.update({
      data: {
        isActive: false,
      },
      where: {
        id: schoolId,
      },
    });
  },
};
