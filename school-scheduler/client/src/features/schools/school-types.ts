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
  email: string | null;
  role: "SchoolAdmin" | "Teacher";
};

export type InvitationCreateResult = {
  invitation: {
    email: string | null;
    expiresAt: string;
    id: string;
    role: InvitationFormValues["role"];
    schoolId: string;
    status: string;
  };
  token: string;
};

export type PendingInvitation = {
  createdAt: string;
  email: string;
  expiresAt: string;
  id: string;
  role: InvitationFormValues["role"];
  school: SchoolSummary;
  schoolId: string;
  status: "Pending";
};

export type InstitutionManagement = {
  counts: {
    admins: number;
    members: number;
    pendingInvitations: number;
    teachers: number;
  };
  institution: {
    id: string;
    name: string;
  };
  members: Array<{
    email: string;
    fullName: string;
    id: string;
    joinedAt: string;
    role: SchoolMembership["role"];
    userId: string;
  }>;
};
