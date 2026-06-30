import { Router } from "express";

import { requireAuth, requireSuperAdmin } from "../../middleware/auth.middleware.js";
import {
  acceptInvitationByIdController,
  acceptInvitationController,
  createInvitationController,
  createSchoolController,
  deactivateSchoolController,
  getInstitutionManagementController,
  listMySchoolsController,
  listPendingInvitationsController,
  listPlatformSchoolsController,
  notifyInstitutionMembersController,
  removeInstitutionMemberController,
  updateInstitutionMemberRoleController,
  verifySchoolMembershipController,
} from "./schools.controller.js";

export const schoolsRouter = Router();

schoolsRouter.get("/", requireAuth, listMySchoolsController);
schoolsRouter.post("/", requireAuth, createSchoolController);
schoolsRouter.get("/platform", requireSuperAdmin, listPlatformSchoolsController);
schoolsRouter.get("/invitations/pending", requireAuth, listPendingInvitationsController);
schoolsRouter.post("/invitations/accept", requireAuth, acceptInvitationController);
schoolsRouter.post(
  "/invitations/:invitationId/accept",
  requireAuth,
  acceptInvitationByIdController,
);
schoolsRouter.get("/:schoolId/membership", requireAuth, verifySchoolMembershipController);
schoolsRouter.get("/:schoolId/management", requireAuth, getInstitutionManagementController);
schoolsRouter.patch(
  "/:schoolId/members/:membershipId",
  requireAuth,
  updateInstitutionMemberRoleController,
);
schoolsRouter.delete(
  "/:schoolId/members/:membershipId",
  requireAuth,
  removeInstitutionMemberController,
);
schoolsRouter.post(
  "/:schoolId/timetable-notifications",
  requireAuth,
  notifyInstitutionMembersController,
);
schoolsRouter.post("/:schoolId/invitations", requireAuth, createInvitationController);
schoolsRouter.post("/:schoolId/deactivate", requireSuperAdmin, deactivateSchoolController);
