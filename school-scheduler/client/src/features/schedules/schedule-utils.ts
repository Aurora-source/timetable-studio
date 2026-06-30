import type { EventInput } from "@fullcalendar/core";

import type {
  DayOfWeek,
  ScheduleEntry,
  ScheduleFormValues,
  TimeSlotOption,
} from "./schedule-types";

export const weekdays: DayOfWeek[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

export const dayLabels = {
  Friday: "Fri",
  Monday: "Mon",
  Saturday: "Sat",
  Sunday: "Sun",
  Thursday: "Thu",
  Tuesday: "Tue",
  Wednesday: "Wed",
} satisfies Record<DayOfWeek, string>;

export const anchorDates = {
  Monday: "2026-01-05",
  Tuesday: "2026-01-06",
  Wednesday: "2026-01-07",
  Thursday: "2026-01-08",
  Friday: "2026-01-09",
  Saturday: "2026-01-10",
  Sunday: "2026-01-11",
} satisfies Record<DayOfWeek, string>;

export const dayFromDate = (date: Date): DayOfWeek => {
  const dayIndex = date.getDay();
  const day = weekdays[dayIndex === 0 ? 6 : dayIndex - 1];

  return day ?? "Monday";
};

export const timeFromDate = (date: Date): string =>
  `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;

export const timeFromTimeSlot = (value: string): string => {
  const wallClockTime = /^(\d{2}):(\d{2})(?::\d{2})?$/.exec(value);

  if (wallClockTime) {
    return `${wallClockTime[1]}:${wallClockTime[2]}`;
  }

  const date = new Date(value);

  return `${String(date.getUTCHours()).padStart(2, "0")}:${String(date.getUTCMinutes()).padStart(2, "0")}`;
};

const timeToMinutes = (time: string): number => {
  const [hours = "0", minutes = "0"] = time.split(":");

  return Number(hours) * 60 + Number(minutes);
};

export const formatTimeSlot = (timeSlot: TimeSlotOption): string =>
  `${timeFromTimeSlot(timeSlot.startTime)}–${timeFromTimeSlot(timeSlot.endTime)}`;

export const formatClassLabel = ({
  name,
  section,
}: {
  name: string;
  section?: string | null;
}): string => {
  const normalizedName = name.trim().replace(/^class\s+/i, "");
  const normalizedSection = section?.trim() ?? "";
  const alreadyIncludesSection =
    normalizedSection &&
    normalizedName.toLowerCase().endsWith(`-${normalizedSection.toLowerCase()}`);

  return `Class ${normalizedName}${
    normalizedSection && !alreadyIncludesSection
      ? `-${normalizedSection}`
      : ""
  }`;
};

const formatCalendarTime = (totalMinutes: number): string =>
  `${String(Math.floor(totalMinutes / 60)).padStart(2, "0")}:${String(
    totalMinutes % 60,
  ).padStart(2, "0")}:00`;

export const getCalendarTimeRange = (
  timeSlots: TimeSlotOption[],
): { slotMaxTime: string; slotMinTime: string } => {
  const starts = timeSlots
    .map((timeSlot) => timeToMinutes(timeFromTimeSlot(timeSlot.startTime)))
    .filter(Number.isFinite);
  const ends = timeSlots
    .map((timeSlot) => timeToMinutes(timeFromTimeSlot(timeSlot.endTime)))
    .filter(Number.isFinite);

  return {
    slotMaxTime: formatCalendarTime(Math.max(17 * 60, ...ends)),
    slotMinTime: formatCalendarTime(Math.min(8 * 60, ...starts)),
  };
};

export const getScheduleEventTitle = (
  schedule: Pick<ScheduleEntry, "subject">,
): string => schedule.subject.name;

export const formatScheduleClassRoom = (
  schedule: Pick<ScheduleEntry, "class" | "room">,
): string =>
  `${formatClassLabel(schedule.class)}${
    schedule.room ? ` · ${schedule.room.roomNumber}` : ""
  }`;

export const findTimeSlotForTime = (
  timeSlots: TimeSlotOption[],
  time: string,
): TimeSlotOption | null =>
  timeSlots.find((slot) => {
    const selectedMinutes = timeToMinutes(time);
    const startMinutes = timeToMinutes(timeFromTimeSlot(slot.startTime));
    const endMinutes = timeToMinutes(timeFromTimeSlot(slot.endTime));

    return !slot.isBreak && selectedMinutes >= startMinutes && selectedMinutes < endMinutes;
  }) ??
  timeSlots.find((slot) => !slot.isBreak) ??
  null;

export const scheduleToEvent = (schedule: ScheduleEntry): EventInput => {
  const startTime = timeFromTimeSlot(schedule.timeSlot.startTime);
  const endTime = timeFromTimeSlot(schedule.timeSlot.endTime);

  return {
    backgroundColor: "var(--primary)",
    borderColor: "var(--primary)",
    extendedProps: {
      schedule,
    },
    id: schedule.id,
    start: `${anchorDates[schedule.dayOfWeek]}T${startTime}:00`,
    end: `${anchorDates[schedule.dayOfWeek]}T${endTime}:00`,
    title: getScheduleEventTitle(schedule),
  };
};

export const scheduleToFormValues = (schedule: ScheduleEntry): ScheduleFormValues => ({
  classId: schedule.classId,
  dayOfWeek: schedule.dayOfWeek,
  notes: schedule.notes ?? "",
  roomId: schedule.roomId ?? "",
  reason: "",
  subjectId: schedule.subjectId,
  teacherId: schedule.teacherId,
  timeSlotId: schedule.timeSlotId,
});
