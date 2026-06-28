import { getPrisma } from "../../config/prisma.js";
import type { ScheduleListQueryInput } from "../../database/database.schemas.js";

export const schedulesService = {
  listSchedules: async ({
    classId,
    dayOfWeek,
    limit,
    offset,
    roomId,
    status,
    teacherId,
  }: ScheduleListQueryInput) => {
    const prisma = await getPrisma();

    return prisma.schedule.findMany({
      where: {
        classId,
        dayOfWeek,
        roomId,
        status,
        teacherId,
      },
      orderBy: [
        { dayOfWeek: "asc" },
        { timeSlot: { periodNumber: "asc" } },
        { class: { name: "asc" } },
      ],
      skip: offset,
      take: limit,
      include: {
        teacher: {
          select: {
            id: true,
            fullName: true,
            employeeCode: true,
            department: true,
            color: true,
          },
        },
        class: true,
        subject: true,
        room: true,
        timeSlot: true,
      },
    });
  },
};
