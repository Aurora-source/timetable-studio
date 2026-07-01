import type { NotificationEntry } from "@/features/schedules/schedule-types";

export type InAppReminder = NotificationEntry & {
  schoolId: string | null;
};

type ReminderInput = {
  id: string;
  message: string;
  schoolId: string | null;
  title: string;
  userId: string;
};

export const inAppReminderEvent = "timetable-reminder-created";

const storageKey = (userId: string): string =>
  `school-scheduler:reminders:${userId}`;

const getStorage = (): Storage | null =>
  typeof window === "undefined" ? null : window.localStorage;

export const readInAppReminders = (
  userId: string,
  storage: Storage | null = getStorage(),
): InAppReminder[] => {
  if (!storage) {
    return [];
  }

  try {
    const value: unknown = JSON.parse(storage.getItem(storageKey(userId)) ?? "[]");

    return Array.isArray(value) ? (value as InAppReminder[]) : [];
  } catch {
    return [];
  }
};

export const addInAppReminder = (
  input: ReminderInput,
  storage: Storage | null = getStorage(),
): InAppReminder | null => {
  if (!storage) {
    return null;
  }

  const reminders = readInAppReminders(input.userId, storage);
  const existing = reminders.find((reminder) => reminder.id === input.id);

  if (existing) {
    return existing;
  }

  const reminder: InAppReminder = {
    createdAt: new Date().toISOString(),
    id: input.id,
    isRead: false,
    message: input.message,
    schoolId: input.schoolId,
    title: input.title,
    type: "Schedule",
    userId: input.userId,
  };

  storage.setItem(
    storageKey(input.userId),
    JSON.stringify([reminder, ...reminders].slice(0, 100)),
  );

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(inAppReminderEvent));
  }

  return reminder;
};

export const markInAppReminderRead = (
  userId: string,
  reminderId: string,
  storage: Storage | null = getStorage(),
): void => {
  if (!storage) {
    return;
  }

  const reminders = readInAppReminders(userId, storage).map((reminder) =>
    reminder.id === reminderId ? { ...reminder, isRead: true } : reminder,
  );

  storage.setItem(storageKey(userId), JSON.stringify(reminders));
};
