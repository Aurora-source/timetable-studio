import type { RequestHandler } from "express";

import { listQuerySchema } from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { timeSlotsService } from "./timeslots.service.js";

export const listTimeSlotsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = listQuerySchema.parse(request.query);
    const timeSlots = await timeSlotsService.listTimeSlots(query);

    sendData(response, request, timeSlots);
  },
);
