import type { AuthSessionResponse, StoredAuthSession } from "./auth-types";

const storageKey = "school-scheduler-auth";

const getStorage = (rememberMe: boolean): Storage =>
  rememberMe ? window.localStorage : window.sessionStorage;

const parseStoredSession = (value: string | null): StoredAuthSession | null => {
  if (!value) {
    return null;
  }

  try {
    const parsedValue = JSON.parse(value) as StoredAuthSession;

    if (
      typeof parsedValue.accessToken !== "string" ||
      typeof parsedValue.refreshToken !== "string" ||
      typeof parsedValue.expiresAt !== "number" ||
      typeof parsedValue.refreshExpiresAt !== "number"
    ) {
      return null;
    }

    return parsedValue;
  } catch {
    return null;
  }
};

export const readStoredAuthSession = (): StoredAuthSession | null =>
  parseStoredSession(window.localStorage.getItem(storageKey)) ??
  parseStoredSession(window.sessionStorage.getItem(storageKey));

export const writeStoredAuthSession = (
  session: AuthSessionResponse,
  rememberMe: boolean,
): StoredAuthSession => {
  const storedSession: StoredAuthSession = {
    ...session,
    expiresAt: Date.now() + session.expiresIn * 1000,
    refreshExpiresAt: Date.now() + session.refreshExpiresIn * 1000,
    rememberMe,
  };

  window.localStorage.removeItem(storageKey);
  window.sessionStorage.removeItem(storageKey);
  getStorage(rememberMe).setItem(storageKey, JSON.stringify(storedSession));

  return storedSession;
};

export const replaceStoredAuthSession = (
  session: AuthSessionResponse,
  currentSession: StoredAuthSession | null,
): StoredAuthSession =>
  writeStoredAuthSession(session, currentSession?.rememberMe ?? true);

export const clearStoredAuthSession = (): void => {
  window.localStorage.removeItem(storageKey);
  window.sessionStorage.removeItem(storageKey);
};
