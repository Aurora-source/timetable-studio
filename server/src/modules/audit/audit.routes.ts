import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { listAuditLogsController } from "./audit.controller.js";

export const auditRouter = Router();

auditRouter.get("/", requireAuth, listAuditLogsController);
