import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { authRateLimiter } from "./auth.rate-limit.js";
import {
  currentUserController,
  loginWithEmailController,
  loginWithGoogleController,
  logoutController,
  refreshTokenController,
  registerWithEmailController,
  registerWithGoogleController,
} from "./auth.controller.js";

export const authRouter = Router();

authRouter.post("/login", authRateLimiter, loginWithEmailController);
authRouter.post("/google", authRateLimiter, loginWithGoogleController);
authRouter.post("/register", authRateLimiter, registerWithEmailController);
authRouter.post("/register/google", authRateLimiter, registerWithGoogleController);
authRouter.post("/refresh", refreshTokenController);
authRouter.post("/logout", logoutController);
authRouter.get("/me", requireAuth, currentUserController);
