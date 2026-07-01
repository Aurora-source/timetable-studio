import { describe, expect, it, vi } from "vitest";

import {
  copyInvitationLink,
  normalizeInvitationToken,
} from "./invitation-utils";

describe("invitation utilities", () => {
  it("accepts a raw invitation token", () => {
    expect(normalizeInvitationToken("  raw-token  ")).toBe("raw-token");
  });

  it("extracts tokens from full invitation URLs", () => {
    expect(
      normalizeInvitationToken(
        "http://192.168.29.56:5173/settings?invitation=invite-token",
      ),
    ).toBe("invite-token");
    expect(
      normalizeInvitationToken(
        "https://example.test/settings?token=alternate-token",
      ),
    ).toBe("alternate-token");
  });

  it("selects the visible link when clipboard access fails", async () => {
    const input = {
      focus: vi.fn(),
      select: vi.fn(),
      setSelectionRange: vi.fn(),
      value: "http://local.test/invite",
    };

    await expect(
      copyInvitationLink({
        clipboard: {
          writeText: vi.fn().mockRejectedValue(new Error("Blocked")),
        },
        input,
        link: input.value,
      }),
    ).resolves.toBe("selected");
    expect(input.focus).toHaveBeenCalledOnce();
    expect(input.select).toHaveBeenCalledOnce();
  });
});
