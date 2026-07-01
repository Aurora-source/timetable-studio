import { describe, expect, it, vi } from "vitest";

import { copySchedulesBetweenDays } from "./schedule-copy";
import type { ScheduleEntry } from "./schedule-types";

const mondaySchedule = {
  classId: "33333333-3333-4333-8333-333333333333",
  dayOfWeek: "Monday",
  id: "11111111-1111-4111-8111-111111111111",
  notes: null,
  roomId: "44444444-4444-4444-8444-444444444444",
  status: "Published",
  subjectId: "55555555-5555-4555-8555-555555555555",
  teacherId: "22222222-2222-4222-8222-222222222222",
  timeSlotId: "66666666-6666-4666-8666-666666666666",
} as ScheduleEntry;

describe("copy schedule day", () => {
  it("copies selected targets and skips conflicts", async () => {
    const createSchedule = vi.fn().mockResolvedValue(mondaySchedule);
    const checkConflicts = vi
      .fn()
      .mockResolvedValueOnce({ conflicts: [], hasConflicts: false })
      .mockResolvedValueOnce({ conflicts: [{}], hasConflicts: true });

    const result = await copySchedulesBetweenDays({
      checkConflicts,
      createSchedule,
      schedules: [mondaySchedule],
      sourceDay: "Monday",
      targetDays: ["Tuesday", "Wednesday"],
    });

    expect(result).toEqual({ copied: 1, skipped: 1 });
    expect(createSchedule).toHaveBeenCalledOnce();
    expect(createSchedule.mock.calls[0]?.[0].dayOfWeek).toBe("Tuesday");
  });
});
