import type { AuthRole } from "./auth-types";

export type Permission =
  "manage:school" | "manage:users" | "view:analytics" | "view:schedule";

const rolePermissions: Record<AuthRole, Permission[]> = {
  Admin: ["manage:school", "view:analytics", "view:schedule"],
  PersonalTeacher: ["view:schedule"],
  PlatformAdmin: ["manage:school", "manage:users", "view:analytics", "view:schedule"],
  SchoolAdmin: ["manage:school", "view:analytics", "view:schedule"],
  SchoolOwner: ["manage:school", "manage:users", "view:analytics", "view:schedule"],
  SuperAdmin: ["manage:school", "manage:users", "view:analytics", "view:schedule"],
  Teacher: ["view:schedule"],
};

export const hasRole = (
  role: AuthRole | null | undefined,
  allowedRoles: AuthRole[],
): boolean => Boolean(role && allowedRoles.includes(role));

export const hasPermission = (
  role: AuthRole | null | undefined,
  permission: Permission,
): boolean => Boolean(role && rolePermissions[role].includes(permission));

export const isAdminRole = (role: AuthRole | null | undefined): boolean =>
  hasRole(role, ["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]);

export const isPlatformAdminRole = (role: AuthRole | null | undefined): boolean =>
  hasRole(role, ["PlatformAdmin", "SuperAdmin"]);
