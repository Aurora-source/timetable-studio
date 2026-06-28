import { OAuth2Client } from "google-auth-library";

import { env } from "../../config/env.js";
import { ApiError } from "../../utils/api-error.js";

export type GoogleIdentity = {
  email: string;
  googleId: string;
  name: string | null;
};

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

export const verifyGoogleIdToken = async (idToken: string): Promise<GoogleIdentity> => {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new ApiError(
      503,
      "GOOGLE_OAUTH_NOT_CONFIGURED",
      "Google OAuth is not configured.",
    );
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      audience: env.GOOGLE_CLIENT_ID,
      idToken,
    });
    const payload = ticket.getPayload();

    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
      throw new ApiError(401, "GOOGLE_TOKEN_INVALID", "The Google token is invalid.");
    }

    return {
      email: payload.email.toLowerCase(),
      googleId: payload.sub,
      name: payload.name ?? null,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(401, "GOOGLE_TOKEN_INVALID", "The Google token is invalid.");
  }
};
