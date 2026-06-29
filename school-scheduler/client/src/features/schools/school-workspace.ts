import type { AuthRole } from "@/features/auth/auth-types";

import type { SchoolMembership } from "./school-types";

export const schoolMembershipsQueryKey = (userId: string | undefined) =>
  ["schools", "mine", userId ?? "unauthenticated"] as const;

export const shouldLoadSchoolMemberships = (
  authStatus: "loading" | "authenticated" | "unauthenticated",
): boolean => authStatus === "authenticated";

export const resolveActiveSchoolId = (
  savedSchoolId: string | null,
  memberships: SchoolMembership[],
): string | null =>
  savedSchoolId &&
  memberships.some((membership) => membership.schoolId === savedSchoolId)
    ? savedSchoolId
    : null;

export const getWorkspaceRole = (
  activeSchoolId: string | null,
  activeMembership: SchoolMembership | null,
  userRole: AuthRole | null | undefined,
): AuthRole | null | undefined =>
  activeSchoolId ? activeMembership?.role : userRole;
