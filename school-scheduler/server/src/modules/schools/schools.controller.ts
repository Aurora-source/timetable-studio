import type { RequestHandler } from "express";

import {
  databaseIdSchema,
  invitationAcceptSchema,
  invitationCreateSchema,
  listQuerySchema,
  schoolCreateSchema,
} from "../../database/database.schemas.js";
import { requireSchoolMembership } from "../../utils/school-scope.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import { schoolsService } from "./schools.service.js";

export const listMySchoolsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const schools = await schoolsService.listMySchools(request.auth?.userId ?? "");

    sendData(response, request, schools);
  },
);

export const listPlatformSchoolsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const query = listQuerySchema.parse(request.query);
    const schools = await schoolsService.listPlatformSchools(query);

    sendData(response, request, schools);
  },
);

export const createSchoolController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = schoolCreateSchema.parse(request.body);
    const result = await schoolsService.createSchool(request.auth?.userId ?? "", input);

    sendData(response, request, result, 201);
  },
);

export const createInvitationController: RequestHandler = asyncHandler(
  async (request, response) => {
    const schoolId = databaseIdSchema.parse(request.params.schoolId);
    const input = invitationCreateSchema.parse(request.body);
    const invitation = await schoolsService.createInvitation({
      actorId: request.auth?.userId ?? "",
      input,
      schoolId,
    });

    sendData(response, request, invitation, 201);
  },
);

export const listPendingInvitationsController: RequestHandler = asyncHandler(
  async (request, response) => {
    const invitations = await schoolsService.listPendingInvitations(
      request.auth?.userId ?? "",
    );

    sendData(response, request, invitations);
  },
);

export const acceptInvitationController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = invitationAcceptSchema.parse(request.body);
    const invitation = await schoolsService.acceptInvitation(request.auth?.userId ?? "", input);

    sendData(response, request, invitation);
  },
);

export const acceptInvitationByIdController: RequestHandler = asyncHandler(
  async (request, response) => {
    const invitationId = databaseIdSchema.parse(request.params.invitationId);
    const invitation = await schoolsService.acceptInvitationById(
      request.auth?.userId ?? "",
      invitationId,
    );

    sendData(response, request, invitation);
  },
);

export const deactivateSchoolController: RequestHandler = asyncHandler(
  async (request, response) => {
    const schoolId = databaseIdSchema.parse(request.params.schoolId);
    const school = await schoolsService.deactivateSchool(schoolId);

    sendData(response, request, school);
  },
);

export const verifySchoolMembershipController: RequestHandler = asyncHandler(
  async (request, response) => {
    const schoolId = databaseIdSchema.parse(request.params.schoolId);
    const membership = await requireSchoolMembership({
      schoolId,
      userId: request.auth?.userId ?? "",
    });

    sendData(response, request, membership);
  },
);
