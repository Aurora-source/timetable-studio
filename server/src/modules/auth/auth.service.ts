import type { Prisma, PrismaClient } from "@prisma/client";

import { getPrisma } from "../../config/prisma.js";
import { ApiError } from "../../utils/api-error.js";
import { createId } from "../../utils/id.js";
import type {
  EmailPasswordLoginInput,
  EmailPasswordRegisterInput,
  GoogleExchangeInput,
  GoogleLoginInput,
  RefreshTokenInput,
} from "./auth.schemas.js";
import type { AuthenticatedUser, AuthSession } from "./auth.types.js";
import {
  consumeGoogleAuthCode,
  issueGoogleAuthCode,
} from "./google-auth-code.service.js";
import {
  verifyGoogleIdToken,
  type GoogleIdentity,
} from "./google-oauth.service.js";
import { hashPassword, verifyPassword } from "./password.service.js";
import {
  createAccessToken,
  createRefreshToken,
  hashRefreshToken,
  tokenSettings,
  verifyRefreshToken,
} from "./token.service.js";

const userAuthSelect = {
  email: true,
  googleId: true,
  id: true,
  isActive: true,
  passwordHash: true,
  role: true,
  teacher: {
    select: {
      color: true,
      department: true,
      employeeCode: true,
      fullName: true,
      id: true,
    },
  },
} as const satisfies Prisma.UserSelect;

const publicUserSelect = {
  email: true,
  id: true,
  isActive: true,
  role: true,
  teacher: {
    select: {
      color: true,
      department: true,
      employeeCode: true,
      fullName: true,
      id: true,
    },
  },
} as const satisfies Prisma.UserSelect;

type AuthUserRecord = Prisma.UserGetPayload<{ select: typeof userAuthSelect }>;
type PublicUserRecord = Prisma.UserGetPayload<{ select: typeof publicUserSelect }>;
type RefreshTokenCreateDelegate = Pick<PrismaClient["refreshToken"], "create">;
type GoogleUserDelegate = Pick<
  PrismaClient["user"],
  "create" | "findFirst" | "findUnique" | "update"
>;

const authenticationFailed = (): ApiError =>
  new ApiError(401, "AUTH_INVALID_CREDENTIALS", "Invalid email or password.");

const accountAlreadyExists = (): ApiError =>
  new ApiError(409, "AUTH_ACCOUNT_EXISTS", "An account already exists for this email.");

const createEmployeeCode = (): string => `PERSONAL-${createId().slice(0, 8).toUpperCase()}`;

const fallbackNameFromEmail = (email: string): string => {
  const [localPart = "Teacher"] = email.split("@");

  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ")
    .trim() || "Teacher";
};

const sanitizeUser = (user: PublicUserRecord): AuthenticatedUser => ({
  email: user.email,
  id: user.id,
  isActive: user.isActive,
  role: user.role,
  teacher: user.teacher,
});

const createStoredRefreshToken = async (
  refreshTokenDelegate: RefreshTokenCreateDelegate,
  userId: string,
): Promise<string> => {
  const refreshToken = createRefreshToken(userId);

  await refreshTokenDelegate.create({
    data: {
      expiresAt: refreshToken.expiresAt,
      id: refreshToken.tokenId,
      tokenHash: hashRefreshToken(refreshToken.token),
      userId,
    },
  });

  return refreshToken.token;
};

const createSession = async (
  refreshTokenDelegate: RefreshTokenCreateDelegate,
  user: AuthUserRecord,
): Promise<AuthSession> => {
  const publicUser = sanitizeUser(user);
  const refreshToken = await createStoredRefreshToken(refreshTokenDelegate, user.id);

  return {
    accessToken: createAccessToken(user),
    expiresIn: tokenSettings.accessTokenTtlSeconds,
    refreshExpiresIn: tokenSettings.refreshTokenTtlSeconds,
    refreshToken,
    tokenType: "Bearer",
    user: publicUser,
  };
};

const resolveGoogleUser = async (
  userDelegate: GoogleUserDelegate,
  identity: GoogleIdentity,
): Promise<AuthUserRecord> => {
  const existingUser = await userDelegate.findFirst({
    select: userAuthSelect,
    where: {
      OR: [{ email: identity.email }, { googleId: identity.googleId }],
    },
  });

  if (!existingUser) {
    return userDelegate.create({
      data: {
        email: identity.email,
        googleId: identity.googleId,
        role: "PersonalTeacher",
        teacher: {
          create: {
            color: "#2563EB",
            department: "Personal",
            employeeCode: createEmployeeCode(),
            fullName: identity.name ?? fallbackNameFromEmail(identity.email),
          },
        },
      },
      select: userAuthSelect,
    });
  }

  if (!existingUser.isActive) {
    throw new ApiError(
      403,
      "GOOGLE_ACCOUNT_NOT_ALLOWED",
      "This Google account is not allowed to sign in.",
    );
  }

  if (existingUser.googleId && existingUser.googleId !== identity.googleId) {
    throw new ApiError(
      409,
      "GOOGLE_ACCOUNT_CONFLICT",
      "This email is linked to another Google account.",
    );
  }

  if (!existingUser.googleId) {
    return userDelegate.update({
      data: {
        googleId: identity.googleId,
      },
      select: userAuthSelect,
      where: {
        id: existingUser.id,
      },
    });
  }

  return existingUser;
};

