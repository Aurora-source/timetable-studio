import { z } from "zod";

import { ApiClientError, apiBaseUrl } from "@/lib/api";

import type {
  SchoolCreateResult,
  SchoolFormValues,
  SchoolMembership,
} from "./school-types";

const schoolSummarySchema = z.object({
  academicYear: z.string(),
  country: z.string().nullable(),
  id: z.string().uuid(),
  isActive: z.boolean(),
  logo: z.string().nullable(),
  name: z.string().min(1),
  slug: z.string().min(1),
  timezone: z.string().min(1),
});

const schoolMembershipSchema = z.object({
  id: z.string().uuid(),
  role: z.enum(["SchoolOwner", "SchoolAdmin", "Teacher"]),
  school: schoolSummarySchema,
  schoolId: z.string().uuid(),
  userId: z.string().uuid(),
});

const schoolCreateResultSchema = z
  .object({
    activeRole: z.enum(["SchoolOwner", "SchoolAdmin", "Teacher"]),
    membership: schoolMembershipSchema,
    school: schoolSummarySchema,
  })
  .superRefine((result, context) => {
    if (
      result.membership.schoolId !== result.school.id ||
      result.membership.school.id !== result.school.id
    ) {
      context.addIssue({
        code: "custom",
        message: "Created school and membership IDs do not match.",
      });
    }

    if (result.activeRole !== result.membership.role) {
      context.addIssue({
        code: "custom",
        message: "Created school role does not match its membership.",
      });
    }
  });

export const parseSchoolCreateResult = (value: unknown): SchoolCreateResult => {
  const result = schoolCreateResultSchema.safeParse(value);

  if (!result.success) {
    throw new ApiClientError(
      502,
      "INVALID_SCHOOL_RESPONSE",
      `The API at ${apiBaseUrl} returned an invalid create-school response.`,
      result.error.flatten(),
    );
  }

  return result.data;
};

export const mergeSchoolMembership = (
  memberships: SchoolMembership[],
  membership: SchoolMembership,
): SchoolMembership[] =>
  memberships.some((item) => item.id === membership.id)
    ? memberships
    : [...memberships, membership];

export const getCreatedSchoolId = (result: SchoolCreateResult): string =>
  result.school.id;

export const submitSchoolCreation = async ({
  createSchool,
  onSuccess,
  values,
}: {
  createSchool: (values: SchoolFormValues) => Promise<SchoolCreateResult>;
  onSuccess: (result: SchoolCreateResult) => void;
  values: SchoolFormValues;
}): Promise<SchoolCreateResult> => {
  const result = await createSchool(values);

  onSuccess(result);

  return result;
};

export const getSchoolCreateErrorMessage = (error: unknown): string => {
  if (!(error instanceof ApiClientError)) {
    return "Institution creation failed. Please try again.";
  }

  if (error.code === "NETWORK_ERROR") {
    return `Unable to reach the API at ${apiBaseUrl}. Check VITE_API_URL and confirm the backend is running.`;
  }

  if (error.code === "INVALID_SCHOOL_RESPONSE") {
    return `${error.message} Restart the backend if it is running an older build.`;
  }

  return error.status > 0
    ? `${error.message} (HTTP ${error.status})`
    : error.message;
};
