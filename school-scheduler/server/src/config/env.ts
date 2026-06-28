import "dotenv/config";

import { z } from "zod";

const developmentAccessSecret = "development-access-secret-change-before-production";
const developmentRefreshSecret = "development-refresh-secret-change-before-production";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:5173"),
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
});

export const env = envSchema.parse(process.env);

if (env.NODE_ENV === "production") {
  const usingDevelopmentSecret =
    env.JWT_ACCESS_SECRET === developmentAccessSecret ||
    env.JWT_REFRESH_SECRET === developmentRefreshSecret;

  if (usingDevelopmentSecret) {
    throw new Error("Production JWT secrets must be set in server/.env.");
  }
}
