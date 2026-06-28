import type { RequestHandler } from "express";

import { listQuerySchema } from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { teachersService } from "./teachers.service.js";

export const listTeachersController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = listQuerySchema.parse(request.query);
    const teachers = await teachersService.listTeachers(query);

    sendData(response, request, teachers);
  },
);
