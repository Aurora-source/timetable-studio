import type { RequestHandler } from "express";

import { env } from "../../config/env.js";
import { ApiError } from "../../utils/api-error.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { createId } from "../../utils/id.js";
import { sendData } from "../../utils/http-response.js";
import {
  emailPasswordLoginSchema,
  emailPasswordRegisterSchema,
  googleCallbackSchema,
  googleExchangeSchema,
  googleLoginSchema,
  refreshTokenSchema,
} from "./auth.schemas.js";
import { authService } from "./auth.service.js";
import {
  createGoogleAuthorizationUrl,
  verifyGoogleAuthorizationCode,
} from "./google-oauth.service.js";

const googleStateCookie = "google_oauth_state";
const googleStateCookieOptions = {
  httpOnly: true,
  maxAge: 10 * 60 * 1_000,
  path: "/api/auth/google",
  sameSite: "lax" as const,
  secure: env.NODE_ENV === "production",
};

const getGoogleFrontendCallbackUrl = (): URL => {
  if (env.GOOGLE_FRONTEND_REDIRECT_URL) {
    return new URL(env.GOOGLE_FRONTEND_REDIRECT_URL);
  }

  const clientOrigin = env.CLIENT_ORIGINS[0];

  if (!clientOrigin) {
    throw new ApiError(
      503,
      "GOOGLE_OAUTH_NOT_CONFIGURED",
      "Google OAuth frontend redirect is not configured.",
    );
  }

  return new URL("/auth/google/callback", clientOrigin);
};

export const loginWithEmailController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = emailPasswordLoginSchema.parse(request.body);
    const result = await authService.loginWithEmail(input);

    sendData(response, request, result);
  },
);

export const registerWithEmailController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = emailPasswordRegisterSchema.parse(request.body);
    const result = await authService.registerWithEmail(input);

    sendData(response, request, result, 201);
  },
);

export const registerWithGoogleController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = googleLoginSchema.parse(request.body);
    const result = await authService.registerWithGoogle(input);

    sendData(response, request, result, 201);
  },
);

export const loginWithGoogleController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = googleLoginSchema.parse(request.body);
    const result = await authService.loginWithGoogle(input);

    sendData(response, request, result);
  },
);

export const startGoogleRedirectController: RequestHandler = asyncHandler(
  async (_request, response) => {
    const state = createId();
    const authorizationUrl = createGoogleAuthorizationUrl(state);

    response.cookie(googleStateCookie, state, googleStateCookieOptions);
    response.redirect(authorizationUrl);
  },
);

export const googleRedirectCallbackController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = googleCallbackSchema.parse(request.query);
    const cookies = request.cookies as Record<string, unknown>;
    const storedState = cookies[googleStateCookie];

    response.clearCookie(googleStateCookie, googleStateCookieOptions);

    if (typeof storedState !== "string" || storedState !== input.state) {
      throw new ApiError(
        401,
        "GOOGLE_OAUTH_STATE_INVALID",
        "Google OAuth state is invalid or expired.",
      );
    }

    const identity = await verifyGoogleAuthorizationCode(input.code);
    const oneTimeCode = await authService.createGoogleRedirectCode(identity);
    const frontendCallbackUrl = getGoogleFrontendCallbackUrl();

    frontendCallbackUrl.searchParams.set("code", oneTimeCode);
    response.redirect(frontendCallbackUrl.toString());
  },
);

export const exchangeGoogleRedirectCodeController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = googleExchangeSchema.parse(request.body);
    const result = await authService.exchangeGoogleRedirectCode(input);

    sendData(response, request, result);
  },
);

export const refreshTokenController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = refreshTokenSchema.parse(request.body);
    const result = await authService.refreshSession(input);

    sendData(response, request, result);
  },
);

export const logoutController: RequestHandler = asyncHandler(
  async (request, response) => {
    const input = refreshTokenSchema.parse(request.body);
    const result = await authService.logout(input);

    sendData(response, request, result);
  },
);

export const currentUserController: RequestHandler = asyncHandler(
  async (request, response) => {
    const result = await authService.currentUser(request.auth?.userId ?? "");

    sendData(response, request, result);
  },
);
