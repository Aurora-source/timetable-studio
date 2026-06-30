import type { EventClickArg } from "@fullcalendar/core";
import interactionPlugin, { type DateClickArg } from "@fullcalendar/interaction";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileUp,
  Plus,
  Printer,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-context";
import type { AuthRole } from "@/features/auth/auth-types";
import { isAdminRole } from "@/features/auth/permissions";
import { useSchool } from "@/features/schools/school-context";
import { CopyDayDialog } from "@/features/schedules/CopyDayDialog";
import { DeleteScheduleDialog } from "@/features/schedules/DeleteScheduleDialog";
import { ScheduleDialog } from "@/features/schedules/ScheduleDialog";
import {
  checkScheduleConflictsRequest,
  createScheduleRequest as createScheduleApiRequest,
} from "@/features/schedules/schedule-api";
import { copySchedulesBetweenDays } from "@/features/schedules/schedule-copy";
import {
  useCreateSchedule,
  useCreateScheduleRequest,
  useConflicts,
  useDeleteSchedule,
  useScheduleResources,
  useSchedules,
  useUpdateSchedule,
} from "@/features/schedules/schedule-hooks";
import {
  createPrintableTimetable,
  downloadTextFile,
  openPrintableTimetable,
  parseScheduleCsv,
  schedulesToCsv,
} from "@/features/schedules/schedule-import-export";
import { ApiClientError } from "@/lib/api";
import {
  dayFromDate,
  findTimeSlotForTime,
  formatClassLabel,
  formatScheduleClassRoom,
  formatTimeSlot,
  getCalendarTimeRange,
  scheduleToEvent,
  scheduleToFormValues,
  timeFromDate,
  weekdays,
} from "@/features/schedules/schedule-utils";
import {
  buildScheduleViewFilters,
  getScheduleViewDescription,
  getScheduleViewOptions,
  type ScheduleViewMode,
} from "@/features/schedules/schedule-view";
import type {
  ScheduleEntry,
  ScheduleFilters,
  ScheduleFormValues,
  ScheduleConflict,
} from "@/features/schedules/schedule-types";

const getCanEditSchedule = (
  schedule: ScheduleEntry | null,
  role: AuthRole | undefined,
  ownTeacherId: string | undefined,
): boolean => {
  if (!schedule) {
    return false;
  }

  if (isAdminRole(role)) {
    return true;
  }

  return Boolean(ownTeacherId && schedule.teacherId === ownTeacherId);
};

