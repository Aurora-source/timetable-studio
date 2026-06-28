import { apiRequest } from "@/lib/api";

import type { DayOfWeek } from "@/features/schedules/schedule-types";

export type SchoolSettings = {
  id: string;
  schoolName: string;
  workingDays: DayOfWeek[];
  academicYear: string;
  defaultPeriodLength: number;
  timezone: string;
  requireApprovalForTeacherEdits: boolean;
};

export type SchoolSettingsFormValues = Partial<
  Pick<
    SchoolSettings,
    | "academicYear"
    | "defaultPeriodLength"
    | "requireApprovalForTeacherEdits"
    | "schoolName"
    | "timezone"
    | "workingDays"
  >
>;

export const getSchoolSettingsRequest = (): Promise<SchoolSettings> =>
  apiRequest<SchoolSettings>("/api/settings/school");

export const updateSchoolSettingsRequest = (
  values: SchoolSettingsFormValues,
): Promise<SchoolSettings> =>
  apiRequest<SchoolSettings>("/api/settings/school", {
    body: JSON.stringify(values),
    method: "PUT",
  });
