import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import {
  getSchoolSettingsController,
  updateSchoolSettingsController,
} from "./settings.controller.js";

export const settingsRouter = Router();

settingsRouter.get("/school", requireAuth, getSchoolSettingsController);
settingsRouter.put("/school", requireAuth, updateSchoolSettingsController);
