import type { ScheduleFilters } from "./schedule-types";

export type ScheduleViewMode = "teacher" | "class" | "room";

export const getScheduleViewOptions = (
  isPersonal: boolean,
): Array<{ label: string; value: ScheduleViewMode }> => [
  {
    label: isPersonal ? "My timetable" : "Teacher",
    value: "teacher",
  },
  { label: "Class", value: "class" },
  { label: "Room", value: "room" },
];

export const getScheduleViewDescription = (
  viewMode: ScheduleViewMode,
  isPersonal: boolean,
): string => {
  if (viewMode === "teacher") {
    return isPersonal
      ? "Your personal weekly timetable."
      : "Weekly timetable for the selected teacher.";
  }

  return viewMode === "class"
    ? "Weekly timetable for the selected class."
    : "Weekly timetable for the selected room.";
};

export const buildScheduleViewFilters = ({
  selectedClassId,
  selectedRoomId,
  selectedSubjectId,
  selectedTeacherId,
  viewMode,
}: {
  selectedClassId: string;
  selectedRoomId: string;
  selectedSubjectId: string;
  selectedTeacherId: string;
  viewMode: ScheduleViewMode;
}): ScheduleFilters => ({
  status: "Published",
  ...(selectedSubjectId ? { subjectId: selectedSubjectId } : {}),
  ...(viewMode === "teacher" && selectedTeacherId
    ? { teacherId: selectedTeacherId }
    : {}),
  ...(viewMode === "class" && selectedClassId
    ? { classId: selectedClassId }
    : {}),
  ...(viewMode === "room" && selectedRoomId
    ? { roomId: selectedRoomId }
    : {}),
});
