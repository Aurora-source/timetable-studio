import { useMutation, useQuery } from "@tanstack/react-query";
import { appRoutes } from "@school-scheduler/shared";
import { useLocation, useNavigate } from "react-router";

import { useToast } from "@/components/ui/toast";
import { ApiClientError } from "@/lib/api";
import { queryClient } from "@/lib/query-client";

import {
  currentUserRequest,
  googleLoginRequest,
  loginRequest,
  logoutRequest,
  refreshSessionRequest,
} from "./auth-api";
import { useAuth } from "./auth-context";
import type { GoogleLoginCredentials, LoginCredentials } from "./auth-types";

const getErrorMessage = (error: unknown): string => {
  if (error instanceof ApiClientError && error.code === "NETWORK_ERROR") {
    return "Check your connection and try again.";
  }

  return "Please check your credentials and try again.";
};

export const useLogin = () => {
  const auth = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => loginRequest(credentials),
    onError: (error) => {
      showToast({
        description: getErrorMessage(error),
        title: "Login failed",
        variant:
          error instanceof ApiClientError && error.code === "NETWORK_ERROR"
            ? "error"
            : "warning",
      });
    },
    onSuccess: (session, variables) => {
      auth.setSession(session, variables.rememberMe);
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      showToast({
        title: "Login successful",
        variant: "success",
      });
      const from = (location.state as { from?: Location } | null)?.from?.pathname;

      navigate(from ?? appRoutes.dashboard, { replace: true });
    },
  });
};

export const useGoogleLogin = () => {
  const auth = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (credentials: GoogleLoginCredentials) => googleLoginRequest(credentials),
    onError: (error) => {
      showToast({
        description:
          error instanceof ApiClientError && error.status === 403
            ? "This Google account is not allowed to sign in."
            : getErrorMessage(error),
        title: "Google login failed",
        variant: "warning",
      });
    },
    onSuccess: (session, variables) => {
      auth.setSession(session, variables.rememberMe);
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      showToast({
        title: "Login successful",
        variant: "success",
      });
      const from = (location.state as { from?: Location } | null)?.from?.pathname;

      navigate(from ?? appRoutes.dashboard, { replace: true });
    },
  });
};

export const useLogout = () => {
  const auth = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: async () => {
      if (auth.session?.refreshToken) {
        await logoutRequest(auth.session.refreshToken);
      }
    },
    onSettled: () => {
      auth.clearSession();
      showToast({
        title: "Logout successful",
        variant: "success",
      });
      navigate(appRoutes.login, { replace: true });
    },
  });
};

export const useRefreshSession = () => {
  const auth = useAuth();

  return useMutation({
    mutationFn: () => {
      if (!auth.session?.refreshToken) {
        throw new Error("No refresh token is available.");
      }

      return refreshSessionRequest(auth.session.refreshToken);
    },
    onSuccess: (session) => {
      auth.setSession(session, auth.session?.rememberMe ?? true);
    },
  });
};

export const useCurrentUser = () => {
  const auth = useAuth();

  return useQuery({
    enabled: auth.isAuthenticated,
    queryFn: currentUserRequest,
    queryKey: ["auth", "me"],
    staleTime: 60_000,
  });
};
