import { apiRequest } from "@/lib/api";

import { normalizeInvitationToken } from "./invitation-utils";
import { parseSchoolCreateResult } from "./school-creation";
import type {
  InvitationCreateResult,
  InvitationFormValues,
  PendingInvitation,
  SchoolCreateResult,
  SchoolFormValues,
  SchoolMembership,
  SchoolSummary,
} from "./school-types";

export const listMySchoolsRequest = (): Promise<SchoolMembership[]> =>
  apiRequest<SchoolMembership[]>("/api/schools");

export const createSchoolRequest = (
  values: SchoolFormValues,
): Promise<SchoolCreateResult> =>
  apiRequest<unknown>("/api/schools", {
    body: JSON.stringify({
      academicYear: values.academicYear,
      country: values.country.trim() || null,
      logo: values.logo.trim() || null,
      name: values.name,
      requireApprovalForTeacherEdits: values.requireApprovalForTeacherEdits,
      timezone: values.timezone,
      workingDays: values.workingDays,
    }),
    method: "POST",
  }).then(parseSchoolCreateResult);

export const createInvitationRequest = ({
  schoolId,
  values,
}: {
  schoolId: string;
  values: InvitationFormValues;
}): Promise<InvitationCreateResult> =>
  apiRequest<InvitationCreateResult>(
    `/api/schools/${schoolId}/invitations`,
    {
      body: JSON.stringify(values),
      method: "POST",
    },
  );

export const listPlatformSchoolsRequest = (): Promise<SchoolSummary[]> =>
  apiRequest<SchoolSummary[]>("/api/schools/platform?limit=500");

export const acceptInvitationRequest = (token: string): Promise<unknown> =>
  apiRequest<unknown>("/api/schools/invitations/accept", {
    body: JSON.stringify({ token: normalizeInvitationToken(token) }),
    method: "POST",
  });

export const listPendingInvitationsRequest = (): Promise<PendingInvitation[]> =>
  apiRequest<PendingInvitation[]>("/api/schools/invitations/pending");

export const acceptInvitationByIdRequest = (
  invitationId: string,
): Promise<unknown> =>
  apiRequest<unknown>(`/api/schools/invitations/${invitationId}/accept`, {
    method: "POST",
  });
