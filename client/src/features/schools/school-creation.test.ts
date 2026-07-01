import { describe, expect, it, vi } from "vitest";

import {
  getCreatedSchoolId,
  mergeSchoolMembership,
  parseSchoolCreateResult,
  submitSchoolCreation,
} from "./school-creation";
import type {
  SchoolCreateResult,
  SchoolFormValues,
} from "./school-types";

const schoolId = "22222222-2222-4222-8222-222222222222";
const membershipId = "33333333-3333-4333-8333-333333333333";
const userId = "11111111-1111-4111-8111-111111111111";
const values: SchoolFormValues = {
  academicYear: "2026-2027",
  country: "India",
  logo: "",
  name: "UwU",
  requireApprovalForTeacherEdits: true,
  timezone: "Asia/Kolkata",
  workingDays: ["Monday"],
};
const result: SchoolCreateResult = {
  activeRole: "SchoolOwner",
  membership: {
    id: membershipId,
    role: "SchoolOwner",
    school: {
      academicYear: values.academicYear,
      country: values.country,
      id: schoolId,
      isActive: true,
      logo: null,
      name: values.name,
      slug: "uwu-test",
      timezone: values.timezone,
    },
    schoolId,
    userId,
  },
  school: {
    academicYear: values.academicYear,
    country: values.country,
    id: schoolId,
    isActive: true,
    logo: null,
    name: values.name,
    slug: "uwu-test",
    timezone: values.timezone,
  },
};

describe("school creation flow", () => {
  it("does not run success form handling when creation fails", async () => {
    const onSuccess = vi.fn();

    await expect(
      submitSchoolCreation({
        createSchool: vi.fn().mockRejectedValue(new Error("Request failed")),
        onSuccess,
        values,
      }),
    ).rejects.toThrow("Request failed");

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("uses the returned school ID and merges its membership", () => {
    expect(getCreatedSchoolId(result)).toBe(schoolId);
    expect(mergeSchoolMembership([], result.membership)).toEqual([
      result.membership,
    ]);
  });

  it("rejects an invalid or stale backend response shape", () => {
    expect(() =>
      parseSchoolCreateResult({
        membership: result.membership,
        school: result.school,
      }),
    ).toThrow("invalid create-school response");
  });
});
