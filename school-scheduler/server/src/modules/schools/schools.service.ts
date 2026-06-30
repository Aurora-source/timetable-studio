import { createHash, randomBytes } from "node:crypto";
import type { Invitation } from "@prisma/client";

import { getPrisma } from "../../config/prisma.js";
import type {
  InvitationAcceptInput,
  InvitationCreateInput,
  ListQueryInput,
  SchoolCreateInput,
  SchoolMembershipRoleUpdateInput,
} from "../../database/database.schemas.js";
import { ApiError } from "../../utils/api-error.js";
import { emitRealtimeEvent } from "../../utils/realtime.js";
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

const validatePendingInvitation = (invitation: Invitation | null): Invitation => {
  if (!invitation) {
    throw new ApiError(404, "INVITATION_NOT_FOUND", "Invitation was not found.");
  }

  if (invitation.status === "Accepted") {
    throw new ApiError(
      409,
      "INVITATION_ALREADY_USED",
      "Invitation has already been used.",
    );
  }

  if (invitation.status !== "Pending" || invitation.expiresAt <= new Date()) {
    throw new ApiError(410, "INVITATION_EXPIRED", "Invitation has expired.");
  }

  return invitation;
};

const acceptInvitationRecord = async (
  userId: string,
  invitation: Invitation,
) => {
  const prisma = await getPrisma();
  const user = await prisma.user.findUnique({
    select: {
      email: true,
    },
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(401, "AUTH_REQUIRED", "Login is required.");
  }

  if (
    invitation.email &&
    invitation.email.toLowerCase() !== user.email.toLowerCase()
  ) {
    throw new ApiError(
      403,
      "INVITATION_EMAIL_MISMATCH",
      "This invitation was sent to another email address.",
    );
  }

  const existingMembership = await prisma.schoolMembership.findUnique({
    where: {
      schoolId_userId: {
        schoolId: invitation.schoolId,
        userId,
      },
    },
  });

  if (existingMembership) {
    throw new ApiError(
      409,
      "ALREADY_SCHOOL_MEMBER",
      "You are already a member of this institution.",
    );
  }

  return prisma.$transaction(async (transaction) => {
    const membership = await transaction.schoolMembership.create({
      data: {
        role: invitation.role,
        schoolId: invitation.schoolId,
        userId,
      },
      include: {
        school: true,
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

    return {
      invitation: acceptedInvitation,
      membership,
    };
  });
};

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
    const email = input.email?.trim().toLowerCase() || null;
    const recipient = email
      ? await prisma.user.findFirst({
          select: {
            id: true,
          },
          where: {
            email: {
              equals: email,
              mode: "insensitive",
            },
          },
        })
      : null;
    const result = await prisma.$transaction(async (transaction) => {
      const invitation = await transaction.invitation.create({
        data: {
          email,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          invitedById: actorId,
          role: input.role,
          schoolId,
          tokenHash: hashInvitationToken(token),
        },
      });
      const notification = recipient
        ? await transaction.notification.create({
            data: {
              message: "You have a pending institution invitation.",
              schoolId: null,
              title: "Institution invitation",
              type: "Info",
              userId: recipient.id,
            },
          })
        : null;

      return { invitation, notification };
    });

    if (result.notification) {
      emitRealtimeEvent("notification.created", result.notification);
    }

    return {
      invitation: result.invitation,
      token,
    };
  },

  listPendingInvitations: async (userId: string) => {
    const prisma = await getPrisma();
    const user = await prisma.user.findUnique({
      select: {
        email: true,
      },
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new ApiError(401, "AUTH_REQUIRED", "Login is required.");
    }

    return prisma.invitation.findMany({
      include: {
        school: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      where: {
        email: {
          equals: user.email,
          mode: "insensitive",
        },
        expiresAt: {
          gt: new Date(),
        },
        status: "Pending",
      },
    });
  },

  acceptInvitation: async (userId: string, input: InvitationAcceptInput) => {
    const prisma = await getPrisma();
    const tokenHash = hashInvitationToken(input.token);
    const invitation = validatePendingInvitation(
      await prisma.invitation.findUnique({
        where: {
          tokenHash,
        },
      }),
    );

    return acceptInvitationRecord(userId, invitation);
  },

  acceptInvitationById: async (userId: string, invitationId: string) => {
    const prisma = await getPrisma();
    const invitation = validatePendingInvitation(
      await prisma.invitation.findUnique({
        where: {
          id: invitationId,
        },
      }),
    );

    return acceptInvitationRecord(userId, invitation);
  },

  getInstitutionManagement: async ({
    actorId,
    schoolId,
  }: {
    actorId: string;
    schoolId: string;
  }) => {
    const prisma = await getPrisma();

    await requireSchoolMembership({
      allowedRoles: ["SchoolOwner", "SchoolAdmin"],
      schoolId,
      userId: actorId,
    });

    const [school, members, pendingInvitations] = await Promise.all([
      prisma.school.findUnique({
        select: {
          id: true,
          name: true,
        },
        where: {
          id: schoolId,
        },
      }),
      prisma.schoolMembership.findMany({
        include: {
          user: {
            select: {
              email: true,
              id: true,
              teacher: {
                select: {
                  fullName: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
        where: {
          schoolId,
        },
      }),
      prisma.invitation.count({
        where: {
          expiresAt: {
            gt: new Date(),
          },
          schoolId,
          status: "Pending",
        },
      }),
    ]);

    if (!school) {
      throw new ApiError(404, "SCHOOL_NOT_FOUND", "Institution was not found.");
    }

    return {
      counts: {
        admins: members.filter((member) =>
          ["SchoolOwner", "SchoolAdmin"].includes(member.role),
        ).length,
        members: members.length,
        pendingInvitations,
        teachers: members.filter((member) => member.role === "Teacher").length,
      },
      institution: school,
      members: members.map((member) => ({
        email: member.user.email,
        fullName: member.user.teacher?.fullName ?? member.user.email,
        id: member.id,
        joinedAt: member.createdAt,
        role: member.role,
        userId: member.userId,
      })),
    };
  },

  updateInstitutionMemberRole: async ({
    actorId,
    input,
    membershipId,
    schoolId,
  }: {
    actorId: string;
    input: SchoolMembershipRoleUpdateInput;
    membershipId: string;
    schoolId: string;
  }) => {
    const prisma = await getPrisma();

    await requireSchoolMembership({
      allowedRoles: ["SchoolOwner", "SchoolAdmin"],
      schoolId,
      userId: actorId,
    });

    const membership = await prisma.schoolMembership.findFirst({
      where: {
        id: membershipId,
        schoolId,
      },
    });

    if (!membership) {
      throw new ApiError(404, "MEMBERSHIP_NOT_FOUND", "Institution member was not found.");
    }

    if (membership.role === "SchoolOwner") {
      throw new ApiError(
        409,
        "LAST_OWNER_PROTECTED",
        "The institution owner role cannot be changed.",
      );
    }

    return prisma.schoolMembership.update({
      data: {
        role: input.role,
      },
      where: {
        id: membership.id,
      },
    });
  },

  removeInstitutionMember: async ({
    actorId,
    membershipId,
    schoolId,
  }: {
    actorId: string;
    membershipId: string;
    schoolId: string;
  }) => {
    const prisma = await getPrisma();

    await requireSchoolMembership({
      allowedRoles: ["SchoolOwner", "SchoolAdmin"],
      schoolId,
      userId: actorId,
    });

    const membership = await prisma.schoolMembership.findFirst({
      where: {
        id: membershipId,
        schoolId,
      },
    });

    if (!membership) {
      throw new ApiError(404, "MEMBERSHIP_NOT_FOUND", "Institution member was not found.");
    }

    if (membership.role === "SchoolOwner") {
      throw new ApiError(
        409,
        "LAST_OWNER_PROTECTED",
        "The institution owner cannot be removed.",
      );
    }

    await prisma.schoolMembership.delete({
      where: {
        id: membership.id,
      },
    });

    return { success: true as const };
  },

  notifyInstitutionMembers: async ({
    actorId,
    schoolId,
  }: {
    actorId: string;
    schoolId: string;
  }) => {
    const prisma = await getPrisma();

    await requireSchoolMembership({
      allowedRoles: ["SchoolOwner", "SchoolAdmin"],
      schoolId,
      userId: actorId,
    });

    const members = await prisma.schoolMembership.findMany({
      select: {
        userId: true,
      },
      where: {
        schoolId,
      },
    });
    const notifications = await Promise.all(
      members.map((member) =>
        prisma.notification.create({
          data: {
            message: "The institution timetable has been updated.",
            schoolId,
            title: "Timetable published",
            type: "Schedule",
            userId: member.userId,
          },
        }),
      ),
    );

    notifications.forEach((notification) => {
      emitRealtimeEvent("notification.created", notification);
    });

    return {
      notified: notifications.length,
    };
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
