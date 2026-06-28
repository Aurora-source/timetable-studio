import { Router } from "express";

import { listSubjectsController } from "./subjects.controller.js";

export const subjectsRouter = Router();

subjectsRouter.get("/", listSubjectsController);
