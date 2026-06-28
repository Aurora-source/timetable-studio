import { apiRequest } from "@/lib/api";

import type {
  InvitationFormValues,
  SchoolFormValues,
  SchoolMembership,
  SchoolSummary,
} from "./school-types";

export const listMySchoolsRequest = (): Promise<SchoolMembership[]> =>
  apiRequest<SchoolMembership[]>("/api/schools");

export const createSchoolRequest = (
  values: SchoolFormValues,
): Promise<SchoolSummary> =>
  apiRequest<SchoolSummary>("/api/schools", {
    body: JSON.stringify({
      academicYear: values.academicYear,
      country: values.country.trim() || null,
      logo: values.logo.trim() || null,
      name: values.name,
      timezone: values.timezone,
      workingDays: values.workingDays,
    }),
    method: "POST",
  });

export const createInvitationRequest = ({
  schoolId,
  values,
}: {
  schoolId: string;
  values: InvitationFormValues;
}): Promise<{ invitation: unknown; token: string }> =>
  apiRequest<{ invitation: unknown; token: string }>(
    `/api/schools/${schoolId}/invitations`,
    {
      body: JSON.stringify(values),
      method: "POST",
    },
  );

export const listPlatformSchoolsRequest = (): Promise<SchoolSummary[]> =>
  apiRequest<SchoolSummary[]>("/api/schools/platform?limit=500");
