import type { NextFunction, Request, Response } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import { describe, expect, it, vi } from "vitest";

import { env } from "../config/env.js";
import {
  requireAdmin,
  requireAuth,
  requireSuperAdmin,
  requireTeacher,
} from "./auth.middleware.js";

type CapturedError = {
  code: string;
  statusCode: number;
};

const createRequest = (
  authorization?: string,
  role?: "Teacher" | "Admin" | "SuperAdmin",
) =>
  ({
    auth: role
      ? {
          email: `${role.toLowerCase()}@school.test`,
          role,
          userId: "0f2ad00b-7e8d-4e37-a623-6c9f92172a4d",
        }
      : undefined,
    header: (name: string) =>
      name.toLowerCase() === "authorization" ? authorization : undefined,
  }) as Request;

const createResponse = () => ({}) as Response;

const captureNext = () => {
  const next = vi.fn((error?: CapturedError) => error) as unknown as NextFunction;

  return next;
};

const createAccessToken = (expiresIn: SignOptions["expiresIn"]): string =>
  jwt.sign(
    {
      email: "teacher@school.test",
      role: "Teacher",
      userId: "0f2ad00b-7e8d-4e37-a623-6c9f92172a4d",
    },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn,
    },
  );

describe("auth middleware", () => {
  it("rejects invalid JWTs", () => {
    const next = captureNext();

    requireAuth(createRequest("Bearer invalid-token"), createResponse(), next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        code: "AUTH_INVALID",
        statusCode: 401,
      }),
    );
  });

  it("rejects expired JWTs", () => {
    const next = captureNext();
    const expiredToken = createAccessToken("-1s");

    requireAuth(createRequest(`Bearer ${expiredToken}`), createResponse(), next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        code: "AUTH_INVALID",
        statusCode: 401,
      }),
    );
  });

  it("allows valid JWTs", () => {
    const next = captureNext();
    const token = createAccessToken("15m");
    const request = createRequest(`Bearer ${token}`);

    requireAuth(request, createResponse(), next);

    expect(next).toHaveBeenCalledWith();
    expect(request.auth?.email).toBe("teacher@school.test");
  });

  it("blocks unauthorized roles", () => {
    const teacherNext = captureNext();
    const adminNext = captureNext();
    const superAdminNext = captureNext();

    requireTeacher(createRequest(undefined, "Admin"), createResponse(), teacherNext);
    requireAdmin(createRequest(undefined, "Teacher"), createResponse(), adminNext);
    requireSuperAdmin(
      createRequest(undefined, "Admin"),
      createResponse(),
      superAdminNext,
    );

    expect(teacherNext).toHaveBeenCalledWith(
      expect.objectContaining({ code: "AUTH_FORBIDDEN", statusCode: 403 }),
    );
    expect(adminNext).toHaveBeenCalledWith(
      expect.objectContaining({ code: "AUTH_FORBIDDEN", statusCode: 403 }),
    );
    expect(superAdminNext).toHaveBeenCalledWith(
      expect.objectContaining({ code: "AUTH_FORBIDDEN", statusCode: 403 }),
    );
  });
});
