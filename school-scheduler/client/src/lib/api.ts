import type { ApiFailure, ApiSuccess } from "@school-scheduler/shared";

import { readStoredAuthSession } from "@/features/auth/auth-storage";
import { readActiveSchoolId } from "@/features/schools/school-storage";

const fallbackApiUrl = "http://localhost:4000";

export const apiBaseUrl = import.meta.env.VITE_API_URL ?? fallbackApiUrl;

export const createApiUrl = (path: string): string => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  return `${apiBaseUrl}${normalizedPath}`;
};

type UnauthorizedHandler = () => void;

type ApiRequestOptions = RequestInit & {
  auth?: boolean;
  skipUnauthorizedHandler?: boolean;
};

export class ApiClientError extends Error {
  public readonly code: string;
  public readonly details?: unknown;
  public readonly status: number;

  public constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

let unauthorizedHandler: UnauthorizedHandler | null = null;

export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null): void => {
  unauthorizedHandler = handler;
};

const createHeaders = (options: ApiRequestOptions): Headers => {
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (options.auth !== false) {
    const accessToken = readStoredAuthSession()?.accessToken;

    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }
  }

  const activeSchoolId = readActiveSchoolId();

  if (activeSchoolId) {
    headers.set("X-School-Id", activeSchoolId);
  }

  return headers;
};

const parseJson = async <TData>(
  response: Response,
): Promise<ApiSuccess<TData> | ApiFailure> => {
  try {
    return (await response.json()) as ApiSuccess<TData> | ApiFailure;
  } catch {
    throw new ApiClientError(
      response.status,
      "INVALID_RESPONSE",
      "Invalid API response.",
    );
  }
};

export const apiRequest = async <TData>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<TData> => {
  let response: Response;

  try {
    response = await fetch(createApiUrl(path), {
      ...options,
      headers: createHeaders(options),
    });
  } catch {
    throw new ApiClientError(0, "NETWORK_ERROR", "Unable to reach the server.");
  }

  const payload = await parseJson<TData>(response);

  if (!response.ok || "error" in payload) {
    const error =
      "error" in payload
        ? new ApiClientError(
            response.status,
            payload.error.code,
            payload.error.message,
            payload.error.details,
          )
        : new ApiClientError(response.status, "HTTP_ERROR", response.statusText);

    if (response.status === 401 && !options.skipUnauthorizedHandler) {
      unauthorizedHandler?.();
    }

    throw error;
  }

  return payload.data;
};
