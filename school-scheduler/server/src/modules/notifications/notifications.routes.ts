import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import {
  listNotificationsController,
  markNotificationReadController,
} from "./notifications.controller.js";

export const notificationsRouter = Router();

notificationsRouter.get("/", requireAuth, listNotificationsController);
notificationsRouter.put("/:id/read", requireAuth, markNotificationReadController);
