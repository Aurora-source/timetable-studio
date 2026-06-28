import { Router } from "express";

import { listTimeSlotsController } from "./timeslots.controller.js";

export const timeSlotsRouter = Router();

timeSlotsRouter.get("/", listTimeSlotsController);
