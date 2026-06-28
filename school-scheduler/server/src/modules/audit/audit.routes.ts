import { Router } from "express";

import { requireAdmin } from "../../middleware/auth.middleware.js";
import { listAuditLogsController } from "./audit.controller.js";

export const auditRouter = Router();

auditRouter.get("/", requireAdmin, listAuditLogsController);
