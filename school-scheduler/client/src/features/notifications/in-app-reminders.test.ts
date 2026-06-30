import { afterEach, describe, expect, it, vi } from "vitest";

import type { ScheduleEntry } from "@/features/schedules/schedule-types";
import {
  clearScheduledClassReminders,
  getReminderButtonLabel,
  getScheduledReminderCount,
  scheduleClassReminders,
} from "./browser-reminders";
import {
  addInAppReminder,
  readInAppReminders,
} from "./in-app-reminders";

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();

  public get length(): number {
    return this.values.size;
  }

  public clear(): void {
    this.values.clear();
  }

  public getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  public key(index: number): string | null {
    return [...this.values.keys()][index] ?? null;
  }

  public removeItem(key: string): void {
    this.values.delete(key);
  }

  public setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

const originalWindow = globalThis.window;

afterEach(() => {
  clearScheduledClassReminders();
  vi.useRealTimers();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: originalWindow,
  });
});

describe("in-app reminders", () => {
  it("stores the same reminder only once", () => {
    const storage = new MemoryStorage();
    const reminder = {
      id: "schedule-1-15",
      message: "Mathematics starts in 15 minutes.",
      schoolId: null,
      title: "Class reminder",
      userId: "11111111-1111-4111-8111-111111111111",
    };

    addInAppReminder(reminder, storage);
    addInAppReminder(reminder, storage);

    expect(readInAppReminders(reminder.userId, storage)).toHaveLength(1);
  });

  it("shows enabled state after reminders are enabled", () => {
    expect(getReminderButtonLabel(false)).toBe("Enable reminders");
    expect(getReminderButtonLabel(true)).toBe("Reminders enabled");
  });

  it("clears timers and prevents disabled reminders from being created", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-30T03:00:00.000Z"));
    const storage = new MemoryStorage();

    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        clearTimeout: globalThis.clearTimeout,
        dispatchEvent: vi.fn(),
        localStorage: storage,
        setTimeout: globalThis.setTimeout,
      },
    });

    scheduleClassReminders(
      [
        {
          dayOfWeek: "Tuesday",
          id: "schedule-1",
          room: null,
          subject: { name: "Mathematics" },
          timeSlot: {
            endTime: "10:15",
            startTime: "09:30",
          },
        } as ScheduleEntry,
      ],
      "Asia/Kolkata",
      {
        schoolId: null,
        userId: "11111111-1111-4111-8111-111111111111",
      },
    );

    expect(getScheduledReminderCount()).toBeGreaterThan(0);
    clearScheduledClassReminders();
    expect(getScheduledReminderCount()).toBe(0);

    vi.advanceTimersByTime(60 * 60 * 1_000);
    expect(
      readInAppReminders(
        "11111111-1111-4111-8111-111111111111",
        storage,
      ),
    ).toHaveLength(0);
  });
});
