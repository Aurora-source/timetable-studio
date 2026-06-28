import { createHash, randomBytes } from "node:crypto";

import { authTokenPayloadSchema } from "@school-scheduler/shared";
import jwt, { type SignOptions } from "jsonwebtoken";
import { z } from "zod";

import { env } from "../../config/env.js";
import { createId } from "../../utils/id.js";

const accessTokenExpiresIn = "15m" satisfies SignOptions["expiresIn"];
const refreshTokenExpiresIn = "7d" satisfies SignOptions["expiresIn"];
const accessTokenTtlSeconds = 15 * 60;
const refreshTokenTtlSeconds = 7 * 24 * 60 * 60;

export const refreshTokenPayloadSchema = z.object({
  tokenId: z.string().uuid(),
  userId: z.string().uuid(),
  type: z.literal("refresh"),
});

export type RefreshTokenPayload = z.infer<typeof refreshTokenPayloadSchema>;

export type TokenSubject = {
  id: string;
  email: string;
  role:
    | "PersonalTeacher"
    | "Teacher"
    | "SchoolAdmin"
    | "SchoolOwner"
    | "PlatformAdmin"
    | "Admin"
    | "SuperAdmin";
};

export const tokenSettings = {
  accessTokenTtlSeconds,
  refreshTokenTtlSeconds,
};

export const createAccessToken = (user: TokenSubject): string =>
  jwt.sign(
    authTokenPayloadSchema.parse({
      email: user.email,
      role: user.role,
      userId: user.id,
    }),
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: accessTokenExpiresIn,
      subject: user.id,
    },
  );

export const createRefreshToken = (
  userId: string,
): { expiresAt: Date; token: string; tokenId: string } => {
  const tokenId = createId();
  const nonce = randomBytes(32).toString("base64url");
  const token = jwt.sign(
    {
      nonce,
      tokenId,
      type: "refresh",
      userId,
    },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: refreshTokenExpiresIn,
      subject: userId,
    },
  );

  return {
    expiresAt: new Date(Date.now() + refreshTokenTtlSeconds * 1000),
    token,
    tokenId,
  };
};

export const hashRefreshToken = (refreshToken: string): string =>
  createHash("sha256").update(refreshToken).digest("hex");

export const verifyAccessToken = (accessToken: string): TokenSubject => {
  const decodedToken = jwt.verify(accessToken, env.JWT_ACCESS_SECRET);
  const parsedPayload = authTokenPayloadSchema.parse(decodedToken);

  if (parsedPayload.role === "Visitor") {
    throw new Error("Visitors cannot authenticate with JWT.");
  }

  return {
    email: parsedPayload.email,
    id: parsedPayload.userId,
    role: parsedPayload.role,
  };
};

export const verifyRefreshToken = (refreshToken: string): RefreshTokenPayload => {
  const decodedToken = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);

  return refreshTokenPayloadSchema.parse(decodedToken);
};
