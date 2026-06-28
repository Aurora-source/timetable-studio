import { appRoutes } from "@school-scheduler/shared";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";

import { LoadingPage } from "@/pages/Loading";

import { useAuth } from "./auth-context";
import type { AuthRole } from "./auth-types";
import { hasRole } from "./permissions";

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

  if (!auth.user || !hasRole(auth.user.role, allowedRoles)) {
    return <Navigate replace to={appRoutes.forbidden} />;
  }

  return children;
};
