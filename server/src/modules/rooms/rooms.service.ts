import { getPrisma } from "../../config/prisma.js";
import type {
  ListQueryInput,
  RoomCreateInput,
  RoomUpdateInput,
} from "../../database/database.schemas.js";
import { ApiError } from "../../utils/api-error.js";
import type { SchoolScope } from "../../utils/school-scope.js";
import {
  assertSameWorkspace,
  createWorkspaceWhere,
  requireWorkspaceWriteAccess,
} from "../../utils/school-scope.js";

export const roomsService = {
  listRooms: async ({ limit, offset }: ListQueryInput, scope: SchoolScope) => {
    const prisma = await getPrisma();

    return prisma.room.findMany({
      orderBy: [{ building: "asc" }, { roomNumber: "asc" }],
      skip: offset,
      take: limit,
      where: createWorkspaceWhere(scope),
    });
  },

  createRoom: async ({
    actorId,
    input,
    scope,
  }: {
    actorId: string;
    input: RoomCreateInput;
    scope: SchoolScope;
  }) => {
    const prisma = await getPrisma();

    await requireWorkspaceWriteAccess({
      schoolId: scope.schoolId,
      userId: actorId,
    });

    return prisma.room.create({
      data: {
        building: input.building,
        capacity: input.capacity,
        ownerId: scope.schoolId ? null : actorId,
        roomNumber: input.roomNumber,
        roomType: input.roomType,
        schoolId: scope.schoolId,
      },
    });
  },

  updateRoom: async ({
    actorId,
    input,
    roomId,
    scope,
  }: {
    actorId: string;
    input: RoomUpdateInput;
    roomId: string;
    scope: SchoolScope;
  }) => {
    const prisma = await getPrisma();
    const room = await prisma.room.findUnique({
      where: {
        id: roomId,
      },
    });

    if (!room) {
      throw new ApiError(404, "ROOM_NOT_FOUND", "Room was not found.");
    }

    assertSameWorkspace(room, scope);
    await requireWorkspaceWriteAccess({
      schoolId: scope.schoolId,
      userId: actorId,
    });

    return prisma.room.update({
      data: {
        building: input.building,
        capacity: input.capacity,
        roomNumber: input.roomNumber,
        roomType: input.roomType,
      },
      where: {
        id: roomId,
      },
    });
  },

  deleteRoom: async ({
    actorId,
    roomId,
    scope,
  }: {
    actorId: string;
    roomId: string;
    scope: SchoolScope;
  }) => {
    const prisma = await getPrisma();
    const room = await prisma.room.findUnique({
      where: {
        id: roomId,
      },
    });

    if (!room) {
      throw new ApiError(404, "ROOM_NOT_FOUND", "Room was not found.");
    }

    assertSameWorkspace(room, scope);
    await requireWorkspaceWriteAccess({
      schoolId: scope.schoolId,
      userId: actorId,
    });

    await prisma.room.delete({
      where: {
        id: roomId,
      },
    });

    return { success: true as const };
  },
};
