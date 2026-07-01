import { describe, expect, it } from "vitest";

import {
  formatWorkspaceRole,
  resolveActiveWorkspaceRole,
} from "./workspace-role";

describe("workspace roles", () => {
  it("always grants personal ownership outside an institution", () => {
    expect(
      resolveActiveWorkspaceRole({
        activeSchoolId: null,
        membershipRole: "Teacher",
      }),
    ).toBe("PersonalTeacher");
    expect(formatWorkspaceRole("PersonalTeacher")).toBe("Personal timetable");
  });

  it("uses the selected institution membership independently", () => {
    expect(
      resolveActiveWorkspaceRole({
        activeSchoolId: "11111111-1111-4111-8111-111111111111",
        membershipRole: "SchoolOwner",
      }),
    ).toBe("SchoolOwner");
    expect(
      resolveActiveWorkspaceRole({
        activeSchoolId: "22222222-2222-4222-8222-222222222222",
        membershipRole: "Teacher",
      }),
    ).toBe("Teacher");
    expect(formatWorkspaceRole("SchoolOwner")).toBe("Institution Owner");
  });
});
