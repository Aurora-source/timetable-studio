import { scheduleToFormValues } from "./schedule-utils";
import type {
  DayOfWeek,
  ScheduleConflict,
  ScheduleEntry,
  ScheduleFormValues,
} from "./schedule-types";

export type CopyScheduleResult = {
  copied: number;
  skipped: number;
};

export const copySchedulesBetweenDays = async ({
  checkConflicts,
  createSchedule,
  schedules,
  sourceDay,
  targetDays,
}: {
  checkConflicts: (input: {
    values: ScheduleFormValues;
  }) => Promise<{ conflicts: ScheduleConflict[]; hasConflicts: boolean }>;
  createSchedule: (values: ScheduleFormValues) => Promise<ScheduleEntry>;
  schedules: ScheduleEntry[];
  sourceDay: DayOfWeek;
  targetDays: DayOfWeek[];
}): Promise<CopyScheduleResult> => {
  const sourceSchedules = schedules.filter(
    (schedule) => schedule.dayOfWeek === sourceDay,
  );
  let copied = 0;
  let skipped = 0;

  for (const targetDay of targetDays.filter((day) => day !== sourceDay)) {
    for (const schedule of sourceSchedules) {
      const values = {
        ...scheduleToFormValues(schedule),
        dayOfWeek: targetDay,
        reason: `Copied from ${sourceDay}.`,
      };
      const conflictResult = await checkConflicts({ values });

      if (conflictResult.hasConflicts) {
        skipped += 1;
        continue;
      }

      await createSchedule(values);
      copied += 1;
    }
  }

  return { copied, skipped };
};
