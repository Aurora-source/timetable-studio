import { getPrisma } from "../../config/prisma.js";
import type { ListQueryInput } from "../../database/database.schemas.js";

export const timeSlotsService = {
  listTimeSlots: async ({ limit, offset }: ListQueryInput) => {
    const prisma = await getPrisma();

    return prisma.timeSlot.findMany({
      orderBy: [{ periodNumber: "asc" }],
      skip: offset,
      take: limit,
    });
  },
};
