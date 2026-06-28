import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import {
  createScheduleController,
  deleteScheduleController,
  getScheduleController,
  listSchedulesController,
  updateScheduleController,
} from "./schedules.controller.js";

export const schedulesRouter = Router();

schedulesRouter.get("/", listSchedulesController);
schedulesRouter.get("/:id", getScheduleController);
schedulesRouter.post("/", requireAuth, createScheduleController);
schedulesRouter.put("/:id", requireAuth, updateScheduleController);
schedulesRouter.delete("/:id", requireAuth, deleteScheduleController);
