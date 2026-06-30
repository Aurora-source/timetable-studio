import type { NextFunction, Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";

const googleOAuthMocks = vi.hoisted(() => ({
  createGoogleAuthorizationUrl: vi.fn(),
}));

vi.mock("./google-oauth.service.js", () => ({
  createGoogleAuthorizationUrl: googleOAuthMocks.createGoogleAuthorizationUrl,
  verifyGoogleAuthorizationCode: vi.fn(),
  verifyGoogleIdToken: vi.fn(),
}));

import { startGoogleRedirectController } from "./auth.controller.js";

describe("Google redirect routes", () => {
  beforeEach(() => {
    googleOAuthMocks.createGoogleAuthorizationUrl.mockReset();
  });

  it("starts Google OAuth with a backend redirect", async () => {
    googleOAuthMocks.createGoogleAuthorizationUrl.mockReturnValue(
      "https://accounts.google.com/o/oauth2/v2/auth?client_id=test",
    );
    const cookie = vi.fn();
    const redirect = vi.fn();
    const response = {
      cookie,
      redirect,
    } as unknown as Response;
    const next = vi.fn() as NextFunction;

    startGoogleRedirectController({} as Request, response, next);
    await Promise.resolve();

    expect(redirect).toHaveBeenCalledWith(
      "https://accounts.google.com/o/oauth2/v2/auth?client_id=test",
    );
    expect(cookie).toHaveBeenCalledWith(
      "google_oauth_state",
      expect.any(String),
      expect.objectContaining({
        httpOnly: true,
        sameSite: "lax",
      }),
    );
    expect(googleOAuthMocks.createGoogleAuthorizationUrl).toHaveBeenCalledOnce();
    expect(next).not.toHaveBeenCalled();
  });
});
