import type { RequestHandler } from "express";

import {
  classCreateSchema,
  classUpdateSchema,
  databaseIdSchema,
  listQuerySchema,
} from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { getSchoolScopeFromRequest } from "../../utils/school-scope.js";
import { classesService } from "./classes.service.js";

export const listClassesController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = listQuerySchema.parse(request.query);
    const classes = await classesService.listClasses(query, getSchoolScopeFromRequest(request));

    sendData(response, request, classes);
  },
);

export const createClassController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = classCreateSchema.parse(request.body);
    const schoolClass = await classesService.createClass({
      actorId: request.auth?.userId ?? "",
      input,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, schoolClass, 201);
  },
);

export const updateClassController: RequestHandler = asyncHandler(
  async (request, response) => {
    const classId = databaseIdSchema.parse(request.params.classId);
    const input = classUpdateSchema.parse(request.body);
    const schoolClass = await classesService.updateClass({
      actorId: request.auth?.userId ?? "",
      classId,
      input,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, schoolClass);
  },
);

export const deleteClassController: RequestHandler = asyncHandler(
  async (request, response) => {
    const classId = databaseIdSchema.parse(request.params.classId);
    const result = await classesService.deleteClass({
      actorId: request.auth?.userId ?? "",
      classId,
      scope: getSchoolScopeFromRequest(request),
    });

    sendData(response, request, result);
  },
);
