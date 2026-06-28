import morgan from "morgan";

import { env } from "../config/env.js";

export const loggingMiddleware = morgan(
  env.NODE_ENV === "production" ? "combined" : "dev",
);
