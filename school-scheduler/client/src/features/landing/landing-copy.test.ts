import { describe, expect, it } from "vitest";

import { landingHeroCopy, teacherReasons } from "./landing-copy";

describe("landing copy", () => {
  it("uses institution-friendly copy without free-forever pricing language", () => {
    expect(
      JSON.stringify({ landingHeroCopy, teacherReasons }).toLowerCase(),
    ).not.toContain("free forever");
    expect(landingHeroCopy.title).toBe(
      "Timetables for teachers, classes, and institutions.",
    );
  });
});
