export type SchoolSummary = {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  country: string | null;
  timezone: string;
  academicYear: string;
  isActive: boolean;
};

export type SchoolMembership = {
  id: string;
  role: "SchoolOwner" | "SchoolAdmin" | "Teacher";
  schoolId: string;
  userId: string;
  school: SchoolSummary;
};

export type SchoolCreateResult = {
  activeRole: SchoolMembership["role"];
  membership: SchoolMembership;
  school: SchoolSummary;
};

export type SchoolFormValues = {
  academicYear: string;
  country: string;
  logo: string;
  name: string;
  requireApprovalForTeacherEdits: boolean;
  timezone: string;
  workingDays: string[];
};

export type InvitationFormValues = {
  email: string;
  role: "SchoolAdmin" | "Teacher";
};
