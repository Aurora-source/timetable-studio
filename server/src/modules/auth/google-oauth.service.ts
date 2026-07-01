import { OAuth2Client } from "google-auth-library";

import { env } from "../../config/env.js";
import { ApiError } from "../../utils/api-error.js";

export type GoogleIdentity = {
  email: string;
  googleId: string;
  name: string | null;
};

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

const requireGoogleRedirectConfiguration = (): {
  callbackUrl: string;
  clientId: string;
  clientSecret: string;
} => {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.GOOGLE_CALLBACK_URL) {
    throw new ApiError(
      503,
      "GOOGLE_OAUTH_NOT_CONFIGURED",
      "Google OAuth redirect is not configured.",
    );
  }

  return {
    callbackUrl: env.GOOGLE_CALLBACK_URL,
    clientId: env.GOOGLE_CLIENT_ID,
    clientSecret: env.GOOGLE_CLIENT_SECRET,
  };
};

const readVerifiedIdentity = async (
  idToken: string,
  client: OAuth2Client,
): Promise<GoogleIdentity> => {
  const ticket = await client.verifyIdToken({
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
};

export const verifyGoogleIdToken = async (idToken: string): Promise<GoogleIdentity> => {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new ApiError(
      503,
      "GOOGLE_OAUTH_NOT_CONFIGURED",
      "Google OAuth is not configured.",
    );
  }

  try {
    return await readVerifiedIdentity(idToken, googleClient);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(401, "GOOGLE_TOKEN_INVALID", "The Google token is invalid.");
  }
};

export const createGoogleAuthorizationUrl = (state: string): string => {
  const configuration = requireGoogleRedirectConfiguration();
  const client = new OAuth2Client(
    configuration.clientId,
    configuration.clientSecret,
    configuration.callbackUrl,
  );

  return client.generateAuthUrl({
    access_type: "online",
    prompt: "select_account",
    scope: ["openid", "email", "profile"],
    state,
  });
};

export const verifyGoogleAuthorizationCode = async (
  authorizationCode: string,
): Promise<GoogleIdentity> => {
  const configuration = requireGoogleRedirectConfiguration();
  const client = new OAuth2Client(
    configuration.clientId,
    configuration.clientSecret,
    configuration.callbackUrl,
  );

  try {
    const { tokens } = await client.getToken(authorizationCode);

    if (!tokens.id_token) {
      throw new ApiError(401, "GOOGLE_TOKEN_INVALID", "Google did not return an ID token.");
    }

    return await readVerifiedIdentity(tokens.id_token, client);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      401,
      "GOOGLE_AUTHORIZATION_FAILED",
      "Google authorization could not be completed.",
    );
  }
};
