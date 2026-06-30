import { appRoutes } from "@school-scheduler/shared";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";

import { LoadingPage } from "@/pages/Loading";

import { useAuth } from "./auth-context";
import type { AuthRole } from "./auth-types";
import { hasRole } from "./permissions";
import { useSchool } from "@/features/schools/school-context";

export const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const auth = useAuth();
  const location = useLocation();

  if (auth.status === "loading") {
    return <LoadingPage />;
  }

  if (!auth.isAuthenticated) {
    return <Navigate replace state={{ from: location }} to={appRoutes.login} />;
  }

  return children;
};

export const RoleGuard = ({
  allowedRoles,
  children,
}: {
  allowedRoles: AuthRole[];
  children: ReactNode;
}) => {
  const auth = useAuth();
  const { activeSchoolId, activeWorkspaceRole, membershipsLoading } = useSchool();
  const isPlatformGuard = allowedRoles.every((role) =>
    ["PlatformAdmin", "SuperAdmin"].includes(role),
  );
  const role =
    isPlatformGuard && hasRole(auth.user?.role, ["PlatformAdmin", "SuperAdmin"])
      ? auth.user?.role
      : activeWorkspaceRole;

  if (activeSchoolId && membershipsLoading) {
    return <LoadingPage />;
  }

  if (!auth.user || !hasRole(role, allowedRoles)) {
    return <Navigate replace to={appRoutes.forbidden} />;
  }

  return children;
};
