import type { ApiFailure } from "@school-scheduler/shared";
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

import { env } from "../config/env.js";
import { ApiError } from "../utils/api-error.js";
import { createMeta } from "../utils/http-response.js";

const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof ZodError) {
    return new ApiError(
      400,
      "VALIDATION_ERROR",
      "Request validation failed.",
      error.flatten(),
    );
  }

  return new ApiError(500, "INTERNAL_SERVER_ERROR", "An unexpected error occurred.");
};

export const errorMiddleware: ErrorRequestHandler = (error, request, response, _next) => {
  const apiError = toApiError(error);
  const payload: ApiFailure = {
    error: {
      code: apiError.code,
      message: apiError.message,
      details: env.NODE_ENV === "production" ? undefined : apiError.details,
    },
    meta: createMeta(request),
  };

  response.status(apiError.statusCode).json(payload);
};
