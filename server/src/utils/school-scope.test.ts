import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPrisma } from "../config/prisma.js";
import { resolveWorkspaceRole } from "./school-scope.js";

vi.mock("../config/prisma.js", () => ({
  getPrisma: vi.fn(),
}));

const mockedGetPrisma = vi.mocked(getPrisma);
const userId = "11111111-1111-4111-8111-111111111111";
const ownerSchoolId = "22222222-2222-4222-8222-222222222222";
const teacherSchoolId = "33333333-3333-4333-8333-333333333333";

describe("resolveWorkspaceRole", () => {
  beforeEach(() => {
    mockedGetPrisma.mockReset();
  });

  it("keeps personal ownership independent of institution memberships", async () => {
    await expect(
      resolveWorkspaceRole({
        schoolId: null,
        userId,
      }),
    ).resolves.toBe("PersonalTeacher");
    expect(mockedGetPrisma).not.toHaveBeenCalled();
  });

  it("resolves a separate role for each institution", async () => {
    mockedGetPrisma.mockResolvedValue({
      schoolMembership: {
        findUnique: vi.fn(async ({ where }) => ({
          role:
            where.schoolId_userId.schoolId === ownerSchoolId
              ? "SchoolOwner"
              : "Teacher",
        })),
      },
    } as unknown as Awaited<ReturnType<typeof getPrisma>>);

    await expect(
      resolveWorkspaceRole({
        schoolId: ownerSchoolId,
        userId,
      }),
    ).resolves.toBe("SchoolOwner");
    await expect(
      resolveWorkspaceRole({
        schoolId: teacherSchoolId,
        userId,
      }),
    ).resolves.toBe("Teacher");
  });
});
