import type { Prisma, RefreshToken, User } from "@prisma/client";
import { UserRole } from "@prisma/client";

import { createId } from "../../utils/id.js";
import { hashPassword } from "./password.service.js";

type TestTeacherRecord = {
  color: string | null;
  department: string;
  employeeCode: string;
  fullName: string;
  id: string;
};

export type TestUserRecord = User & {
  teacher: TestTeacherRecord | null;
};

export type TestRefreshTokenRecord = RefreshToken & {
  user: TestUserRecord;
};

export type AuthTestDatabase = {
  refreshTokens: TestRefreshTokenRecord[];
  users: TestUserRecord[];
};

type TestPrismaClient = {
  refreshToken: {
    create: (input: {
      data: Prisma.RefreshTokenUncheckedCreateInput;
    }) => Promise<TestRefreshTokenRecord>;
    findUnique: (input: {
      where: Prisma.RefreshTokenWhereUniqueInput;
    }) => Promise<TestRefreshTokenRecord | null>;
    update: (input: {
      data: Prisma.RefreshTokenUpdateInput;
      where: Prisma.RefreshTokenWhereUniqueInput;
    }) => Promise<TestRefreshTokenRecord>;
    updateMany: (input: {
      data: Prisma.RefreshTokenUpdateManyMutationInput;
      where: Prisma.RefreshTokenWhereInput;
    }) => Promise<{ count: number }>;
  };
  user: {
    create: (input: {
      data: {
        email: string;
        googleId?: string | null;
        passwordHash?: string | null;
        role?: UserRole;
        teacher?: {
          create: {
            color?: string | null;
            department: string;
            employeeCode: string;
            fullName: string;
          };
        };
      };
    }) => Promise<TestUserRecord>;
    findFirst: (input: {
      where: {
        OR: Array<{ email?: string; googleId?: string }>;
      };
    }) => Promise<TestUserRecord | null>;
    findUnique: (input: {
      where: Prisma.UserWhereUniqueInput;
    }) => Promise<TestUserRecord | null>;
    update: (input: {
      data: {
        googleId?: string;
      };
      where: Prisma.UserWhereUniqueInput;
    }) => Promise<TestUserRecord>;
  };
  $transaction: <TResult>(
    callback: (transaction: TestPrismaClient) => Promise<TResult>,
  ) => Promise<TResult>;
};

const now = (): Date => new Date();

const toDate = (value: Date | string | undefined): Date => {
  if (value instanceof Date) {
    return value;
  }

  if (typeof value === "string") {
    return new Date(value);
  }

  return now();
};

export const createTestUser = async (
  overrides: Partial<
    Pick<User, "email" | "googleId" | "isActive" | "passwordHash" | "role">
  > = {},
): Promise<TestUserRecord> => ({
  createdAt: now(),
  email: overrides.email ?? `teacher-${createId()}@school.test`,
  googleId: overrides.googleId ?? null,
  id: createId(),
  isActive: overrides.isActive ?? true,
  passwordHash:
    overrides.passwordHash === undefined
      ? await hashPassword("CorrectHorseBatteryStaple#2026")
      : overrides.passwordHash,
  role: overrides.role ?? UserRole.Teacher,
  teacher: null,
  updatedAt: now(),
});

