import { Router } from "express";

import { requireAuth, requireSuperAdmin } from "../../middleware/auth.middleware.js";
import {
  acceptInvitationController,
  createInvitationController,
  createSchoolController,
  deactivateSchoolController,
  listMySchoolsController,
  listPlatformSchoolsController,
  verifySchoolMembershipController,
} from "./schools.controller.js";

export const schoolsRouter = Router();

schoolsRouter.get("/", requireAuth, listMySchoolsController);
schoolsRouter.post("/", requireAuth, createSchoolController);
schoolsRouter.get("/platform", requireSuperAdmin, listPlatformSchoolsController);
schoolsRouter.post("/invitations/accept", requireAuth, acceptInvitationController);
schoolsRouter.get("/:schoolId/membership", requireAuth, verifySchoolMembershipController);
schoolsRouter.post("/:schoolId/invitations", requireAuth, createInvitationController);
schoolsRouter.post("/:schoolId/deactivate", requireSuperAdmin, deactivateSchoolController);
