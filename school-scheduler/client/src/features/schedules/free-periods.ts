import type { ScheduleEntry, TimeSlotOption } from "./schedule-types";

export type FreePeriodState =
  | { configured: false; freePeriods: 0 }
  | { configured: true; freePeriods: number };

export const calculateFreePeriods = (
  timeSlots: TimeSlotOption[],
  schedules: ScheduleEntry[],
): FreePeriodState => {
  const teachingSlots = timeSlots.filter((timeSlot) => !timeSlot.isBreak);

  if (teachingSlots.length === 0) {
    return { configured: false, freePeriods: 0 };
  }

  const occupiedSlotIds = new Set(
    schedules.map((schedule) => schedule.timeSlotId),
  );

  return {
    configured: true,
    freePeriods: teachingSlots.filter(
      (timeSlot) => !occupiedSlotIds.has(timeSlot.id),
    ).length,
  };
};
