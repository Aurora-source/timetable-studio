import type { RequestHandler } from "express";

import {
  databaseIdSchema,
  listQuerySchema,
  subjectCreateSchema,
  subjectUpdateSchema,
} from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { getSchoolScopeFromRequest } from "../../utils/school-scope.js";
import { subjectsService } from "./subjects.service.js";

export const listSubjectsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = listQuerySchema.parse(request.query);
    const subjects = await subjectsService.listSubjects(query, getSchoolScopeFromRequest(request));

    sendData(response, request, subjects);
  },
);

export const createSubjectController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = subjectCreateSchema.parse(request.body);
    const subject = await subjectsService.createSubject({
      actorId: request.auth?.userId ?? "",
      input,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, subject, 201);
  },
);

export const updateSubjectController: RequestHandler = asyncHandler(
  async (request, response) => {
    const subjectId = databaseIdSchema.parse(request.params.subjectId);
    const input = subjectUpdateSchema.parse(request.body);
    const subject = await subjectsService.updateSubject({
      actorId: request.auth?.userId ?? "",
      input,
      scope: getSchoolScopeFromRequest(request),
      subjectId,
    });

    sendData(response, request, subject);
  },
);

export const deleteSubjectController: RequestHandler = asyncHandler(
  async (request, response) => {
    const subjectId = databaseIdSchema.parse(request.params.subjectId);
    const result = await subjectsService.deleteSubject({
      actorId: request.auth?.userId ?? "",
      scope: getSchoolScopeFromRequest(request),
      subjectId,
    });

    sendData(response, request, result);
  },
);
