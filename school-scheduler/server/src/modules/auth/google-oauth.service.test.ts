import { beforeEach, describe, expect, it, vi } from "vitest";

const googleMocks = vi.hoisted(() => ({
  getPayload: vi.fn(),
  verifyIdToken: vi.fn(),
}));

vi.mock("google-auth-library", () => ({
  OAuth2Client: class {
    public verifyIdToken = googleMocks.verifyIdToken;
  },
}));

vi.mock("../../config/env.js", () => ({
  env: {
    GOOGLE_CLIENT_ID: "test-client-id.apps.googleusercontent.com",
  },
}));

import { verifyGoogleIdToken } from "./google-oauth.service.js";

describe("verifyGoogleIdToken", () => {
  beforeEach(() => {
    googleMocks.getPayload.mockReset();
    googleMocks.verifyIdToken.mockReset();
    googleMocks.verifyIdToken.mockResolvedValue({
      getPayload: googleMocks.getPayload,
    });
  });

  it("rejects an unverified Google email", async () => {
    googleMocks.getPayload.mockReturnValue({
      email: "unverified@example.test",
      email_verified: false,
      sub: "google-user",
    });

    await expect(verifyGoogleIdToken("id-token")).rejects.toMatchObject({
      code: "GOOGLE_TOKEN_INVALID",
      statusCode: 401,
    });
  });
});
