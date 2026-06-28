import type { ScheduleEntry } from "@/features/schedules/schedule-types";
import { timeFromTimeSlot } from "@/features/schedules/schedule-utils";

const reminderOffsets = [15, 5, 0] as const;
const timers = new Map<string, number>();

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

const scheduleNotification = (id: string, when: number, title: string, body: string): void => {
  const delay = when - Date.now();

  if (delay <= 0 || delay > 24 * 60 * 60 * 1000 || Notification.permission !== "granted") {
    return;
  }

  window.clearTimeout(timers.get(id));
  timers.set(
    id,
    window.setTimeout(() => {
      new Notification(title, {
        body,
        icon: "/icon.svg",
      });
      timers.delete(id);
    }, delay),
  );
};

export const scheduleClassReminders = (schedules: ScheduleEntry[]): void => {
  if (!("Notification" in window) || Notification.permission !== "granted") {
    return;
  }

  const today = new Date();
  const todayName = today.toLocaleDateString("en-US", { weekday: "long" });
  const todaysSchedules = schedules.filter((schedule) => schedule.dayOfWeek === todayName);

  if (todaysSchedules.length > 0) {
    scheduleNotification(
      `morning-${today.toDateString()}`,
      new Date(today.getFullYear(), today.getMonth(), today.getDate(), 7, 0).getTime(),
      "Today",
      `You have ${todaysSchedules.length} classes today.`,
    );
  }

  todaysSchedules.forEach((schedule) => {
    const [hours = "0", minutes = "0"] = timeFromTimeSlot(schedule.timeSlot.startTime).split(":");
    const startAt = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      Number(hours),
      Number(minutes),
    ).getTime();

    reminderOffsets.forEach((offset) => {
      const body =
        offset === 0
          ? `${schedule.subject.name} is starting now (${schedule.room.roomNumber}).`
          : `${schedule.subject.name} starts in ${offset} minutes (${schedule.room.roomNumber}).`;

      scheduleNotification(
        `${schedule.id}-${offset}`,
        startAt - offset * 60_000,
        "Class reminder",
        body,
      );
    });
  });
};
