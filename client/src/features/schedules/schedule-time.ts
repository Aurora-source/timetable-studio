import type {
  DayOfWeek,
  ScheduleEntry,
} from "./schedule-types";
import { timeFromTimeSlot } from "./schedule-utils";

const dayNames: DayOfWeek[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const personalTimezoneFallback = "Asia/Kolkata";

type LocalDate = {
  day: number;
  month: number;
  weekday: DayOfWeek;
  year: number;
};

type ZonedDateParts = LocalDate & {
  hour: number;
  minute: number;
};

export type ScheduleOccurrence = {
  endAt: number;
  schedule: ScheduleEntry;
  startAt: number;
};

const isTimezoneSupported = (timezone: string): boolean => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone }).format();
    return true;
  } catch {
    return false;
  }
};

export const getWorkspaceTimezone = ({
  browserTimezone,
  institutionTimezone,
  isPersonal,
}: {
  browserTimezone?: string;
  institutionTimezone?: string | null;
  isPersonal: boolean;
}): string => {
  if (
    !isPersonal &&
    institutionTimezone &&
    isTimezoneSupported(institutionTimezone)
  ) {
    return institutionTimezone;
  }

  const detectedTimezone =
    browserTimezone ??
    Intl.DateTimeFormat().resolvedOptions().timeZone;

  return detectedTimezone && isTimezoneSupported(detectedTimezone)
    ? detectedTimezone
    : personalTimezoneFallback;
};

const getZonedDateParts = (date: Date, timezone: string): ZonedDateParts => {
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    month: "2-digit",
    timeZone: timezone,
    weekday: "long",
    year: "numeric",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  const weekday = dayNames.find((day) => day === values.weekday) ?? "Monday";

  return {
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
    month: Number(values.month),
    weekday,
    year: Number(values.year),
  };
};

const addLocalDays = (date: LocalDate, days: number): LocalDate => {
  const result = new Date(Date.UTC(date.year, date.month - 1, date.day + days));

  return {
    day: result.getUTCDate(),
    month: result.getUTCMonth() + 1,
    weekday: dayNames[result.getUTCDay()] ?? "Monday",
    year: result.getUTCFullYear(),
  };
};

export const parseLocalTime = (
  value: string,
): { hour: number; minute: number; totalMinutes: number } | null => {
  const time = timeFromTimeSlot(value);
  const match = /^(\d{2}):(\d{2})$/.exec(time);

  if (!match) {
    return null;
  }

  const hour = Number(match[1]);
  const minute = Number(match[2]);

  if (hour > 23 || minute > 59) {
    return null;
  }

  return {
    hour,
    minute,
    totalMinutes: hour * 60 + minute,
  };
};

const localDateTimeToEpoch = ({
  date,
  hour,
  minute,
  timezone,
}: {
  date: LocalDate;
  hour: number;
  minute: number;
  timezone: string;
}): number => {
  const target = Date.UTC(date.year, date.month - 1, date.day, hour, minute);
  let instant = target;

  for (let iteration = 0; iteration < 3; iteration += 1) {
    const represented = getZonedDateParts(new Date(instant), timezone);
    const representedTimestamp = Date.UTC(
      represented.year,
      represented.month - 1,
      represented.day,
      represented.hour,
      represented.minute,
    );
    const correction = target - representedTimestamp;

    if (correction === 0) {
      break;
    }

    instant += correction;
  }

  return instant;
};

const getOccurrenceOnDate = (
  schedule: ScheduleEntry,
  date: LocalDate,
  timezone: string,
): ScheduleOccurrence | null => {
  const startTime = parseLocalTime(schedule.timeSlot.startTime);
  const endTime = parseLocalTime(schedule.timeSlot.endTime);

  if (!startTime || !endTime || schedule.dayOfWeek !== date.weekday) {
    return null;
  }

  return {
    endAt: localDateTimeToEpoch({
      date,
      hour: endTime.hour,
      minute: endTime.minute,
      timezone,
    }),
    schedule,
    startAt: localDateTimeToEpoch({
      date,
      hour: startTime.hour,
      minute: startTime.minute,
      timezone,
    }),
  };
};

export const getTodayInTimezone = (
  timezone: string,
  now = new Date(),
): LocalDate => getZonedDateParts(now, timezone);

export const getTomorrowInTimezone = (
  timezone: string,
  now = new Date(),
): DayOfWeek => addLocalDays(getTodayInTimezone(timezone, now), 1).weekday;

export const getUpcomingSchedulesForToday = (
  schedules: ScheduleEntry[],
  timezone: string,
  now = new Date(),
): ScheduleOccurrence[] => {
  const today = getTodayInTimezone(timezone, now);

  return schedules
    .map((schedule) => getOccurrenceOnDate(schedule, today, timezone))
    .filter(
      (occurrence): occurrence is ScheduleOccurrence =>
        Boolean(occurrence && occurrence.endAt > now.getTime()),
    )
    .sort((first, second) => first.startAt - second.startAt);
};

export const getCurrentSchedule = (
  schedules: ScheduleEntry[],
  timezone: string,
  now = new Date(),
): ScheduleOccurrence | null =>
  getUpcomingSchedulesForToday(schedules, timezone, now).find(
    (occurrence) =>
      occurrence.startAt <= now.getTime() && occurrence.endAt > now.getTime(),
  ) ?? null;

export const getNextScheduleOccurrence = (
  schedules: ScheduleEntry[],
  timezone: string,
  now = new Date(),
): ScheduleOccurrence | null => {
  const today = getTodayInTimezone(timezone, now);

  for (let dayOffset = 0; dayOffset <= 7; dayOffset += 1) {
    const date = addLocalDays(today, dayOffset);
    const occurrence = schedules
      .map((schedule) => getOccurrenceOnDate(schedule, date, timezone))
      .filter(
        (item): item is ScheduleOccurrence =>
          Boolean(item && item.startAt > now.getTime()),
      )
      .sort((first, second) => first.startAt - second.startAt)[0];

    if (occurrence) {
      return occurrence;
    }
  }

  return null;
};

export const shouldTriggerReminder = ({
  now = new Date(),
  offsetMinutes,
  schedule,
  timezone,
}: {
  now?: Date;
  offsetMinutes: number;
  schedule: ScheduleEntry;
  timezone: string;
}): boolean => {
  const today = getTodayInTimezone(timezone, now);
  const occurrence = getOccurrenceOnDate(schedule, today, timezone);

  if (!occurrence || occurrence.endAt <= now.getTime()) {
    return false;
  }

  const reminderAt = occurrence.startAt - offsetMinutes * 60_000;

  return now.getTime() >= reminderAt && now.getTime() < reminderAt + 60_000;
};

export const getTodayScheduleOccurrences = (
  schedules: ScheduleEntry[],
  timezone: string,
  now = new Date(),
): ScheduleOccurrence[] => {
  const today = getTodayInTimezone(timezone, now);

  return schedules
    .map((schedule) => getOccurrenceOnDate(schedule, today, timezone))
    .filter((item): item is ScheduleOccurrence => Boolean(item))
    .sort((first, second) => first.startAt - second.startAt);
};

export const getLocalHourOccurrence = (
  timezone: string,
  hour: number,
  now = new Date(),
): number =>
  localDateTimeToEpoch({
    date: getTodayInTimezone(timezone, now),
    hour,
    minute: 0,
    timezone,
  });
