import { Router } from "express";

import { listTeachersController } from "./teachers.controller.js";

export const teachersRouter = Router();

teachersRouter.get("/", listTeachersController);
