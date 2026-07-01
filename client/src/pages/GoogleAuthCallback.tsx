import { appRoutes } from "@school-scheduler/shared";
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { useToast } from "@/components/ui/toast";
import { googleExchangeRequest } from "@/features/auth/auth-api";
import { useAuth } from "@/features/auth/auth-context";
import { readGoogleRedirectPreferences } from "@/features/auth/google-auth-button";
import { queryClient } from "@/lib/query-client";

export const GoogleAuthCallbackPage = () => {
  const auth = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const code = searchParams.get("code");

  useEffect(() => {
    let active = true;

    if (!code) {
      showToast({
        description: "Google did not return a valid authentication code.",
        title: "Google login failed",
        variant: "warning",
      });
      navigate(appRoutes.login, { replace: true });
      return undefined;
    }

    void googleExchangeRequest(code)
      .then((session) => {
        if (!active) {
          return;
        }

        const preferences = readGoogleRedirectPreferences();

        auth.setSession(session, preferences.rememberMe);
        void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
        showToast({
          title:
            preferences.intent === "register"
              ? "Account created"
              : "Login successful",
          variant: "success",
        });
        navigate(
          preferences.intent === "register"
            ? appRoutes.onboarding
            : appRoutes.dashboard,
          { replace: true },
        );
      })
      .catch(() => {
        if (!active) {
          return;
        }

        showToast({
          description: "The Google login link is invalid or expired. Try again.",
          title: "Google login failed",
          variant: "warning",
        });
        navigate(appRoutes.login, { replace: true });
      });

    return () => {
      active = false;
    };
  }, [auth, code, navigate, showToast]);

  return (
    <main
      aria-busy="true"
      className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground"
    >
      <p className="text-sm text-muted-foreground">Completing Google sign-in...</p>
    </main>
  );
};
