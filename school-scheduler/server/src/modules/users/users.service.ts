import { getPrisma } from "../../config/prisma.js";
import type { ListQueryInput } from "../../database/database.schemas.js";

export const usersService = {
  listUsers: async ({ limit, offset }: ListQueryInput) => {
    const prisma = await getPrisma();

    return prisma.user.findMany({
      orderBy: [{ createdAt: "desc" }],
      skip: offset,
      take: limit,
      select: {
        id: true,
        email: true,
        googleId: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        teacher: {
          select: {
            id: true,
            fullName: true,
            employeeCode: true,
            department: true,
            color: true,
          },
        },
      },
    });
  },
};
