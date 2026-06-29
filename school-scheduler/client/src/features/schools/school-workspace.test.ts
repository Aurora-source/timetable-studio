import { describe, expect, it } from "vitest";

import {
  resolveActiveSchoolId,
  shouldLoadSchoolMemberships,
} from "./school-workspace";
import type { SchoolMembership } from "./school-types";

const membership = {
  id: "33333333-3333-4333-8333-333333333333",
  role: "SchoolOwner",
  school: {
    academicYear: "2026-2027",
    country: null,
    id: "22222222-2222-4222-8222-222222222222",
    isActive: true,
    logo: null,
    name: "Existing School",
    slug: "existing-school",
    timezone: "UTC",
  },
  schoolId: "22222222-2222-4222-8222-222222222222",
  userId: "11111111-1111-4111-8111-111111111111",
} satisfies SchoolMembership;

describe("school workspace initialization", () => {
  it("loads memberships only after session restoration authenticates", () => {
    expect(shouldLoadSchoolMemberships("loading")).toBe(false);
    expect(shouldLoadSchoolMemberships("unauthenticated")).toBe(false);
    expect(shouldLoadSchoolMemberships("authenticated")).toBe(true);
  });

  it("restores only an active school returned by the server", () => {
    expect(resolveActiveSchoolId(membership.schoolId, [membership])).toBe(
      membership.schoolId,
    );
    expect(
      resolveActiveSchoolId("44444444-4444-4444-8444-444444444444", [
        membership,
      ]),
    ).toBeNull();
  });
});