export const SchedulePage = () => {
  const { user } = useAuth();
  const { activeSchoolId, activeWorkspaceRole, schoolSettings } = useSchool();
  const { showToast } = useToast();
  const resources = useScheduleResources();
  const createSchedule = useCreateSchedule();
  const createScheduleRequest = useCreateScheduleRequest();
  const updateSchedule = useUpdateSchedule();
  const deleteSchedule = useDeleteSchedule();
  const checkConflicts = useConflicts();
  const [viewMode, setViewMode] = useState<ScheduleViewMode>("teacher");
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isCopyDialogOpen, setIsCopyDialogOpen] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleEntry | null>(null);
  const [pendingDefaults, setPendingDefaults] = useState<Partial<ScheduleFormValues>>({});
  const [conflicts, setConflicts] = useState<ScheduleConflict[]>([]);
  const touchStartX = useRef<number | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const ownTeacherId = user?.teacher?.id;
  const canManageAll = isAdminRole(activeWorkspaceRole);
  const isPersonal = !activeSchoolId;
  const viewOptions = getScheduleViewOptions(isPersonal);
  const viewDescription = getScheduleViewDescription(viewMode, isPersonal);
  const requiresApproval =
    Boolean(activeSchoolId) &&
    activeWorkspaceRole === "Teacher" &&
    ((schoolSettings.data?.requireApprovalForTeacherEdits ?? true) === true);

  const teachers = useMemo(() => resources.teachers.data ?? [], [resources.teachers.data]);
  const classes = useMemo(() => resources.classes.data ?? [], [resources.classes.data]);
  const rooms = useMemo(() => resources.rooms.data ?? [], [resources.rooms.data]);
  const subjects = useMemo(() => resources.subjects.data ?? [], [resources.subjects.data]);
  const timeSlots = useMemo(() => resources.timeSlots.data ?? [], [resources.timeSlots.data]);
  const schedulableTimeSlots = useMemo(
    () => timeSlots.filter((timeSlot) => !timeSlot.isBreak),
    [timeSlots],
  );
  const calendarTimeRange = useMemo(
    () => getCalendarTimeRange(timeSlots),
    [timeSlots],
  );

  useEffect(() => {
    if (!selectedTeacherId && teachers.length > 0) {
      setSelectedTeacherId(ownTeacherId ?? teachers[0]?.id ?? "");
    }
  }, [ownTeacherId, selectedTeacherId, teachers]);

  useEffect(() => {
    if (!selectedClassId && classes.length > 0) {
      setSelectedClassId(classes[0]?.id ?? "");
    }
  }, [classes, selectedClassId]);

  useEffect(() => {
    if (!selectedRoomId && rooms.length > 0) {
      setSelectedRoomId(rooms[0]?.id ?? "");
    }
  }, [rooms, selectedRoomId]);

  const activeResourceSelected =
    (viewMode === "teacher" && Boolean(selectedTeacherId)) ||
    (viewMode === "class" && Boolean(selectedClassId)) ||
    (viewMode === "room" && Boolean(selectedRoomId));

  const scheduleFilters = useMemo<ScheduleFilters>(
    () =>
      buildScheduleViewFilters({
        selectedClassId,
        selectedRoomId,
        selectedSubjectId,
        selectedTeacherId,
        viewMode,
      }),
    [
      selectedClassId,
      selectedRoomId,
      selectedSubjectId,
      selectedTeacherId,
      viewMode,
    ],
  );
  const schedules = useSchedules(scheduleFilters, activeResourceSelected);
  const calendarEvents = useMemo(
    () => (schedules.data ?? []).map((schedule) => scheduleToEvent(schedule)),
    [schedules.data],
  );
  const selectedDay = weekdays[selectedDayIndex] ?? "Monday";
  const selectedDaySchedules = useMemo(
    () =>
      (schedules.data ?? [])
        .filter((schedule) => schedule.dayOfWeek === selectedDay)
        .sort((first, second) => first.timeSlot.periodNumber - second.timeSlot.periodNumber),
    [schedules.data, selectedDay],
  );
  const canCreate =
    canManageAll || Boolean(ownTeacherId && (!selectedTeacherId || selectedTeacherId === ownTeacherId));
  const visibleSchedules = schedules.data ?? [];
  const canUseDirectTools = canCreate && !requiresApproval && activeResourceSelected;

  const createDefaults = (values: Partial<ScheduleFormValues> = {}): Partial<ScheduleFormValues> => ({
    classId: selectedClassId || classes[0]?.id,
    dayOfWeek: selectedDay,
    roomId: viewMode === "room" ? selectedRoomId : "",
    subjectId: selectedSubjectId || subjects[0]?.id,
    teacherId: canManageAll ? selectedTeacherId || teachers[0]?.id : ownTeacherId,
    timeSlotId: schedulableTimeSlots[0]?.id,
    ...values,
  });

  const openCreateDialog = (values: Partial<ScheduleFormValues> = {}) => {
    if (!canCreate) {
      return;
    }

    setDialogMode("create");
    setSelectedSchedule(null);
    setPendingDefaults(createDefaults(values));
    setConflicts([]);
    setIsScheduleDialogOpen(true);
  };

  const openEditDialog = (schedule: ScheduleEntry) => {
    setDialogMode("edit");
    setSelectedSchedule(schedule);
    setPendingDefaults(scheduleToFormValues(schedule));
    setConflicts([]);
    setIsScheduleDialogOpen(true);
  };

  const handleDuplicateSchedule = () => {
    if (!selectedSchedule) {
      return;
    }

    setDialogMode("create");
    setPendingDefaults({
      ...scheduleToFormValues(selectedSchedule),
      notes: selectedSchedule.notes ?? "",
      reason: "",
    });
    setSelectedSchedule(null);
    setConflicts([]);
  };

  const handleCalendarDateClick = (dateClick: DateClickArg) => {
    const dayOfWeek = dayFromDate(dateClick.date);
    const timeSlot = findTimeSlotForTime(schedulableTimeSlots, timeFromDate(dateClick.date));

    openCreateDialog({
      dayOfWeek,
      timeSlotId: timeSlot?.id,
    });
  };

  const handleCalendarEventClick = (eventClick: EventClickArg) => {
    const schedule = (eventClick.event.extendedProps as { schedule?: ScheduleEntry }).schedule;

    if (!schedule) {
      return;
    }

    openEditDialog(schedule);
  };

  const extractConflicts = (error: unknown): ScheduleConflict[] => {
    if (!(error instanceof ApiClientError)) {
      return [];
    }

    const details = error.details as { conflicts?: ScheduleConflict[] } | undefined;

    return details?.conflicts ?? [];
  };

  const handleSubmitSchedule = (values: ScheduleFormValues) => {
    setConflicts([]);

    if (requiresApproval) {
      createScheduleRequest.mutate(
        {
          scheduleId: dialogMode === "edit" ? selectedSchedule?.id : null,
          values,
        },
        {
          onError: (error) => setConflicts(extractConflicts(error)),
          onSuccess: () => setIsScheduleDialogOpen(false),
        },
      );
      return;
    }

    if (dialogMode === "create") {
      checkConflicts.mutate(
        { values },
        {
          onSuccess: (result) => {
            if (result.hasConflicts) {
              setConflicts(result.conflicts);
              return;
            }

            createSchedule.mutate(values, {
              onError: (error) => setConflicts(extractConflicts(error)),
              onSuccess: () => setIsScheduleDialogOpen(false),
            });
          },
        },
      );
      return;
    }

    if (!selectedSchedule) {
      return;
    }

    checkConflicts.mutate(
      {
        scheduleId: selectedSchedule.id,
        values,
      },
      {
        onSuccess: (result) => {
          if (result.hasConflicts) {
            setConflicts(result.conflicts);
            return;
          }

          updateSchedule.mutate(
            {
              scheduleId: selectedSchedule.id,
              values,
            },
            {
              onError: (error) => setConflicts(extractConflicts(error)),
              onSuccess: () => setIsScheduleDialogOpen(false),
            },
          );
        },
      },
    );
  };

  const handleDeleteSchedule = () => {
    if (!selectedSchedule) {
      return;
    }

    deleteSchedule.mutate(selectedSchedule.id, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        setIsScheduleDialogOpen(false);
      },
    });
  };

  const handleCopyScheduleDay = async (
    sourceDay: ScheduleEntry["dayOfWeek"],
    targetDays: ScheduleEntry["dayOfWeek"][],
  ) => {
    if (!visibleSchedules.some((schedule) => schedule.dayOfWeek === sourceDay)) {
      showToast({
        description: `There are no ${sourceDay} entries in the current view.`,
        title: "Nothing to copy",
        variant: "warning",
      });
      return;
    }

    setIsCopying(true);

    try {
      const result = await copySchedulesBetweenDays({
        checkConflicts: checkScheduleConflictsRequest,
        createSchedule: createScheduleApiRequest,
        schedules: visibleSchedules,
        sourceDay,
        targetDays,
      });
      await schedules.refetch();
      setIsCopyDialogOpen(false);
      showToast({
        description:
          result.skipped > 0
            ? `${result.copied} copied; ${result.skipped} conflicting entries skipped.`
            : `${result.copied} schedule entries copied.`,
        title: result.skipped > 0 ? "Schedule copied with warnings" : "Schedule copied",
        variant: result.skipped > 0 ? "warning" : "success",
      });
    } catch (error) {
      showToast({
        description:
          error instanceof ApiClientError
            ? error.message
            : "The selected schedule days could not be copied.",
        title: "Schedule not copied",
        variant: "warning",
      });
    } finally {
      setIsCopying(false);
    }
  };

  const handleClearSchedules = (scope: "day" | "week") => {
    const schedulesToDelete = visibleSchedules.filter(
      (schedule) =>
        (scope === "week" || schedule.dayOfWeek === selectedDay) &&
        getCanEditSchedule(schedule, activeWorkspaceRole ?? undefined, ownTeacherId),
    );

    if (schedulesToDelete.length === 0) {
      showToast({
        description: `No editable schedules found for this ${scope}.`,
        title: "Nothing to clear",
        variant: "warning",
      });
      return;
    }

    schedulesToDelete.forEach((schedule) => {
      deleteSchedule.mutate(schedule.id);
    });
  };

  const handleExportCsv = () => {
    if (visibleSchedules.length === 0) {
      showToast({
        description: "The current timetable view has no rows to export.",
        title: "Nothing to export",
        variant: "warning",
      });
      return;
    }

    downloadTextFile({
      content: schedulesToCsv(visibleSchedules),
      fileName: "timetable.csv",
      mimeType: "text/csv;charset=utf-8",
    });
  };

  const handlePrintTimetable = () => {
    if (visibleSchedules.length === 0) {
      showToast({
        description: "The current timetable view has no rows to print.",
        title: "Nothing to print",
        variant: "warning",
      });
      return;
    }

    if (!openPrintableTimetable(createPrintableTimetable(visibleSchedules))) {
      showToast({
        description: "Allow pop-ups for this site to open the printable timetable.",
        title: "Print blocked",
        variant: "warning",
      });
    }
  };

  const handleImportCsv = async (file: File | undefined) => {
    if (!file || !ownTeacherId) {
      return;
    }

    const text = await file.text();
    const result = parseScheduleCsv(
      text,
      { classes, rooms, subjects, teachers, timeSlots },
      { teacherId: canManageAll ? selectedTeacherId || ownTeacherId : ownTeacherId },
    );

    if (result.errors.length > 0) {
      showToast({
        description: result.errors.slice(0, 2).join(" "),
        title: "Import needs review",
        variant: "warning",
      });
    }

    result.values.forEach((values) => {
      createSchedule.mutate(values);
    });

    if (result.values.length > 0) {
      showToast({
        description: `${result.values.length} timetable rows were queued for import.`,
        title: "Import started",
        variant: "success",
      });
    }
  };

  const moveMobileDay = (direction: -1 | 1) => {
    setSelectedDayIndex((currentIndex) => {
      const nextIndex = currentIndex + direction;

      if (nextIndex < 0) {
        return weekdays.length - 1;
      }

      if (nextIndex >= weekdays.length) {
        return 0;
      }

      return nextIndex;
    });
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-normal">Schedule</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Published timetable entries for teachers, classes, and rooms.
          </p>
        </div>
        <Button disabled={!canCreate || resources.isLoading} onClick={() => openCreateDialog()} type="button">
          <Plus aria-hidden="true" size={16} />
          {requiresApproval ? "Request change" : "Save"}
        </Button>
      </section>

      <Card>
        <CardHeader className="p-4 pb-3">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
                <CalendarDays aria-hidden="true" size={18} />
              </span>
              <div>
                <CardTitle>Timetable Editor</CardTitle>
                <CardDescription>Weekly timetable editor</CardDescription>
              </div>
            </div>
            <div className="flex flex-col gap-1.5 sm:items-end">
              <p className="text-xs font-medium text-muted-foreground">
                View timetable by
              </p>
              <div className="inline-flex rounded-xl border border-border bg-surface p-1">
              {viewOptions.map((option) => (
                <Button
                  className="min-w-20"
                  key={option.value}
                  onClick={() => setViewMode(option.value)}
                  size="sm"
                  type="button"
                  variant={viewMode === option.value ? "secondary" : "ghost"}
                >
                  {option.label}
                </Button>
              ))}
              </div>
            </div>
          </div>
        </CardHeader>
          <CardContent className="space-y-3 p-4 pt-0">
          <div className="flex flex-col gap-2 border-t border-border pt-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 flex-1">
              <p className="mb-2 text-xs text-muted-foreground">{viewDescription}</p>
              <div className="grid gap-2 sm:grid-cols-2">
            {viewMode === "teacher" && !isPersonal ? (
              <Select
              aria-label="Teacher filter"
              disabled={!canManageAll || resources.isLoading}
              onChange={(event) => setSelectedTeacherId(event.target.value)}
              value={selectedTeacherId}
            >
              <option value="">No teacher selected</option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.fullName}
                </option>
              ))}
              </Select>
            ) : null}
            {viewMode === "class" ? (
              <Select
              aria-label="Class filter"
              disabled={resources.isLoading}
              onChange={(event) => setSelectedClassId(event.target.value)}
              value={selectedClassId}
            >
              <option value="">No class selected</option>
              {classes.map((schoolClass) => (
                <option key={schoolClass.id} value={schoolClass.id}>
                  {formatClassLabel(schoolClass)}
                </option>
              ))}
              </Select>
            ) : null}
            {viewMode === "room" ? (
              <Select
              aria-label="Room filter"
              disabled={resources.isLoading}
              onChange={(event) => setSelectedRoomId(event.target.value)}
              value={selectedRoomId}
            >
              <option value="">No room selected</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.roomNumber}
                </option>
              ))}
              </Select>
            ) : null}
            <Select
              aria-label="Subject filter"
              disabled={resources.isLoading}
              onChange={(event) => setSelectedSubjectId(event.target.value)}
              value={selectedSubjectId}
            >
              <option value="">All subjects</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </Select>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 lg:justify-end">
            <Button
              disabled={!canUseDirectTools || resources.isLoading}
              onClick={() => setIsCopyDialogOpen(true)}
              size="sm"
              type="button"
              variant="secondary"
            >
              <Copy aria-hidden="true" size={15} />
              Copy day
            </Button>
            <Button
              disabled={!canUseDirectTools || resources.isLoading}
              onClick={() => handleClearSchedules("day")}
              size="sm"
              type="button"
              variant="secondary"
            >
              <Trash2 aria-hidden="true" size={15} />
              Clear day
            </Button>
            <Button
              disabled={!canUseDirectTools || resources.isLoading}
              onClick={() => handleClearSchedules("week")}
              size="sm"
              type="button"
              variant="secondary"
            >
              <Trash2 aria-hidden="true" size={15} />
              Clear week
            </Button>
            <Button onClick={handleExportCsv} size="sm" type="button" variant="ghost">
              <Download aria-hidden="true" size={15} />
              CSV
            </Button>
            <Button
              disabled={!canUseDirectTools || resources.isLoading}
              onClick={() => importInputRef.current?.click()}
              size="sm"
              type="button"
              variant="ghost"
            >
              <FileUp aria-hidden="true" size={15} />
              Import CSV
            </Button>
            <Button onClick={handlePrintTimetable} size="sm" type="button" variant="ghost">
              <Printer aria-hidden="true" size={15} />
              Print
            </Button>
            <input
              accept=".csv,text/csv"
              className="hidden"
              onChange={(event) => void handleImportCsv(event.target.files?.[0])}
              ref={importInputRef}
              type="file"
            />
            </div>
          </div>

          {resources.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-96 w-full" />
            </div>
          ) : resources.isError ? (
            <div className="rounded-xl border border-dashed border-border bg-background p-8 text-center text-sm text-muted-foreground">
              Schedule resources could not be loaded.
            </div>
          ) : viewMode === "room" && rooms.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-background p-8 text-center text-sm text-muted-foreground">
              No rooms are configured. Rooms are optional; use My timetable or
              Class view instead.
            </div>
          ) : !activeResourceSelected ? (
            <div className="rounded-xl border border-dashed border-border bg-background p-8 text-center text-sm text-muted-foreground">
              Select a {viewMode} to view the timetable.
            </div>
          ) : (
            <>
              <div className="hidden lg:block">
                <div className="schedule-calendar overflow-hidden rounded-xl border border-border bg-background">
                  <FullCalendar
                    allDaySlot={false}
                    dateClick={handleCalendarDateClick}
                    dayHeaderFormat={{ weekday: "short" }}
                    editable={false}
                    eventClick={handleCalendarEventClick}
                    eventContent={(eventInfo) => {
                      const eventSchedule = (
                        eventInfo.event.extendedProps as {
                          schedule?: ScheduleEntry;
                        }
                      ).schedule;

                      return (
                        <div className="min-w-0 space-y-0.5 px-1.5 py-1">
                          <p className="truncate text-xs font-semibold leading-4">
                            {eventInfo.event.title}
                          </p>
                          {eventSchedule ? (
                            <>
                              <p className="truncate text-[11px] leading-4 opacity-90">
                                {formatScheduleClassRoom(eventSchedule)}
                              </p>
                              <p className="truncate text-[10px] leading-3 opacity-75">
                                {formatTimeSlot(eventSchedule.timeSlot)}
                              </p>
                            </>
                          ) : null}
                        </div>
                      );
                    }}
                    events={calendarEvents}
                    firstDay={1}
                    headerToolbar={false}
                    height="auto"
                    hiddenDays={[0, 6]}
                    initialDate="2026-01-05"
                    initialView="timeGridWeek"
                    plugins={[timeGridPlugin, interactionPlugin]}
                    selectable
                    slotDuration="00:15:00"
                    slotMaxTime={calendarTimeRange.slotMaxTime}
                    slotMinTime={calendarTimeRange.slotMinTime}
                    weekends={false}
                  />
                </div>
              </div>

              <div
                className="space-y-4 lg:hidden"
                onTouchEnd={(event) => {
                  if (touchStartX.current === null) {
                    return;
                  }

                  const delta = event.changedTouches[0]?.clientX ?? touchStartX.current;
                  const distance = delta - touchStartX.current;

                  if (Math.abs(distance) > 48) {
                    moveMobileDay(distance > 0 ? -1 : 1);
                  }

                  touchStartX.current = null;
                }}
                onTouchStart={(event) => {
                  touchStartX.current = event.changedTouches[0]?.clientX ?? null;
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <Button onClick={() => moveMobileDay(-1)} size="icon" type="button" variant="secondary">
                    <ChevronLeft aria-hidden="true" size={17} />
                  </Button>
                  <div className="text-center">
                    <p className="text-sm font-semibold">{selectedDay}</p>
                    <p className="text-xs text-muted-foreground">Weekday schedule</p>
                  </div>
                  <Button onClick={() => moveMobileDay(1)} size="icon" type="button" variant="secondary">
                    <ChevronRight aria-hidden="true" size={17} />
                  </Button>
                </div>

                {schedules.isLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                ) : selectedDaySchedules.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
                    No schedule for {selectedDay}.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedDaySchedules.map((schedule) => (
                      <button
                        className="w-full rounded-xl border border-border bg-background p-4 text-left transition-colors duration-200 hover:bg-muted"
                        key={schedule.id}
                        onClick={() => openEditDialog(schedule)}
                        type="button"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold">{schedule.subject.name}</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {schedule.teacher.fullName} ·{" "}
                              {formatClassLabel(schedule.class)}
                            </p>
                          </div>
                          <span className="rounded-full border border-border bg-surface px-2 py-1 text-xs text-muted-foreground">
                            {formatTimeSlot(schedule.timeSlot)}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <ScheduleDialog
        canEdit={
          dialogMode === "create"
            ? canCreate
            : getCanEditSchedule(
                selectedSchedule,
                activeWorkspaceRole ?? undefined,
                ownTeacherId,
              )
        }
        canChooseTeacher={canManageAll}
        canManageTimeSlots={!activeSchoolId || canManageAll}
        classes={classes}
        conflicts={conflicts}
        defaultValues={pendingDefaults}
        isSubmitting={
          createSchedule.isPending ||
          updateSchedule.isPending ||
          createScheduleRequest.isPending ||
          checkConflicts.isPending
        }
        mode={dialogMode}
        onDelete={requiresApproval ? undefined : () => setIsDeleteDialogOpen(true)}
        onDuplicate={requiresApproval ? undefined : handleDuplicateSchedule}
        onOpenChange={setIsScheduleDialogOpen}
        onSubmit={handleSubmitSchedule}
        open={isScheduleDialogOpen}
        requiresReason={requiresApproval}
        rooms={rooms}
        schedule={selectedSchedule}
        submitLabel={requiresApproval ? "Submit request" : "Save schedule"}
        subjects={subjects}
        teachers={teachers}
        timeSlots={timeSlots}
      />

      <CopyDayDialog
        isCopying={isCopying}
        onOpenChange={setIsCopyDialogOpen}
        onSubmit={(sourceDay, targetDays) =>
          void handleCopyScheduleDay(sourceDay, targetDays)
        }
        open={isCopyDialogOpen}
      />

      <DeleteScheduleDialog
        isDeleting={deleteSchedule.isPending}
        onConfirm={handleDeleteSchedule}
        onOpenChange={setIsDeleteDialogOpen}
        open={isDeleteDialogOpen}
        schedule={selectedSchedule}
      />
    </div>
  );
};
