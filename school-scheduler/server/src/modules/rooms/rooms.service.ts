import { getPrisma } from "../../config/prisma.js";
import type { ListQueryInput } from "../../database/database.schemas.js";

export const roomsService = {
  listRooms: async ({ limit, offset }: ListQueryInput) => {
    const prisma = await getPrisma();

    return prisma.room.findMany({
      orderBy: [{ building: "asc" }, { roomNumber: "asc" }],
      skip: offset,
      take: limit,
    });
  },
};
