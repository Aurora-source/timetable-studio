import { Router } from "express";

import { listUsersController } from "./users.controller.js";

export const usersRouter = Router();

usersRouter.get("/", listUsersController);
