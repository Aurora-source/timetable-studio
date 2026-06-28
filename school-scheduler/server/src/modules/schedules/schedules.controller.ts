import type { Request, RequestHandler } from "express";

import {
  databaseIdSchema,
  scheduleCreateSchema,
  scheduleListQuerySchema,
  scheduleUpdateSchema,
} from "../../database/database.schemas.js";
import { ApiError } from "../../utils/api-error.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { getSchoolScopeFromRequest } from "../../utils/school-scope.js";
import { schedulesService } from "./schedules.service.js";

const getActor = (request: Request) => {
  if (!request.auth || request.auth.role === "Visitor") {
    throw new ApiError(401, "AUTH_REQUIRED", "Authentication is required.");
  }

  return {
    email: request.auth.email,
    role: request.auth.role,
    userId: request.auth.userId,
  };
};

export const listSchedulesController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = scheduleListQuerySchema.parse(request.query);
    const schedules = await schedulesService.listSchedules(
      query,
      getSchoolScopeFromRequest(request),
    );

    sendData(response, request, schedules);
  },
);

export const getScheduleController: RequestHandler = asyncHandler(
  async (request, response) => {
    const scheduleId = databaseIdSchema.parse(request.params.id);
    const schedule = await schedulesService.getSchedule(
      scheduleId,
      getSchoolScopeFromRequest(request),
    );

    sendData(response, request, schedule);
  },
);

export const createScheduleController: RequestHandler = asyncHandler(
  async (request, response) => {
    const actor = getActor(request);
    const input = scheduleCreateSchema.parse(request.body);
    const schedule = await schedulesService.createSchedule(
      actor,
      input,
      getSchoolScopeFromRequest(request),
    );

    sendData(response, request, schedule, 201);
  },
);

export const updateScheduleController: RequestHandler = asyncHandler(
  async (request, response) => {
    const actor = getActor(request);
    const scheduleId = databaseIdSchema.parse(request.params.id);
    const input = scheduleUpdateSchema.parse(request.body);
    const schedule = await schedulesService.updateSchedule(
      actor,
      scheduleId,
      input,
      getSchoolScopeFromRequest(request),
    );

    sendData(response, request, schedule);
  },
);

export const deleteScheduleController: RequestHandler = asyncHandler(
  async (request, response) => {
    const actor = getActor(request);
    const scheduleId = databaseIdSchema.parse(request.params.id);
    const result = await schedulesService.deleteSchedule(
      actor,
      scheduleId,
      getSchoolScopeFromRequest(request),
    );

    sendData(response, request, result);
  },
);
