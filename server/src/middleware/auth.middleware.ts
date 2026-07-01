import type { UserRole } from "@school-scheduler/shared";
import type { RequestHandler } from "express";

import { verifyAccessToken } from "../modules/auth/token.service.js";
import { ApiError } from "../utils/api-error.js";

const getBearerToken = (authorizationHeader: string | undefined): string | null => {
  if (!authorizationHeader?.startsWith("Bearer ")) {
    return null;
  }

  return authorizationHeader.slice("Bearer ".length);
};

export const optionalJwtMiddleware: RequestHandler = (request, _response, next) => {
  const token = getBearerToken(request.header("authorization"));

  if (!token) {
    next();
    return;
  }

  try {
    const tokenSubject = verifyAccessToken(token);

    request.auth = {
      email: tokenSubject.email,
      role: tokenSubject.role,
      userId: tokenSubject.id,
    };

    next();
  } catch {
    next();
  }
};

export const authenticateJwtMiddleware: RequestHandler = (request, _response, next) => {
  const token = getBearerToken(request.header("authorization"));

  if (!token) {
    next(new ApiError(401, "AUTH_REQUIRED", "A valid access token is required."));
    return;
  }

  try {
    const tokenSubject = verifyAccessToken(token);

    request.auth = {
      email: tokenSubject.email,
      role: tokenSubject.role,
      userId: tokenSubject.id,
    };

    next();
  } catch {
    next(new ApiError(401, "AUTH_INVALID", "The access token is invalid."));
  }
};

export const requireRoleMiddleware =
  (...allowedRoles: UserRole[]): RequestHandler =>
  (request, _response, next) => {
    if (!request.auth) {
      next(new ApiError(401, "AUTH_REQUIRED", "Authentication is required."));
      return;
    }

    if (!allowedRoles.includes(request.auth.role)) {
      next(new ApiError(403, "AUTH_FORBIDDEN", "This role cannot access the resource."));
      return;
    }

    next();
  };

export const requireAuth = authenticateJwtMiddleware;

export const requireTeacher = requireRoleMiddleware("Teacher");

export const requireAdmin = requireRoleMiddleware(
  "SchoolAdmin",
  "SchoolOwner",
  "Admin",
  "SuperAdmin",
);

export const requireSuperAdmin = requireRoleMiddleware("PlatformAdmin", "SuperAdmin");
