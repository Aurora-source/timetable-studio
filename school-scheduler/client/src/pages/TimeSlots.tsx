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
  endTime: "",
  isBreak: false,
  label: "",
  slotType: "Period",
  sortOrder: "0",
  startTime: "",
};

export const TimeSlotsPage = () => {
  const resources = useScheduleResources();
  const mutations = useResourceMutations();
  const timeSlots = resources.timeSlots.data ?? [];
  const [editingTimeSlot, setEditingTimeSlot] = useState<TimeSlotOption | null>(null);
  const [form, setForm] = useState(initialForm);
  const isPending =
    mutations.createTimeSlot.isPending || mutations.updateTimeSlot.isPending;
  const hasInvalidTimeRange =
    Boolean(form.startTime && form.endTime) && form.endTime <= form.startTime;

  const resetForm = () => {
    setEditingTimeSlot(null);
    setForm(initialForm);
  };

  const startEditing = (timeSlot: TimeSlotOption) => {
    setEditingTimeSlot(timeSlot);
    setForm({
      endTime: timeFromTimeSlot(timeSlot.endTime),
      isBreak: timeSlot.isBreak,
      label: timeSlot.label,
      slotType: timeSlot.slotType,
      sortOrder: String(timeSlot.sortOrder),
      startTime: timeFromTimeSlot(timeSlot.startTime),
    });
  };

  const toValues = (): TimeSlotFormValues => ({
    endTime: form.endTime,
    isBreak: form.isBreak,
    label: form.label.trim(),
    periodNumber:
      editingTimeSlot?.periodNumber ??
      Math.max(0, ...timeSlots.map((timeSlot) => timeSlot.periodNumber)) + 1,
    slotType: form.slotType.trim(),
    sortOrder: Number(form.sortOrder),
    startTime: form.startTime,
  });

  return (
    <div className="space-y-4">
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
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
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
            <label className="text-sm font-medium" htmlFor="time-slot-order">
              Sort order
            </label>
            <Input
              id="time-slot-order"
              min={0}
              onChange={(event) =>
                setForm((current) => ({ ...current, sortOrder: event.target.value }))
              }
              type="number"
              value={form.sortOrder}
            />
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
            <label className="text-sm font-medium" htmlFor="time-slot-end">
              End time
            </label>
            <Input
              aria-describedby={hasInvalidTimeRange ? "time-slot-time-error" : undefined}
              id="time-slot-end"
              onChange={(event) =>
                setForm((current) => ({ ...current, endTime: event.target.value }))
              }
              type="time"
              value={form.endTime}
            />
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
                !form.endTime ||
                hasInvalidTimeRange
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
        {hasInvalidTimeRange ? (
          <p className="text-sm text-red-500" id="time-slot-time-error" role="alert">
            End time must be after start time.
          </p>
        ) : null}
      </form>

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
          meta: `${timeSlot.isBreak ? "Non-teaching" : "Teaching"} · Order ${timeSlot.sortOrder}`,
          title: timeSlot.label,
        }))}
        title="Time Slots"
      />
    </div>
  );
};
