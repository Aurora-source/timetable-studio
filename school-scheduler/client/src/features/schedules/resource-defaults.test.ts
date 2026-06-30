import { describe, expect, it } from "vitest";

import {
  cbseSubjectDefaults,
  getMissingCbseSubjects,
} from "./cbse-subjects";
import { formatClassLabel } from "./schedule-utils";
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
});
