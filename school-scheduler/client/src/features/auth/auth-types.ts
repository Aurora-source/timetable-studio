export type AuthRole =
  | "PersonalTeacher"
  | "Teacher"
  | "SchoolAdmin"
  | "SchoolOwner"
  | "PlatformAdmin"
  | "Admin"
  | "SuperAdmin";

export type AuthUser = {
  id: string;
  email: string;
  role: AuthRole;
  isActive: boolean;
  teacher: {
    id: string;
    schoolId?: string | null;
    fullName: string;
    employeeCode: string;
    department: string;
    color: string | null;
  } | null;
};

export type AuthSessionResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  refreshExpiresIn: number;
  user: AuthUser;
};

export type StoredAuthSession = AuthSessionResponse & {
  expiresAt: number;
  refreshExpiresAt: number;
  rememberMe: boolean;
};

export type LoginCredentials = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export type RegisterCredentials = {
  email: string;
  fullName: string;
  password: string;
  rememberMe: boolean;
};

export type GoogleLoginCredentials = {
  idToken: string;
  rememberMe: boolean;
};
