import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import {
  approveScheduleRequestController,
  cancelScheduleRequestController,
  checkScheduleConflictsController,
  createScheduleRequestController,
  getScheduleRequestController,
  listScheduleRequestsController,
  rejectScheduleRequestController,
  updateScheduleRequestController,
} from "./schedule-requests.controller.js";

export const scheduleRequestsRouter = Router();

scheduleRequestsRouter.get("/", requireAuth, listScheduleRequestsController);
scheduleRequestsRouter.post("/conflicts/check", requireAuth, checkScheduleConflictsController);
scheduleRequestsRouter.get("/:id", requireAuth, getScheduleRequestController);
scheduleRequestsRouter.post("/", requireAuth, createScheduleRequestController);
scheduleRequestsRouter.put("/:id", requireAuth, updateScheduleRequestController);
scheduleRequestsRouter.post("/:id/cancel", requireAuth, cancelScheduleRequestController);
scheduleRequestsRouter.post("/:id/approve", requireAuth, approveScheduleRequestController);
scheduleRequestsRouter.post("/:id/reject", requireAuth, rejectScheduleRequestController);
