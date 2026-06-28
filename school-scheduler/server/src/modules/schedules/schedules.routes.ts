import { Router } from "express";

import { listSchedulesController } from "./schedules.controller.js";

export const schedulesRouter = Router();

schedulesRouter.get("/", listSchedulesController);
