import { describe, expect, it } from "vitest";

import { getNavigationForWorkspace } from "./navigation";

describe("workspace navigation", () => {
  it("hides school workflow entries in personal mode", () => {
    const labels = getNavigationForWorkspace({
      activeSchoolId: null,
      membershipRole: null,
      userRole: "SchoolOwner",
    }).map((item) => item.label);

    expect(labels).toEqual([
      "Dashboard",
      "Schedule",
      "Classes",
      "Rooms",
      "Subjects",
      "Time Slots",
      "Notifications",
      "Create Institution",
      "Settings",
    ]);
    expect(labels).not.toContain("Approvals");
    expect(labels).not.toContain("Teachers");
    expect(labels).not.toContain("Admin");
  });

  it("uses the active school membership role in school mode", () => {
    const labels = getNavigationForWorkspace({
      activeSchoolId: "22222222-2222-4222-8222-222222222222",
      membershipRole: "SchoolOwner",
      userRole: "PersonalTeacher",
    }).map((item) => item.label);

    expect(labels).toContain("Approvals");
    expect(labels).toContain("Teachers");
    expect(labels).toContain("Admin");
  });

  it("does not fall back to the account role without an active membership", () => {
    expect(
      getNavigationForWorkspace({
        activeSchoolId: "22222222-2222-4222-8222-222222222222",
        membershipRole: null,
        userRole: "SchoolOwner",
      }),
    ).toEqual([]);
  });
});
