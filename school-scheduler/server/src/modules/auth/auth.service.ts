import type { Prisma, PrismaClient } from "@prisma/client";

import { getPrisma } from "../../config/prisma.js";
import { ApiError } from "../../utils/api-error.js";
import type {
  EmailPasswordLoginInput,
  GoogleLoginInput,
  RefreshTokenInput,
} from "./auth.schemas.js";
import type { AuthenticatedUser, AuthSession } from "./auth.types.js";
import { verifyGoogleIdToken } from "./google-oauth.service.js";
import { verifyPassword } from "./password.service.js";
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

const authenticationFailed = (): ApiError =>
  new ApiError(401, "AUTH_INVALID_CREDENTIALS", "Invalid email or password.");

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

export const authService = {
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
    const prisma = await getPrisma();
    const googleIdentity = await verifyGoogleIdToken(input.idToken);
    const user = await prisma.user.findUnique({
      select: userAuthSelect,
      where: {
        googleId: googleIdentity.googleId,
      },
    });

    if (!user || !user.isActive) {
      throw new ApiError(
        403,
        "GOOGLE_ACCOUNT_NOT_ALLOWED",
        "This Google account is not allowed to sign in.",
      );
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
