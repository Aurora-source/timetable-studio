import { appRoutes } from "@school-scheduler/shared";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useToast } from "@/components/ui/toast";
import { queryClient } from "@/lib/query-client";
import { setUnauthorizedHandler } from "@/lib/api";

import {
  clearStoredAuthSession,
  readStoredAuthSession,
  replaceStoredAuthSession,
  writeStoredAuthSession,
} from "./auth-storage";
import type { AuthSessionResponse, AuthUser, StoredAuthSession } from "./auth-types";
import { currentUserRequest, refreshSessionRequest } from "./auth-api";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type AuthContextValue = {
  accessToken: string | null;
  clearSession: (options?: { redirect?: boolean; sessionExpired?: boolean }) => void;
  isAuthenticated: boolean;
  refreshSession: () => Promise<StoredAuthSession>;
  session: StoredAuthSession | null;
  setSession: (session: AuthSessionResponse, rememberMe: boolean) => StoredAuthSession;
  status: AuthStatus;
  user: AuthUser | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const refreshSkewMs = 60_000;

const isLoginRoute = (path: string): boolean =>
  path === appRoutes.login || path === appRoutes.register || path === appRoutes.sessionExpired;

const redirectToSessionExpired = (): void => {
  if (!isLoginRoute(window.location.pathname)) {
    window.location.assign(appRoutes.sessionExpired);
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { showToast } = useToast();
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [session, setSessionState] = useState<StoredAuthSession | null>(null);
  const sessionRef = useRef<StoredAuthSession | null>(null);
  const refreshPromiseRef = useRef<Promise<StoredAuthSession> | null>(null);

  const updateSession = useCallback((nextSession: StoredAuthSession | null) => {
    sessionRef.current = nextSession;
    setSessionState(nextSession);
    setStatus(nextSession ? "authenticated" : "unauthenticated");
  }, []);

  const clearSession = useCallback(
    (options: { redirect?: boolean; sessionExpired?: boolean } = {}) => {
      clearStoredAuthSession();
      updateSession(null);
      queryClient.clear();

      if (options.sessionExpired) {
        showToast({
          description: "Please sign in again to continue.",
          title: "Session expired",
          variant: "warning",
        });
      }

      if (options.redirect) {
        window.location.assign(
          options.sessionExpired ? appRoutes.sessionExpired : appRoutes.login,
        );
      }
    },
    [showToast, updateSession],
  );

  const setSession = useCallback(
    (nextSession: AuthSessionResponse, rememberMe: boolean): StoredAuthSession => {
      const storedSession = writeStoredAuthSession(nextSession, rememberMe);

      updateSession(storedSession);

      return storedSession;
    },
    [updateSession],
  );

  const refreshSession = useCallback(async (): Promise<StoredAuthSession> => {
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const currentSession = sessionRef.current ?? readStoredAuthSession();

    if (!currentSession) {
      clearSession();
      throw new Error("No refresh token is available.");
    }

    if (currentSession.refreshExpiresAt <= Date.now()) {
      clearSession({ redirect: true, sessionExpired: true });
      throw new Error("Refresh token expired.");
    }

    refreshPromiseRef.current = refreshSessionRequest(currentSession.refreshToken)
      .then((nextSession) => {
        const storedSession = replaceStoredAuthSession(nextSession, currentSession);

        updateSession(storedSession);
        return storedSession;
      })
      .catch((error: unknown) => {
        clearSession({ redirect: true, sessionExpired: true });
        throw error;
      })
      .finally(() => {
        refreshPromiseRef.current = null;
      });

    return refreshPromiseRef.current;
  }, [clearSession, updateSession]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (!readStoredAuthSession()) {
        clearSession();
        return;
      }

      void refreshSession().catch(() => {
        if (readStoredAuthSession()) {
          redirectToSessionExpired();
        }
      });
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [clearSession, refreshSession]);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async (): Promise<void> => {
      const storedSession = readStoredAuthSession();

      if (!storedSession) {
        if (isMounted) {
          setStatus("unauthenticated");
        }
        return;
      }

      if (storedSession.refreshExpiresAt <= Date.now()) {
        clearSession({ redirect: true, sessionExpired: true });
        return;
      }

      updateSession(storedSession);

      try {
        const activeSession =
          storedSession.expiresAt <= Date.now() + refreshSkewMs
            ? await refreshSession()
            : storedSession;
        const currentUser = await currentUserRequest();

        if (!isMounted) {
          return;
        }

        updateSession({
          ...activeSession,
          user: currentUser,
        });
      } catch {
        if (isMounted) {
          await refreshSession().catch(() => {
            clearSession({ redirect: true, sessionExpired: true });
          });
        }
      }
    };

    void restoreSession();

    return () => {
      isMounted = false;
    };
  }, [clearSession, refreshSession, updateSession]);

  useEffect(() => {
    if (!session) {
      return undefined;
    }

    const refreshDelay = Math.max(session.expiresAt - Date.now() - refreshSkewMs, 0);
    const timeoutId = window.setTimeout(() => {
      void refreshSession();
    }, refreshDelay);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [refreshSession, session]);

  const value = useMemo<AuthContextValue>(
    () => ({
      accessToken: session?.accessToken ?? null,
      clearSession,
      isAuthenticated: status === "authenticated",
      refreshSession,
      session,
      setSession,
      status,
      user: session?.user ?? null,
    }),
    [clearSession, refreshSession, session, setSession, status],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return context;
};
