import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import passport from "passport";

import { createCorsOrigin } from "./config/client-origins.js";
import { configurePassport } from "./config/passport.js";
import { env } from "./config/env.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { loggingMiddleware } from "./middleware/logging.middleware.js";
import { notFoundMiddleware } from "./middleware/not-found.middleware.js";
import { optionalJwtMiddleware } from "./middleware/auth.middleware.js";
import { requestContextMiddleware } from "./middleware/request-context.middleware.js";
import { apiRouter } from "./routes/index.js";
import { healthRouter } from "./routes/health.routes.js";

export const createApp = (): express.Express => {
  configurePassport();

  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin: createCorsOrigin(env.CLIENT_ORIGINS),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(requestContextMiddleware);
  app.use(loggingMiddleware);
  app.use(passport.initialize());
  app.use(optionalJwtMiddleware);

  app.use("/health", healthRouter);
  app.use("/api", apiRouter);
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
};
