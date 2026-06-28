import { describe, expect, it } from "vitest";

import { createCorsOrigin, parseClientOrigins } from "./client-origins.js";

describe("parseClientOrigins", () => {
  it("parses comma-separated origins safely", () => {
    expect(
      parseClientOrigins(
        "http://localhost:5173, http://192.168.29.56:5173, https://schedule.rikon-karmakar.quest",
      ),
    ).toEqual([
      "http://localhost:5173",
      "http://192.168.29.56:5173",
      "https://schedule.rikon-karmakar.quest",
    ]);
  });

  it("removes empty and duplicate origins", () => {
    expect(
      parseClientOrigins("http://localhost:5173, , http://localhost:5173"),
    ).toEqual(["http://localhost:5173"]);
  });

  it("rejects invalid origins", () => {
    expect(() => parseClientOrigins("http://localhost:5173, javascript:alert(1)")).toThrow(
      "Invalid CLIENT_ORIGINS entry",
    );
  });
});

describe("createCorsOrigin", () => {
  it("allows requests without an Origin header", () => {
    const origin = createCorsOrigin(["http://localhost:5173"]);

    origin(undefined, (error, allowed) => {
      expect(error).toBeNull();
      expect(allowed).toBe(true);
    });
  });

  it("allows configured origins and rejects unknown origins", () => {
    const origin = createCorsOrigin(["http://localhost:5173"]);

    origin("http://localhost:5173", (error, allowed) => {
      expect(error).toBeNull();
      expect(allowed).toBe(true);
    });

    origin("http://192.168.29.56:5173", (error, allowed) => {
      expect(error).toBeNull();
      expect(allowed).toBe(false);
    });
  });
});
