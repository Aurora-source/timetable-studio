import type { Request, RequestHandler } from "express";

import {
  conflictCheckSchema,
  databaseIdSchema,
  scheduleRequestListQuerySchema,
  scheduleRequestMutationSchema,
  scheduleRequestReviewSchema,
  scheduleRequestUpdateSchema,
} from "../../database/database.schemas.js";
import { ApiError } from "../../utils/api-error.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { getSchoolScopeFromRequest } from "../../utils/school-scope.js";
import { conflictsService } from "../schedules/conflicts.service.js";
import { scheduleRequestsService } from "./schedule-requests.service.js";

const getActor = (request: Request) => {
  if (!request.auth || request.auth.role === "Visitor") {
    throw new ApiError(401, "AUTH_REQUIRED", "Authentication is required.");
  }

  return {
    role: request.auth.role,
    userId: request.auth.userId,
  };
};

const getIpAddress = (request: Request): string | undefined =>
  request.ip || request.header("x-forwarded-for")?.split(",")[0]?.trim();

export const listScheduleRequestsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const actor = getActor(request);
    const query = scheduleRequestListQuerySchema.parse(request.query);
    const requests = await scheduleRequestsService.listScheduleRequests(
      actor,
      getSchoolScopeFromRequest(request),
      query,
    );

    sendData(response, request, requests);
  },
);

export const getScheduleRequestController: RequestHandler = asyncHandler(
  async (request, response) => {
    const actor = getActor(request);
    const requestId = databaseIdSchema.parse(request.params.id);
    const scheduleRequest = await scheduleRequestsService.getScheduleRequest(
      actor,
      requestId,
      getSchoolScopeFromRequest(request),
    );

    sendData(response, request, scheduleRequest);
  },
);

export const createScheduleRequestController: RequestHandler = asyncHandler(
  async (request, response) => {
    const actor = getActor(request);
    const input = scheduleRequestMutationSchema.parse(request.body);
    const scheduleRequest = await scheduleRequestsService.createScheduleRequest({
      actor,
      input,
      ipAddress: getIpAddress(request),
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, scheduleRequest, 201);
  },
);

export const updateScheduleRequestController: RequestHandler = asyncHandler(
  async (request, response) => {
    const actor = getActor(request);
    const requestId = databaseIdSchema.parse(request.params.id);
    const input = scheduleRequestUpdateSchema.parse(request.body);
    const scheduleRequest = await scheduleRequestsService.updateScheduleRequest({
      actor,
      input,
      ipAddress: getIpAddress(request),
      requestId,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, scheduleRequest);
  },
);

export const cancelScheduleRequestController: RequestHandler = asyncHandler(
  async (request, response) => {
    const actor = getActor(request);
    const requestId = databaseIdSchema.parse(request.params.id);
    const scheduleRequest = await scheduleRequestsService.cancelScheduleRequest({
      actor,
      ipAddress: getIpAddress(request),
      requestId,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, scheduleRequest);
  },
);

export const approveScheduleRequestController: RequestHandler = asyncHandler(
  async (request, response) => {
    const actor = getActor(request);
    const requestId = databaseIdSchema.parse(request.params.id);
    const input = scheduleRequestReviewSchema.parse(request.body);
    const result = await scheduleRequestsService.approveScheduleRequest({
      actor,
      input,
      ipAddress: getIpAddress(request),
      requestId,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, result);
  },
);

export const rejectScheduleRequestController: RequestHandler = asyncHandler(
  async (request, response) => {
    const actor = getActor(request);
    const requestId = databaseIdSchema.parse(request.params.id);
    const input = scheduleRequestReviewSchema.parse(request.body);
    const scheduleRequest = await scheduleRequestsService.rejectScheduleRequest({
      actor,
      input,
      ipAddress: getIpAddress(request),
      requestId,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, scheduleRequest);
  },
);

export const checkScheduleConflictsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = conflictCheckSchema.parse(request.body);
    const scope = getSchoolScopeFromRequest(request);
    const conflicts = await conflictsService.checkScheduleConflicts({
      ...input,
      ownerId: scope.ownerId,
      schoolId: scope.schoolId,
    });

    sendData(response, request, {
      conflicts,
      hasConflicts: conflicts.length > 0,
    });
  },
);
