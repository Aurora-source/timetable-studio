import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import {
  createClassController,
  deleteClassController,
  listClassesController,
  updateClassController,
} from "./classes.controller.js";

export const classesRouter = Router();

classesRouter.get("/", listClassesController);
classesRouter.post("/", requireAuth, createClassController);
classesRouter.put("/:classId", requireAuth, updateClassController);
classesRouter.delete("/:classId", requireAuth, deleteClassController);
