import { describe, expect, it } from "vitest";

import { getReminderButtonLabel } from "./browser-reminders";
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
});
