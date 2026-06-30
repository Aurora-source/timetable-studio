import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

import { formatClassLabel, formatTimeSlot } from "./schedule-utils";
import type { ScheduleEntry } from "./schedule-types";

export const DeleteScheduleDialog = ({
  isDeleting,
  onConfirm,
  onOpenChange,
  open,
  schedule,
}: {
  isDeleting: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  schedule: ScheduleEntry | null;
}) => (
  <Dialog
    description="This immediately removes the published timetable entry."
    onOpenChange={onOpenChange}
    open={open}
    title="Delete schedule"
  >
    {schedule ? (
      <div className="space-y-5">
        <div className="rounded-xl border border-border bg-background p-4 text-sm">
          <p className="font-medium">{schedule.subject.name}</p>
          <p className="mt-1 text-muted-foreground">
            {schedule.dayOfWeek} · {formatTimeSlot(schedule.timeSlot)} ·{" "}
            {formatClassLabel(schedule.class)}
            {schedule.room ? ` · ${schedule.room.roomNumber}` : ""}
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            disabled={isDeleting}
            onClick={() => onOpenChange(false)}
            type="button"
            variant="secondary"
          >
            Cancel
          </Button>
          <Button disabled={isDeleting} onClick={onConfirm} type="button">
            {isDeleting ? "Deleting" : "Delete schedule"}
          </Button>
        </div>
      </div>
    ) : null}
  </Dialog>
);
