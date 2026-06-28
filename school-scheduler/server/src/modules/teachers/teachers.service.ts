import { getPrisma } from "../../config/prisma.js";
import type { ListQueryInput } from "../../database/database.schemas.js";

export const teachersService = {
  listTeachers: async ({ limit, offset }: ListQueryInput) => {
    const prisma = await getPrisma();

    return prisma.teacher.findMany({
      orderBy: [{ fullName: "asc" }],
      skip: offset,
      take: limit,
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
