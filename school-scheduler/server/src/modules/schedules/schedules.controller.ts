import type { RequestHandler } from "express";

import { scheduleListQuerySchema } from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { schedulesService } from "./schedules.service.js";

export const listSchedulesController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = scheduleListQuerySchema.parse(request.query);
    const schedules = await schedulesService.listSchedules(query);

    sendData(response, request, schedules);
  },
);