const authenticateWithGoogle = async (
  identity: GoogleIdentity,
): Promise<AuthSession> => {
  const prisma = await getPrisma();
  const user = await prisma.$transaction((transaction) =>
    resolveGoogleUser(transaction.user, identity),
  );

  return createSession(prisma.refreshToken, user);
};

export const authService = {
  registerWithEmail: async (input: EmailPasswordRegisterInput): Promise<AuthSession> => {
    const prisma = await getPrisma();
    const existingUser = await prisma.user.findUnique({
      select: {
        id: true,
      },
      where: {
        email: input.email,
      },
    });

    if (existingUser) {
      throw accountAlreadyExists();
    }

    const passwordHash = await hashPassword(input.password);

    return prisma.$transaction(async (transaction) => {
      const user = await transaction.user.create({
        data: {
          email: input.email,
          passwordHash,
          role: "PersonalTeacher",
          teacher: {
            create: {
              color: "#2563EB",
              department: "Personal",
              employeeCode: createEmployeeCode(),
              fullName: input.fullName,
            },
          },
        },
        select: userAuthSelect,
      });

      return createSession(transaction.refreshToken, user);
    });
  },

  registerWithGoogle: async (input: GoogleLoginInput): Promise<AuthSession> => {
    const identity = await verifyGoogleIdToken(input.idToken);

    return authenticateWithGoogle(identity);
  },

  loginWithEmail: async (input: EmailPasswordLoginInput): Promise<AuthSession> => {
    const prisma = await getPrisma();
    const user = await prisma.user.findUnique({
      select: userAuthSelect,
      where: {
        email: input.email,
      },
    });
    const passwordMatches = await verifyPassword(
      user?.passwordHash ?? null,
      input.password,
    );

    if (!user || !user.isActive || !user.passwordHash || !passwordMatches) {
      throw authenticationFailed();
    }

    return createSession(prisma.refreshToken, user);
  },

  loginWithGoogle: async (input: GoogleLoginInput): Promise<AuthSession> => {
    const identity = await verifyGoogleIdToken(input.idToken);

    return authenticateWithGoogle(identity);
  },

  createGoogleRedirectCode: async (identity: GoogleIdentity): Promise<string> => {
    const prisma = await getPrisma();
    const user = await prisma.$transaction((transaction) =>
      resolveGoogleUser(transaction.user, identity),
    );

    return issueGoogleAuthCode(user.id);
  },

  exchangeGoogleRedirectCode: async (
    input: GoogleExchangeInput,
  ): Promise<AuthSession> => {
    const userId = consumeGoogleAuthCode(input.code);
    const prisma = await getPrisma();
    const user = await prisma.user.findUnique({
      select: userAuthSelect,
      where: {
        id: userId,
      },
    });

    if (!user?.isActive) {
      throw new ApiError(401, "GOOGLE_AUTH_CODE_INVALID", "Google login is invalid.");
    }

    return createSession(prisma.refreshToken, user);
  },

  refreshSession: async (input: RefreshTokenInput): Promise<AuthSession> => {
    const prisma = await getPrisma();
    let refreshPayload: ReturnType<typeof verifyRefreshToken>;

    try {
      refreshPayload = verifyRefreshToken(input.refreshToken);
    } catch {
      throw new ApiError(401, "REFRESH_TOKEN_INVALID", "Refresh token is invalid.");
    }

    const tokenHash = hashRefreshToken(input.refreshToken);
    const storedRefreshToken = await prisma.refreshToken.findUnique({
      include: {
        user: {
          select: userAuthSelect,
        },
      },
      where: {
        tokenHash,
      },
    });
    const now = new Date();

    if (
      !storedRefreshToken ||
      storedRefreshToken.id !== refreshPayload.tokenId ||
      storedRefreshToken.userId !== refreshPayload.userId ||
      storedRefreshToken.revokedAt ||
      storedRefreshToken.expiresAt <= now ||
      !storedRefreshToken.user.isActive
    ) {
      throw new ApiError(401, "REFRESH_TOKEN_INVALID", "Refresh token is invalid.");
    }

    return prisma.$transaction(async (transaction) => {
      await transaction.refreshToken.update({
        data: {
          revokedAt: now,
        },
        where: {
          id: storedRefreshToken.id,
        },
      });

      return createSession(transaction.refreshToken, storedRefreshToken.user);
    });
  },

  logout: async (input: RefreshTokenInput): Promise<{ success: true }> => {
    const prisma = await getPrisma();
    const tokenHash = hashRefreshToken(input.refreshToken);

    await prisma.refreshToken.updateMany({
      data: {
        revokedAt: new Date(),
      },
      where: {
        revokedAt: null,
        tokenHash,
      },
    });

    return { success: true };
  },

  currentUser: async (userId: string): Promise<AuthenticatedUser> => {
    const prisma = await getPrisma();
    const user = await prisma.user.findUnique({
      select: publicUserSelect,
      where: {
        id: userId,
      },
    });

    if (!user?.isActive) {
      throw new ApiError(401, "AUTH_INVALID", "Authentication is invalid.");
    }

    return sanitizeUser(user);
  },
};
