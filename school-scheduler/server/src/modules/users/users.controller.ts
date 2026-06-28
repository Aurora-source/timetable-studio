import type { RequestHandler } from "express";

import { listQuerySchema } from "../../database/database.schemas.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { usersService } from "./users.service.js";

export const listUsersController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = listQuerySchema.parse(request.query);
    const users = await usersService.listUsers(query);

    sendData(response, request, users);
  },
);
