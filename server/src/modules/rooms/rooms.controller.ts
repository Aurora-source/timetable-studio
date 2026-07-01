import type { RequestHandler } from "express";

import {
  databaseIdSchema,
  listQuerySchema,
  roomCreateSchema,
  roomUpdateSchema,
} from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { getSchoolScopeFromRequest } from "../../utils/school-scope.js";
import { roomsService } from "./rooms.service.js";

export const listRoomsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = listQuerySchema.parse(request.query);
    const rooms = await roomsService.listRooms(query, getSchoolScopeFromRequest(request));

    sendData(response, request, rooms);
  },
);

export const createRoomController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = roomCreateSchema.parse(request.body);
    const room = await roomsService.createRoom({
      actorId: request.auth?.userId ?? "",
      input,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, room, 201);
  },
);

export const updateRoomController: RequestHandler = asyncHandler(
  async (request, response) => {
    const roomId = databaseIdSchema.parse(request.params.roomId);
    const input = roomUpdateSchema.parse(request.body);
    const room = await roomsService.updateRoom({
      actorId: request.auth?.userId ?? "",
      input,
      roomId,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, room);
  },
);

export const deleteRoomController: RequestHandler = asyncHandler(
  async (request, response) => {
    const roomId = databaseIdSchema.parse(request.params.roomId);
    const result = await roomsService.deleteRoom({
      actorId: request.auth?.userId ?? "",
      roomId,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, result);
  },
);
