import type { AuthRole } from "@/features/auth/auth-types";

import type { SchoolMembership } from "./school-types";

export type ActiveWorkspaceRole =
  | "PersonalTeacher"
  | SchoolMembership["role"];

export const resolveActiveWorkspaceRole = ({
  activeSchoolId,
  membershipRole,
}: {
  activeSchoolId: string | null;
  membershipRole: SchoolMembership["role"] | null | undefined;
}): ActiveWorkspaceRole | null => {
  if (!activeSchoolId) {
    return "PersonalTeacher";
  }

  return membershipRole ?? null;
};

export const formatWorkspaceRole = (
  role: ActiveWorkspaceRole | AuthRole | null | undefined,
): string => {
  const labels: Partial<Record<AuthRole, string>> = {
    PersonalTeacher: "Personal timetable",
    SchoolAdmin: "Institution Admin",
    SchoolOwner: "Institution Owner",
    Teacher: "Teacher",
  };

  return role ? (labels[role] ?? role) : "Workspace member";
};
