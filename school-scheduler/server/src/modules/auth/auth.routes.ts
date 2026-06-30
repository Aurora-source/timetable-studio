import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { authRateLimiter } from "./auth.rate-limit.js";
import {
  currentUserController,
  exchangeGoogleRedirectCodeController,
  googleRedirectCallbackController,
  loginWithEmailController,
  loginWithGoogleController,
  logoutController,
  refreshTokenController,
  registerWithEmailController,
  registerWithGoogleController,
  startGoogleRedirectController,
} from "./auth.controller.js";

export const authRouter = Router();

authRouter.post("/login", authRateLimiter, loginWithEmailController);
authRouter.post("/google", authRateLimiter, loginWithGoogleController);
authRouter.get("/google/start", authRateLimiter, startGoogleRedirectController);
authRouter.get("/google/callback", googleRedirectCallbackController);
authRouter.post(
  "/google/exchange",
  authRateLimiter,
  exchangeGoogleRedirectCodeController,
);
authRouter.post("/register", authRateLimiter, registerWithEmailController);
authRouter.post("/register/google", authRateLimiter, registerWithGoogleController);
authRouter.post("/refresh", refreshTokenController);
authRouter.post("/logout", logoutController);
authRouter.get("/me", requireAuth, currentUserController);
