import rateLimit from "express-rate-limit";

import { ApiError } from "../../utils/api-error.js";

export const authRateLimiter = rateLimit({
  legacyHeaders: false,
  limit: 10,
  standardHeaders: "draft-7",
  windowMs: 15 * 60 * 1000,
  handler: (_request, _response, next) => {
    next(new ApiError(429, "AUTH_RATE_LIMITED", "Too many authentication attempts."));
  },
});
