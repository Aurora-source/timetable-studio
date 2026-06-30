import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { createApiUrl } from "@/lib/api";

import {
  getGoogleClientDebugText,
  initializeGoogleIdentity,
  subscribeToGoogleCredential,
} from "./google-identity";

type GoogleAuthIntent = "login" | "register";

type GoogleAuthButtonProps = {
  intent: GoogleAuthIntent;
  isPending: boolean;
  onCredential: (credential: string) => void;
  rememberMe: boolean;
};

const redirectIntentKey = "google-auth-intent";
const redirectRememberMeKey = "google-auth-remember-me";

export const getGoogleUnavailableMessage = (
  clientId: string | undefined,
  error: string | null,
): string | null =>
  clientId ? error : "Google sign-in is not configured.";

export const readGoogleRedirectPreferences = (): {
  intent: GoogleAuthIntent;
  rememberMe: boolean;
} => ({
  intent:
    sessionStorage.getItem(redirectIntentKey) === "register" ? "register" : "login",
  rememberMe: sessionStorage.getItem(redirectRememberMeKey) !== "false",
});

export const GoogleAuthButton = ({
  intent,
  isPending,
  onCredential,
  rememberMe,
}: GoogleAuthButtonProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const credentialHandlerRef = useRef(onCredential);
  const [error, setError] = useState<string | null>(null);
  const configuredClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as
    | string
    | undefined;
  const clientId = configuredClientId?.trim() || undefined;

  credentialHandlerRef.current = onCredential;

  useEffect(
    () =>
      subscribeToGoogleCredential((credential) => {
        credentialHandlerRef.current(credential);
      }),
    [],
  );

  useEffect(() => {
    const container = containerRef.current;

    if (!clientId || !container) {
      return undefined;
    }

    let active = true;
    let renderTimeout: number | undefined;

    void initializeGoogleIdentity(clientId)
      .then((google) => {
        if (!active) {
          return;
        }

        container.replaceChildren();
        google.accounts.id.renderButton(container, {
          shape: "rectangular",
          size: "large",
          text: "continue_with",
          theme: "outline",
          type: "standard",
          width: Math.min(container.clientWidth || 360, 400),
        });
        renderTimeout = window.setTimeout(() => {
          if (active && container.childElementCount === 0) {
            setError("Google sign-in could not be displayed.");
          }
        }, 1_000);
      })
      .catch(() => {
        if (active) {
          setError("Google sign-in could not be loaded.");
        }
      });

    return () => {
      active = false;
      if (renderTimeout !== undefined) {
        window.clearTimeout(renderTimeout);
      }
    };
  }, [clientId]);

  const startRedirectLogin = (): void => {
    sessionStorage.setItem(redirectIntentKey, intent);
    sessionStorage.setItem(redirectRememberMeKey, String(rememberMe));
    window.location.assign(createApiUrl("/api/auth/google/start"));
  };

  const unavailableMessage = getGoogleUnavailableMessage(clientId, error);
  const debugText =
    import.meta.env.DEV && clientId && error
      ? getGoogleClientDebugText(clientId, window.location.origin)
      : null;

  return (
    <div className="space-y-3">
      {clientId ? (
        <div
          aria-label="Continue with Google"
          className="flex min-h-10 w-full justify-center overflow-hidden rounded-md"
          ref={containerRef}
        />
      ) : null}

      {unavailableMessage ? (
        <p className="text-center text-sm text-muted-foreground" role="status">
          {unavailableMessage}
        </p>
      ) : null}
      {debugText ? (
        <p className="break-words text-center text-xs text-muted-foreground">
          {debugText}
        </p>
      ) : null}

      <Button
        className="w-full"
        disabled={isPending}
        onClick={startRedirectLogin}
        type="button"
        variant={unavailableMessage ? "secondary" : "ghost"}
      >
        {unavailableMessage
          ? "Continue with Google using redirect"
          : "Having trouble? Use Google redirect"}
      </Button>
    </div>
  );
};