export const createAuthTestPrisma = (database: AuthTestDatabase): TestPrismaClient => {
  const selectUser = (user: TestUserRecord | null): TestUserRecord | null => user;
  const findUserByWhere = (where: Prisma.UserWhereUniqueInput): TestUserRecord | null => {
    if (where.email) {
      return database.users.find((user) => user.email === where.email) ?? null;
    }

    if (where.googleId) {
      return database.users.find((user) => user.googleId === where.googleId) ?? null;
    }

    if (where.id) {
      return database.users.find((user) => user.id === where.id) ?? null;
    }

    return null;
  };

  const client: TestPrismaClient = {
    refreshToken: {
      create: async ({ data }: { data: Prisma.RefreshTokenUncheckedCreateInput }) => {
        const user = database.users.find((item) => item.id === data.userId);

        if (!user) {
          throw new Error("Test user was not found.");
        }

        const refreshToken: TestRefreshTokenRecord = {
          createdAt: toDate(data.createdAt),
          expiresAt: toDate(data.expiresAt),
          id: data.id ?? createId(),
          revokedAt: data.revokedAt instanceof Date ? data.revokedAt : null,
          tokenHash: data.tokenHash,
          updatedAt: toDate(data.updatedAt),
          user,
          userId: data.userId,
        };

        database.refreshTokens.push(refreshToken);

        return refreshToken;
      },
      findUnique: async ({ where }: { where: Prisma.RefreshTokenWhereUniqueInput }) => {
        if (where.tokenHash) {
          return (
            database.refreshTokens.find((token) => token.tokenHash === where.tokenHash) ??
            null
          );
        }

        if (where.id) {
          return database.refreshTokens.find((token) => token.id === where.id) ?? null;
        }

        return null;
      },
      update: async ({
        data,
        where,
      }: {
        data: Prisma.RefreshTokenUpdateInput;
        where: Prisma.RefreshTokenWhereUniqueInput;
      }) => {
        const refreshToken =
          database.refreshTokens.find((token) => token.id === where.id) ?? null;

        if (!refreshToken) {
          throw new Error("Test refresh token was not found.");
        }

        if (data.revokedAt instanceof Date) {
          refreshToken.revokedAt = data.revokedAt;
        }

        refreshToken.updatedAt = now();

        return refreshToken;
      },
      updateMany: async ({
        data,
        where,
      }: {
        data: Prisma.RefreshTokenUpdateManyMutationInput;
        where: Prisma.RefreshTokenWhereInput;
      }) => {
        let count = 0;

        for (const refreshToken of database.refreshTokens) {
          const tokenHashMatches =
            typeof where.tokenHash === "string"
              ? refreshToken.tokenHash === where.tokenHash
              : true;
          const revokedAtMatches =
            where.revokedAt === null ? refreshToken.revokedAt === null : true;

          if (tokenHashMatches && revokedAtMatches) {
            refreshToken.revokedAt =
              data.revokedAt instanceof Date ? data.revokedAt : now();
            refreshToken.updatedAt = now();
            count += 1;
          }
        }

        return { count };
      },
    },
    user: {
      create: async ({ data }) => {
        const teacher = data.teacher?.create;
        const user: TestUserRecord = {
          createdAt: now(),
          email: data.email,
          googleId: data.googleId ?? null,
          id: createId(),
          isActive: true,
          passwordHash: data.passwordHash ?? null,
          role: data.role ?? UserRole.Teacher,
          teacher: teacher
            ? {
                color: teacher.color ?? null,
                department: teacher.department,
                employeeCode: teacher.employeeCode,
                fullName: teacher.fullName,
                id: createId(),
              }
            : null,
          updatedAt: now(),
        };

        database.users.push(user);
        return user;
      },
      findFirst: async ({ where }) =>
        database.users.find((user) =>
          where.OR.some(
            (condition) =>
              (condition.email !== undefined && condition.email === user.email) ||
              (condition.googleId !== undefined &&
                condition.googleId === user.googleId),
          ),
        ) ?? null,
      findUnique: async ({ where }: { where: Prisma.UserWhereUniqueInput }) =>
        selectUser(findUserByWhere(where)),
      update: async ({ data, where }) => {
        const user = findUserByWhere(where);

        if (!user) {
          throw new Error("Test user was not found.");
        }

        if (data.googleId !== undefined) {
          user.googleId = data.googleId;
        }
        user.updatedAt = now();

        return user;
      },
    },
    $transaction: async <TResult>(
      callback: (transaction: typeof client) => Promise<TResult>,
    ): Promise<TResult> => callback(client),
  };

  return client;
};
