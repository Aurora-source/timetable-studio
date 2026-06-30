import { ApiError } from "../../utils/api-error.js";
import { createId } from "../../utils/id.js";

const authCodeTtlMs = 5 * 60 * 1_000;

type StoredAuthCode = {
  expiresAt: number;
  userId: string;
};

const authCodes = new Map<string, StoredAuthCode>();

const removeExpiredCodes = (): void => {
  const now = Date.now();

  authCodes.forEach((value, code) => {
    if (value.expiresAt <= now) {
      authCodes.delete(code);
    }
  });
};

export const issueGoogleAuthCode = (userId: string): string => {
  removeExpiredCodes();

  const code = createId();
  authCodes.set(code, {
    expiresAt: Date.now() + authCodeTtlMs,
    userId,
  });

  return code;
};

export const consumeGoogleAuthCode = (code: string): string => {
  const storedCode = authCodes.get(code);

  authCodes.delete(code);

  if (!storedCode || storedCode.expiresAt <= Date.now()) {
    throw new ApiError(
      401,
      "GOOGLE_AUTH_CODE_INVALID",
      "Google authentication code is invalid or expired.",
    );
  }

  return storedCode.userId;
};

export const resetGoogleAuthCodesForTests = (): void => {
  authCodes.clear();
};
