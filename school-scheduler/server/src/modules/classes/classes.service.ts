import { getPrisma } from "../../config/prisma.js";
import type { ListQueryInput } from "../../database/database.schemas.js";

export const classesService = {
  listClasses: async ({ limit, offset }: ListQueryInput) => {
    const prisma = await getPrisma();

    return prisma.class.findMany({
      orderBy: [{ academicYear: "desc" }, { name: "asc" }, { section: "asc" }],
      skip: offset,
      take: limit,
    });
  },
};
