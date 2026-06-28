import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import {
  createSubjectController,
  deleteSubjectController,
  listSubjectsController,
  updateSubjectController,
} from "./subjects.controller.js";

export const subjectsRouter = Router();

subjectsRouter.get("/", listSubjectsController);
subjectsRouter.post("/", requireAuth, createSubjectController);
subjectsRouter.put("/:subjectId", requireAuth, updateSubjectController);
subjectsRouter.delete("/:subjectId", requireAuth, deleteSubjectController);
