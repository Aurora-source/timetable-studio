import { apiRequest } from "@/lib/api";

import type {
  AuthSessionResponse,
  AuthUser,
  GoogleLoginCredentials,
  LoginCredentials,
} from "./auth-types";

export const loginRequest = ({
  email,
  password,
}: LoginCredentials): Promise<AuthSessionResponse> =>
  apiRequest<AuthSessionResponse>("/api/auth/login", {
    auth: false,
    body: JSON.stringify({ email, password }),
    method: "POST",
    skipUnauthorizedHandler: true,
  });

export const googleLoginRequest = ({
  idToken,
}: GoogleLoginCredentials): Promise<AuthSessionResponse> =>
  apiRequest<AuthSessionResponse>("/api/auth/google", {
    auth: false,
    body: JSON.stringify({ idToken }),
    method: "POST",
    skipUnauthorizedHandler: true,
  });

export const refreshSessionRequest = (
  refreshToken: string,
): Promise<AuthSessionResponse> =>
  apiRequest<AuthSessionResponse>("/api/auth/refresh", {
    auth: false,
    body: JSON.stringify({ refreshToken }),
    method: "POST",
    skipUnauthorizedHandler: true,
  });

export const logoutRequest = (refreshToken: string): Promise<{ success: true }> =>
  apiRequest<{ success: true }>("/api/auth/logout", {
    auth: false,
    body: JSON.stringify({ refreshToken }),
    method: "POST",
    skipUnauthorizedHandler: true,
  });

export const currentUserRequest = (): Promise<AuthUser> =>
  apiRequest<AuthUser>("/api/auth/me");
