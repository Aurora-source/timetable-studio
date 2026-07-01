import type { RequestHandler } from "express";

import {
  databaseIdSchema,
  listQuerySchema,
  timeSlotCreateSchema,
  timeSlotUpdateSchema,
} from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { getSchoolScopeFromRequest } from "../../utils/school-scope.js";
import { timeSlotsService } from "./timeslots.service.js";

export const listTimeSlotsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = listQuerySchema.parse(request.query);
    const timeSlots = await timeSlotsService.listTimeSlots(
      query,
      getSchoolScopeFromRequest(request),
    );

    sendData(response, request, timeSlots);
  },
);

export const createTimeSlotController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = timeSlotCreateSchema.parse(request.body);
    const timeSlot = await timeSlotsService.createTimeSlot({
      actorId: request.auth?.userId ?? "",
      input,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, timeSlot, 201);
  },
);

export const updateTimeSlotController: RequestHandler = asyncHandler(
  async (request, response) => {
    const timeSlotId = databaseIdSchema.parse(request.params.timeSlotId);
    const input = timeSlotUpdateSchema.parse(request.body);
    const timeSlot = await timeSlotsService.updateTimeSlot({
      actorId: request.auth?.userId ?? "",
      input,
      scope: getSchoolScopeFromRequest(request),
      timeSlotId,
    });

    sendData(response, request, timeSlot);
  },
);

export const deleteTimeSlotController: RequestHandler = asyncHandler(
  async (request, response) => {
    const timeSlotId = databaseIdSchema.parse(request.params.timeSlotId);
    const result = await timeSlotsService.deleteTimeSlot({
      actorId: request.auth?.userId ?? "",
      scope: getSchoolScopeFromRequest(request),
      timeSlotId,
    });

    sendData(response, request, result);
  },
);
