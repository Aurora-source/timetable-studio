import { getPrisma } from "../../config/prisma.js";
import type { ListQueryInput } from "../../database/database.schemas.js";
import type { SchoolScope } from "../../utils/school-scope.js";

export const roomsService = {
  listRooms: async ({ limit, offset }: ListQueryInput, scope: SchoolScope) => {
    const prisma = await getPrisma();

    return prisma.room.findMany({
      orderBy: [{ building: "asc" }, { roomNumber: "asc" }],
      skip: offset,
      take: limit,
      where: {
        schoolId: scope.schoolId,
      },
    });
  },
};
