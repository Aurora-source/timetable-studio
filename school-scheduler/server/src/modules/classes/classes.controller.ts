import type { RequestHandler } from "express";

import { listQuerySchema } from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { classesService } from "./classes.service.js";

export const listClassesController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = listQuerySchema.parse(request.query);
    const classes = await classesService.listClasses(query);

    sendData(response, request, classes);
  },
);
