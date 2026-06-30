import { Clock3, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  useResourceMutations,
  useScheduleResources,
} from "@/features/schedules/schedule-hooks";
import { downloadTextFile } from "@/features/schedules/schedule-import-export";
import { formatTimeSlot, timeFromTimeSlot } from "@/features/schedules/schedule-utils";
import type {
  TimeSlotFormValues,
  TimeSlotOption,
} from "@/features/schedules/schedule-types";

import { ResourcePage } from "./ResourcePage";

const slotTypeSuggestions = [
  "Period",
  "Break",
  "Lunch",
  "Assembly",
  "Lab",
  "Exam",
  "Meeting",
  "Custom Event",
];

const initialForm = {
  duration: "45",
  isBreak: false,
  label: "",
  slotType: "Period",
  startTime: "",
};

const timeToMinutes = (value: string): number => {
  const [hours = "0", minutes = "0"] = value.split(":");

  return Number(hours) * 60 + Number(minutes);
};

const calculateEndTime = (startTime: string, duration: string): string => {
  const durationMinutes = Number(duration);

  if (!startTime || !Number.isInteger(durationMinutes) || durationMinutes < 1) {
    return "";
  }

  const endMinutes = timeToMinutes(startTime) + durationMinutes;

  if (endMinutes >= 24 * 60) {
    return "";
  }

  return `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
};

const formatOrdinal = (value: number): string => {
  const remainder = value % 100;
  const suffix =
    remainder >= 11 && remainder <= 13
      ? "th"
      : value % 10 === 1
        ? "st"
        : value % 10 === 2
          ? "nd"
          : value % 10 === 3
            ? "rd"
            : "th";

  return `${value}${suffix}`;
};

export const TimeSlotsPage = () => {
  const resources = useScheduleResources();
  const mutations = useResourceMutations();
  const timeSlots = resources.timeSlots.data ?? [];
  const [editingTimeSlot, setEditingTimeSlot] = useState<TimeSlotOption | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const isPending =
    mutations.createTimeSlot.isPending || mutations.updateTimeSlot.isPending;
  const endTime = calculateEndTime(form.startTime, form.duration);
  const hasInvalidDuration = Boolean(form.startTime) && !endTime;

  const resetForm = () => {
    setEditingTimeSlot(null);
    setForm(initialForm);
    setIsFormOpen(false);
  };

  const startEditing = (timeSlot: TimeSlotOption) => {
    const startTime = timeFromTimeSlot(timeSlot.startTime);
    const savedEndTime = timeFromTimeSlot(timeSlot.endTime);

    setEditingTimeSlot(timeSlot);
    setIsFormOpen(true);
    setForm({
      duration: String(timeToMinutes(savedEndTime) - timeToMinutes(startTime)),
      isBreak: timeSlot.isBreak,
      label: timeSlot.label,
      slotType: timeSlot.slotType,
      startTime,
    });
  };

  const toValues = (): TimeSlotFormValues => ({
    endTime,
    isBreak: form.isBreak,
    label: form.label.trim(),
    periodNumber:
      editingTimeSlot?.periodNumber ??
      Math.max(0, ...timeSlots.map((timeSlot) => timeSlot.periodNumber)) + 1,
    slotType: form.slotType.trim(),
    sortOrder:
      editingTimeSlot?.sortOrder ??
      Math.max(0, ...timeSlots.map((timeSlot) => timeSlot.sortOrder)) + 1,
    startTime: form.startTime,
  });

  return (
    <div className="space-y-4">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-normal">Time Slots</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Periods, breaks, and custom timetable events for the active workspace.
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setIsFormOpen(true);
          }}
          type="button"
        >
          Add time slot
        </Button>
      </section>

      {isFormOpen ? (
        <form
        className="space-y-4 rounded-xl border border-border bg-surface p-4"
        onSubmit={(event) => {
          event.preventDefault();
          const values = toValues();
          const onSuccess = resetForm;

          if (editingTimeSlot) {
            mutations.updateTimeSlot.mutate(
              { timeSlotId: editingTimeSlot.id, values },
              { onSuccess },
            );
            return;
          }

          mutations.createTimeSlot.mutate(values, { onSuccess });
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="space-y-2 lg:col-span-2">
            <label className="text-sm font-medium" htmlFor="time-slot-label">
              Label
            </label>
            <Input
              id="time-slot-label"
              onChange={(event) =>
                setForm((current) => ({ ...current, label: event.target.value }))
              }
              placeholder="Period 1"
              value={form.label}
            />
          </div>
          <div className="space-y-2 lg:col-span-2">
            <label className="text-sm font-medium" htmlFor="time-slot-type">
              Slot type
            </label>
            <Input
              id="time-slot-type"
              list="time-slot-types"
              onChange={(event) =>
                setForm((current) => ({ ...current, slotType: event.target.value }))
              }
              placeholder="Period, Lunch, Meeting..."
              value={form.slotType}
            />
            <datalist id="time-slot-types">
              {slotTypeSuggestions.map((slotType) => (
                <option key={slotType} value={slotType} />
              ))}
            </datalist>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="time-slot-start">
              Start time
            </label>
            <Input
              id="time-slot-start"
              onChange={(event) =>
                setForm((current) => ({ ...current, startTime: event.target.value }))
              }
              type="time"
              value={form.startTime}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="time-slot-duration">
              Duration (minutes)
            </label>
            <Input
              aria-describedby={hasInvalidDuration ? "time-slot-time-error" : undefined}
              id="time-slot-duration"
              max={720}
              min={1}
              onChange={(event) =>
                setForm((current) => ({ ...current, duration: event.target.value }))
              }
              type="number"
              value={form.duration}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="time-slot-end">
              Calculated end time
            </label>
            <Input id="time-slot-end" placeholder="--:--" readOnly value={endTime} />
          </div>
          <label className="flex h-10 items-center gap-2 self-end text-sm font-medium">
            <Checkbox
              checked={form.isBreak}
              onChange={(event) =>
                setForm((current) => ({ ...current, isBreak: event.target.checked }))
              }
            />
            Break or non-teaching slot
          </label>
          <div className="flex items-end gap-2 lg:col-span-2 lg:justify-end">
            {editingTimeSlot ? (
              <Button onClick={resetForm} type="button" variant="secondary">
                Cancel
              </Button>
            ) : null}
            <Button
              disabled={
                isPending ||
                !form.label.trim() ||
                !form.slotType.trim() ||
                !form.startTime ||
                !endTime ||
                hasInvalidDuration
              }
              type="submit"
            >
              {isPending
                ? "Saving"
                : editingTimeSlot
                  ? "Update time slot"
                  : "Add time slot"}
            </Button>
          </div>
        </div>
        {hasInvalidDuration ? (
          <p className="text-sm text-red-500" id="time-slot-time-error" role="alert">
            Enter a positive duration that ends before midnight.
          </p>
        ) : null}
        </form>
      ) : null}

      <div className="flex justify-end">
        <Button
          disabled={timeSlots.length === 0}
          onClick={() =>
            downloadTextFile({
              content: [
                "Label,Type,Start time,End time,Sort order,Is break",
                ...timeSlots.map((timeSlot) =>
                  [
                    timeSlot.label,
                    timeSlot.slotType,
                    timeFromTimeSlot(timeSlot.startTime),
                    timeFromTimeSlot(timeSlot.endTime),
                    timeSlot.sortOrder,
                    timeSlot.isBreak,
                  ].join(","),
                ),
              ].join("\n"),
              fileName: "time-slots.csv",
              mimeType: "text/csv;charset=utf-8",
            })
          }
          type="button"
          variant="secondary"
        >
          Export CSV
        </Button>
      </div>

      <ResourcePage
        description="Periods, breaks, and custom timetable events for the active workspace."
        emptyDescription="No time slots yet. Add the first timetable period above."
        icon={Clock3}
        hidePageHeader
        isError={resources.timeSlots.isError}
        isLoading={resources.timeSlots.isLoading}
        items={timeSlots.map((timeSlot) => ({
          action: (
            <div className="flex items-center gap-1">
              <Button
                aria-label={`Edit ${timeSlot.label}`}
                onClick={() => startEditing(timeSlot)}
                size="icon"
                title={`Edit ${timeSlot.label}`}
                type="button"
                variant="ghost"
              >
                <Pencil aria-hidden="true" size={15} />
              </Button>
              <Button
                aria-label={`Delete ${timeSlot.label}`}
                onClick={() =>
                  mutations.deleteTimeSlot.mutate(timeSlot.id, {
                    onSuccess: () => {
                      if (editingTimeSlot?.id === timeSlot.id) {
                        resetForm();
                      }
                    },
                  })
                }
                size="icon"
                title={`Delete ${timeSlot.label}`}
                type="button"
                variant="ghost"
              >
                <Trash2 aria-hidden="true" size={15} />
              </Button>
            </div>
          ),
          description: `${timeSlot.slotType} · ${formatTimeSlot(timeSlot)}`,
          id: timeSlot.id,
          meta: timeSlot.isBreak
            ? timeSlot.slotType
            : timeSlot.slotType.toLowerCase() === "period"
              ? `${formatOrdinal(timeSlot.periodNumber)} period`
              : timeSlot.slotType,
          title: timeSlot.label,
        }))}
        title="Time Slots"
      />
    </div>
  );
};
