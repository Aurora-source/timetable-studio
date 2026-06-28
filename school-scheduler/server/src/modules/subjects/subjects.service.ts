import { getPrisma } from "../../config/prisma.js";
import type { ListQueryInput } from "../../database/database.schemas.js";

export const subjectsService = {
  listSubjects: async ({ limit, offset }: ListQueryInput) => {
    const prisma = await getPrisma();

    return prisma.subject.findMany({
      orderBy: [{ name: "asc" }],
      skip: offset,
      take: limit,
    });
  },
};
