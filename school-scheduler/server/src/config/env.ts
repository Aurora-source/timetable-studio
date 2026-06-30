import "dotenv/config";

import { z } from "zod";

import { parseClientOrigins } from "./client-origins.js";

const developmentAccessSecret = "development-access-secret-change-before-production";
const developmentRefreshSecret = "development-refresh-secret-change-before-production";
const defaultClientOrigins = "http://localhost:5173";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_ORIGIN: z.string().optional(),
  CLIENT_ORIGINS: z.string().optional(),
  DATABASE_URL: z
    .string()
    .min(1)
    .default(
      "postgresql://school_scheduler_user:school_scheduler_password@localhost:5432/school_scheduler?schema=public",
    ),
  JWT_ACCESS_SECRET: z.string().min(32).default(developmentAccessSecret),
  JWT_REFRESH_SECRET: z.string().min(32).default(developmentRefreshSecret),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CALLBACK_URL: z.string().url().optional(),
  GOOGLE_FRONTEND_REDIRECT_URL: z.string().url().optional(),
});

const parsedEnv = envSchema.parse(process.env);
const clientOriginsValue =
  parsedEnv.CLIENT_ORIGINS?.trim() ||
  parsedEnv.CLIENT_ORIGIN?.trim() ||
  defaultClientOrigins;

export const env = {
  ...parsedEnv,
  CLIENT_ORIGINS: parseClientOrigins(clientOriginsValue),
};

if (env.NODE_ENV === "production") {
  const usingDevelopmentSecret =
    env.JWT_ACCESS_SECRET === developmentAccessSecret ||
    env.JWT_REFRESH_SECRET === developmentRefreshSecret;

  if (usingDevelopmentSecret) {
    throw new Error("Production JWT secrets must be set in server/.env.");
  }
}
