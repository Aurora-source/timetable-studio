import type { Request } from "express";

import { getPrisma } from "../config/prisma.js";
import { databaseIdSchema } from "../database/database.schemas.js";
import { ApiError } from "./api-error.js";

export type SchoolScope = {
  schoolId: string | null;
};

export type SchoolRole = "SchoolOwner" | "SchoolAdmin" | "Teacher";

export const getSchoolScopeFromRequest = (request: Request): SchoolScope => {
  const rawSchoolId = request.header("x-school-id");

  if (!rawSchoolId || rawSchoolId === "personal") {
    return { schoolId: null };
  }

  return { schoolId: databaseIdSchema.parse(rawSchoolId) };
};

export const requireSchoolMembership = async ({
  allowedRoles,
  schoolId,
  userId,
}: {
  allowedRoles?: SchoolRole[];
  schoolId: string;
  userId: string;
}) => {
  const prisma = await getPrisma();
  const membership = await prisma.schoolMembership.findUnique({
    where: {
      schoolId_userId: {
        schoolId,
        userId,
      },
    },
  });

  if (!membership) {
    throw new ApiError(403, "SCHOOL_FORBIDDEN", "You do not belong to this school.");
  }

  if (allowedRoles && !allowedRoles.includes(membership.role)) {
    throw new ApiError(403, "SCHOOL_FORBIDDEN", "Your school role cannot perform this action.");
  }

  return membership;
};

export const assertSameSchool = (
  actualSchoolId: string | null,
  scope: SchoolScope,
): void => {
  if (actualSchoolId !== scope.schoolId) {
    throw new ApiError(404, "TENANT_RESOURCE_NOT_FOUND", "Resource was not found.");
  }
};
