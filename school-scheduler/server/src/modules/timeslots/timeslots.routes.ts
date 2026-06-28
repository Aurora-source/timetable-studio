import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import {
  createTimeSlotController,
  deleteTimeSlotController,
  listTimeSlotsController,
  updateTimeSlotController,
} from "./timeslots.controller.js";

export const timeSlotsRouter = Router();

timeSlotsRouter.get("/", listTimeSlotsController);
timeSlotsRouter.post("/", requireAuth, createTimeSlotController);
timeSlotsRouter.put("/:timeSlotId", requireAuth, updateTimeSlotController);
timeSlotsRouter.delete("/:timeSlotId", requireAuth, deleteTimeSlotController);
