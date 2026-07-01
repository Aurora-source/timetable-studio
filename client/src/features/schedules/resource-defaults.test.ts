import { describe, expect, it } from "vitest";

import {
  cbseSubjectDefaults,
  getMissingCbseSubjects,
} from "./cbse-subjects";
import {
  formatClassLabel,
  formatScheduleClassRoom,
  getCalendarTimeRange,
  getScheduleEventTitle,
} from "./schedule-utils";
import {
  buildScheduleViewFilters,
  getScheduleViewOptions,
} from "./schedule-view";

describe("schedule resource defaults", () => {
  it("formats class and section labels", () => {
    expect(formatClassLabel({ name: "7", section: "A" })).toBe("Class 7-A");
    expect(formatClassLabel({ name: "7", section: "" })).toBe("Class 7");
    expect(formatClassLabel({ name: "10-B", section: "B" })).toBe("Class 10-B");
  });

  it("does not duplicate existing CBSE subjects", () => {
    const missing = getMissingCbseSubjects([
      {
        color: null,
        id: "11111111-1111-4111-8111-111111111111",
        name: "Science",
        shortCode: "086",
      },
    ]);

    expect(missing).toHaveLength(cbseSubjectDefaults.length - 1);
    expect(missing).not.toContainEqual(
      expect.objectContaining({ shortCode: "086" }),
    );
  });

  it("renames personal teacher view and changes active filters", () => {
    expect(getScheduleViewOptions(true)[0]?.label).toBe("My timetable");
    expect(
      buildScheduleViewFilters({
        selectedClassId: "class-id",
        selectedRoomId: "room-id",
        selectedSubjectId: "",
        selectedTeacherId: "teacher-id",
        viewMode: "class",
      }),
    ).toEqual({
      classId: "class-id",
      status: "Published",
    });
  });

  it("uses full subject names and omits unassigned rooms", () => {
    expect(
      getScheduleEventTitle({
        subject: {
          color: null,
          id: "11111111-1111-4111-8111-111111111111",
          name: "English Language and Literature",
          shortCode: "E12",
        },
      }),
    ).toBe("English Language and Literature");
    expect(
      formatScheduleClassRoom({
        class: {
          academicYear: "2026-2027",
          id: "22222222-2222-4222-8222-222222222222",
          name: "7",
          section: "P",
        },
        room: null,
      }),
    ).toBe("Class 7-P");
  });

  it("shows the calendar through at least 5 PM", () => {
    expect(getCalendarTimeRange([])).toEqual({
      slotMaxTime: "17:00:00",
      slotMinTime: "08:00:00",
    });
    expect(
      getCalendarTimeRange([
        {
          endTime: "1970-01-01T18:15:00.000Z",
          id: "33333333-3333-4333-8333-333333333333",
          isBreak: false,
          label: "Evening",
          periodNumber: 1,
          slotType: "Period",
          sortOrder: 1,
          startTime: "1970-01-01T16:00:00.000Z",
        },
      ]).slotMaxTime,
    ).toBe("18:15:00");
  });
});
