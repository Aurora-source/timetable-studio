import { getPrisma } from "../../config/prisma.js";
import type {
  ClassCreateInput,
  ClassUpdateInput,
  ListQueryInput,
} from "../../database/database.schemas.js";
import { ApiError } from "../../utils/api-error.js";
import type { SchoolScope } from "../../utils/school-scope.js";
import {
  assertSameWorkspace,
  createWorkspaceWhere,
  requireWorkspaceWriteAccess,
} from "../../utils/school-scope.js";

export const classesService = {
  listClasses: async ({ limit, offset }: ListQueryInput, scope: SchoolScope) => {
    const prisma = await getPrisma();

    return prisma.class.findMany({
      orderBy: [{ academicYear: "desc" }, { name: "asc" }, { section: "asc" }],
      skip: offset,
      take: limit,
      where: createWorkspaceWhere(scope),
    });
  },

  createClass: async ({
    actorId,
    input,
    scope,
  }: {
    actorId: string;
    input: ClassCreateInput;
    scope: SchoolScope;
  }) => {
    const prisma = await getPrisma();

    await requireWorkspaceWriteAccess({
      schoolId: scope.schoolId,
      userId: actorId,
    });

    return prisma.class.create({
      data: {
        academicYear: input.academicYear,
        name: input.name,
        ownerId: scope.schoolId ? null : actorId,
        schoolId: scope.schoolId,
        section: input.section,
      },
    });
  },

  updateClass: async ({
    actorId,
    classId,
    input,
    scope,
  }: {
    actorId: string;
    classId: string;
    input: ClassUpdateInput;
    scope: SchoolScope;
  }) => {
    const prisma = await getPrisma();
    const schoolClass = await prisma.class.findUnique({
      where: {
        id: classId,
      },
    });

    if (!schoolClass) {
      throw new ApiError(404, "CLASS_NOT_FOUND", "Class was not found.");
    }

    assertSameWorkspace(schoolClass, scope);
    await requireWorkspaceWriteAccess({
      schoolId: scope.schoolId,
      userId: actorId,
    });

    return prisma.class.update({
      data: {
        academicYear: input.academicYear,
        name: input.name,
        section: input.section,
      },
      where: {
        id: classId,
      },
    });
  },

  deleteClass: async ({
    actorId,
    classId,
    scope,
  }: {
    actorId: string;
    classId: string;
    scope: SchoolScope;
  }) => {
    const prisma = await getPrisma();
    const schoolClass = await prisma.class.findUnique({
      where: {
        id: classId,
      },
    });

    if (!schoolClass) {
      throw new ApiError(404, "CLASS_NOT_FOUND", "Class was not found.");
    }

    assertSameWorkspace(schoolClass, scope);
    await requireWorkspaceWriteAccess({
      schoolId: scope.schoolId,
      userId: actorId,
    });

    await prisma.class.delete({
      where: {
        id: classId,
      },
    });

    return { success: true as const };
  },
};
