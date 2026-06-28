import type { RequestHandler } from "express";

import { listQuerySchema } from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { subjectsService } from "./subjects.service.js";

export const listSubjectsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = listQuerySchema.parse(request.query);
    const subjects = await subjectsService.listSubjects(query);

    sendData(response, request, subjects);
  },
);
