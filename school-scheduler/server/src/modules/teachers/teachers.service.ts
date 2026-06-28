import { getPrisma } from "../../config/prisma.js";
import type { ListQueryInput } from "../../database/database.schemas.js";
import { emptyUuid, type SchoolScope } from "../../utils/school-scope.js";

export const teachersService = {
  listTeachers: async ({ limit, offset }: ListQueryInput, scope: SchoolScope) => {
    const prisma = await getPrisma();

    return prisma.teacher.findMany({
      orderBy: [{ fullName: "asc" }],
      skip: offset,
      take: limit,
      where: scope.schoolId
        ? {
            schoolId: scope.schoolId,
          }
        : {
            schoolId: null,
            userId: scope.ownerId ?? emptyUuid,
          },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
          },
        },
      },
    });
  },
};
