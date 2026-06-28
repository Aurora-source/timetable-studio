import type { RequestHandler } from "express";

import { asyncHandler } from "../../utils/async-handler.js";
import { sendData } from "../../utils/http-response.js";
import {
  emailPasswordLoginSchema,
  emailPasswordRegisterSchema,
  googleLoginSchema,
  refreshTokenSchema,
} from "./auth.schemas.js";
import { authService } from "./auth.service.js";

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
