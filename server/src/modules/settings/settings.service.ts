import { getPrisma } from "../../config/prisma.js";
import type {
  SchoolSettingsCreateInput,
  SchoolSettingsUpdateInput,
} from "../../database/database.schemas.js";
import { ApiError } from "../../utils/api-error.js";
import type { SchoolScope } from "../../utils/school-scope.js";
import { requireWorkspaceWriteAccess } from "../../utils/school-scope.js";

export const settingsService = {
  getSchoolSettings: async (scope: SchoolScope) => {
    if (!scope.schoolId) {
      throw new ApiError(400, "SCHOOL_REQUIRED", "School settings require a school workspace.");
    }

    const prisma = await getPrisma();
    const settings = await prisma.schoolSettings.findUnique({
      where: {
        schoolId: scope.schoolId,
      },
    });

    if (!settings) {
      throw new ApiError(404, "SCHOOL_SETTINGS_NOT_FOUND", "School settings were not found.");
    }

    return settings;
  },

  upsertSchoolSettings: async ({
    actorId,
    input,
    scope,
  }: {
    actorId: string;
    input: SchoolSettingsCreateInput | SchoolSettingsUpdateInput;
    scope: SchoolScope;
  }) => {
    if (!scope.schoolId) {
      throw new ApiError(400, "SCHOOL_REQUIRED", "School settings require a school workspace.");
    }

    await requireWorkspaceWriteAccess({
      allowedRoles: ["SchoolOwner", "SchoolAdmin"],
      schoolId: scope.schoolId,
      userId: actorId,
    });

    const prisma = await getPrisma();

    return prisma.schoolSettings.upsert({
      create: {
        academicYear: input.academicYear ?? "Current",
        defaultPeriodLength: input.defaultPeriodLength ?? 45,
        requireApprovalForTeacherEdits: input.requireApprovalForTeacherEdits ?? true,
        schoolId: scope.schoolId,
        schoolName: input.schoolName ?? "School",
        singletonKey: `school-${scope.schoolId}`,
        timezone: input.timezone ?? "UTC",
        workingDays: input.workingDays ?? ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      },
      update: {
        academicYear: input.academicYear,
        defaultPeriodLength: input.defaultPeriodLength,
        requireApprovalForTeacherEdits: input.requireApprovalForTeacherEdits,
        schoolName: input.schoolName,
        timezone: input.timezone,
        workingDays: input.workingDays,
      },
      where: {
        schoolId: scope.schoolId,
      },
    });
  },
};
