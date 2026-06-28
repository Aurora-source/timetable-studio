import type { RequestHandler } from "express";

import { listQuerySchema } from "../../database/database.schemas.js";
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
