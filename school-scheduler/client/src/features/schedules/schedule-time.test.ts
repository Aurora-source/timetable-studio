import { describe, expect, it } from "vitest";

import type { DayOfWeek, ScheduleEntry } from "./schedule-types";
import {
  getNextScheduleOccurrence,
  getUpcomingSchedulesForToday,
  getWorkspaceTimezone,
  shouldTriggerReminder,
} from "./schedule-time";

const makeSchedule = (
  dayOfWeek: DayOfWeek,
  startTime: string,
  endTime: string,
): ScheduleEntry => ({
  class: {
    academicYear: "2026-2027",
    id: "22222222-2222-4222-8222-222222222222",
    name: "Class A",
    section: "A",
  },
  classId: "22222222-2222-4222-8222-222222222222",
  createdAt: "2026-06-01T00:00:00.000Z",
  dayOfWeek,
  id: "11111111-1111-4111-8111-111111111111",
  notes: null,
  room: {
    building: "Main",
    capacity: 30,
    id: "33333333-3333-4333-8333-333333333333",
    roomNumber: "Room 1",
    roomType: "Classroom",
  },
  roomId: "33333333-3333-4333-8333-333333333333",
  status: "Published",
  subject: {
    color: "#2563EB",
    id: "44444444-4444-4444-8444-444444444444",
    name: "Mathematics",
    shortCode: "MATH",
  },
  subjectId: "44444444-4444-4444-8444-444444444444",
  teacher: {
    color: "#2563EB",
    department: "Personal",
    employeeCode: "PERSONAL-1",
    fullName: "Teacher",
    id: "55555555-5555-4555-8555-555555555555",
  },
  teacherId: "55555555-5555-4555-8555-555555555555",
  timeSlot: {
    endTime,
    id: "66666666-6666-4666-8666-666666666666",
    isBreak: false,
    label: "Period 1",
    periodNumber: 1,
    slotType: "Period",
    sortOrder: 1,
    startTime,
  },
  timeSlotId: "66666666-6666-4666-8666-666666666666",
  updatedAt: "2026-06-01T00:00:00.000Z",
});

describe("workspace timetable time", () => {
  const morningClass = makeSchedule("Tuesday", "09:30", "10:15");

  it("does not treat a past IST class as upcoming today", () => {
    const twoPmInIndia = new Date("2026-06-30T08:30:00.000Z");

    expect(
      getUpcomingSchedulesForToday(
        [morningClass],
        "Asia/Kolkata",
        twoPmInIndia,
      ),
    ).toHaveLength(0);

    const nextOccurrence = getNextScheduleOccurrence(
      [morningClass],
      "Asia/Kolkata",
      twoPmInIndia,
    );

    expect(nextOccurrence?.startAt).toBeGreaterThan(twoPmInIndia.getTime());
  });

  it("triggers fifteen minutes before class in Asia/Kolkata", () => {
    expect(
      shouldTriggerReminder({
        now: new Date("2026-06-30T03:45:00.000Z"),
        offsetMinutes: 15,
        schedule: morningClass,
        timezone: "Asia/Kolkata",
      }),
    ).toBe(true);
  });

  it("does not trigger reminders for a past class", () => {
    expect(
      shouldTriggerReminder({
        now: new Date("2026-06-30T08:30:00.000Z"),
        offsetMinutes: 15,
        schedule: morningClass,
        timezone: "Asia/Kolkata",
      }),
    ).toBe(false);
  });

  it("uses institution timezone and personal browser fallback", () => {
    expect(
      getWorkspaceTimezone({
        browserTimezone: "America/New_York",
        institutionTimezone: "Asia/Kolkata",
        isPersonal: false,
      }),
    ).toBe("Asia/Kolkata");
    expect(
      getWorkspaceTimezone({
        browserTimezone: "America/New_York",
        isPersonal: true,
      }),
    ).toBe("America/New_York");
    expect(
      getWorkspaceTimezone({
        browserTimezone: "",
        isPersonal: true,
      }),
    ).toBe("Asia/Kolkata");
  });
});
