import { describe, expect, it } from "vitest";

import { calculateFreePeriods } from "./free-periods";

describe("free period calculation", () => {
  it("does not assume eight periods when no time slots exist", () => {
    expect(calculateFreePeriods([], [])).toEqual({
      configured: false,
      freePeriods: 0,
    });
  });
});
