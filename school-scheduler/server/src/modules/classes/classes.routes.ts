import { Router } from "express";

import { listClassesController } from "./classes.controller.js";

export const classesRouter = Router();

classesRouter.get("/", listClassesController);
