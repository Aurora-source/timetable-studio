import type { ScheduleEntry } from "@/features/schedules/schedule-types";
import {
  getLocalHourOccurrence,
  getTodayInTimezone,
  getTodayScheduleOccurrences,
} from "@/features/schedules/schedule-time";
import { addInAppReminder } from "./in-app-reminders";

const reminderOffsets = [15, 5, 0] as const;
const timers = new Map<string, number>();

export const clearScheduledClassReminders = (): void => {
  timers.forEach((timerId) => {
    window.clearTimeout(timerId);
  });
  timers.clear();
};

export const getScheduledReminderCount = (): number => timers.size;

export const requestBrowserNotificationPermission = async (): Promise<NotificationPermission> => {
  if (!("Notification" in window)) {
    return "denied";
  }

  if (Notification.permission !== "default") {
    return Notification.permission;
  }

  return Notification.requestPermission();
};

export const supportsBrowserNotifications = (): boolean => "Notification" in window;

export const getReminderButtonLabel = (enabled: boolean): string =>
  enabled ? "Reminders enabled" : "Enable reminders";

const scheduleNotification = ({
  body,
  id,
  schoolId,
  title,
  userId,
  when,
}: {
  body: string;
  id: string;
  schoolId: string | null;
  title: string;
  userId: string;
  when: number;
}): void => {
  const delay = when - Date.now();

  if (delay <= 0 || delay > 24 * 60 * 60 * 1000) {
    return;
  }

  window.clearTimeout(timers.get(id));
  timers.set(
    id,
    window.setTimeout(() => {
      addInAppReminder({
        id,
        message: body,
        schoolId,
        title,
        userId,
      });
      if (
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        new Notification(title, {
          body,
          icon: "/icon.svg",
        });
      }
      timers.delete(id);
    }, delay),
  );
};

export const scheduleClassReminders = (
  schedules: ScheduleEntry[],
  timezone: string,
  context: {
    schoolId: string | null;
    userId: string;
  },
): void => {
  clearScheduledClassReminders();

  const today = new Date();
  const todayInTimezone = getTodayInTimezone(timezone, today);
  const todaysSchedules = getTodayScheduleOccurrences(
    schedules,
    timezone,
    today,
  );

  if (todaysSchedules.length > 0) {
    scheduleNotification({
      body: `You have ${todaysSchedules.length} classes today.`,
      id: `morning-${context.schoolId ?? "personal"}-${todayInTimezone.year}-${todayInTimezone.month}-${todayInTimezone.day}`,
      schoolId: context.schoolId,
      title: "Today",
      userId: context.userId,
      when: getLocalHourOccurrence(timezone, 7, today),
    });
  }

  todaysSchedules.forEach(({ schedule, startAt }) => {
    reminderOffsets.forEach((offset) => {
      const room = schedule.room
        ? ` (${schedule.room.roomNumber})`
        : "";
      const body =
        offset === 0
          ? `${schedule.subject.name} is starting now${room}.`
          : `${schedule.subject.name} starts in ${offset} minutes${room}.`;

      scheduleNotification({
        body,
        id: `${schedule.id}-${startAt}-${offset}`,
        schoolId: context.schoolId,
        title: "Class reminder",
        userId: context.userId,
        when: startAt - offset * 60_000,
      });
    });
  });
};
