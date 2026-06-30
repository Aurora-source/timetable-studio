import { afterEach, describe, expect, it, vi } from "vitest";

import { getGoogleUnavailableMessage } from "./google-auth-button";
import {
  initializeGoogleIdentity,
  resetGoogleIdentityForTests,
} from "./google-identity";

const originalDocument = globalThis.document;
const originalWindow = globalThis.window;

afterEach(() => {
  resetGoogleIdentityForTests();
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: originalDocument,
  });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: originalWindow,
  });
});

describe("Google Identity Services", () => {
  it("loads the script and initializes only once", async () => {
    const initialize = vi.fn();
    const renderButton = vi.fn();
    let loadHandler: (() => void) | undefined;
    const script = {
      addEventListener: vi.fn((event: string, handler: () => void) => {
        if (event === "load") {
          loadHandler = handler;
        }
      }),
      async: false,
      defer: false,
      id: "",
      src: "",
    };
    const fakeWindow = {} as Window & typeof globalThis;
    const appendChild = vi.fn(() => {
      fakeWindow.google = {
        accounts: {
          id: {
            initialize,
            renderButton,
          },
        },
      };
      loadHandler?.();
    });

    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: fakeWindow,
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        createElement: vi.fn(() => script),
        getElementById: vi.fn(() => null),
        head: {
          appendChild,
        },
      },
    });

    await Promise.all([
      initializeGoogleIdentity("client-id"),
      initializeGoogleIdentity("client-id"),
    ]);

    expect(appendChild).toHaveBeenCalledOnce();
    expect(initialize).toHaveBeenCalledOnce();
  });

  it("reports a missing client configuration", () => {
    expect(getGoogleUnavailableMessage(undefined, null)).toBe(
      "Google sign-in is not configured.",
    );
  });
});
