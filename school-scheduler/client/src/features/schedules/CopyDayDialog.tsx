import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";

import { weekdays } from "./schedule-utils";
import type { DayOfWeek } from "./schedule-types";

export const CopyDayDialog = ({
  isCopying,
  onOpenChange,
  onSubmit,
  open,
}: {
  isCopying: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (sourceDay: DayOfWeek, targetDays: DayOfWeek[]) => void;
  open: boolean;
}) => {
  const [sourceDay, setSourceDay] = useState<DayOfWeek>("Monday");
  const [targetDays, setTargetDays] = useState<DayOfWeek[]>(["Tuesday"]);

  useEffect(() => {
    if (open) {
      setSourceDay("Monday");
      setTargetDays(["Tuesday"]);
    }
  }, [open]);

  useEffect(() => {
    setTargetDays((currentDays) =>
      currentDays.filter((day) => day !== sourceDay),
    );
  }, [sourceDay]);

  return (
    <Dialog
      description="Choose one source day and one or more target days."
      onOpenChange={onOpenChange}
      open={open}
      title="Copy schedule day"
    >
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(sourceDay, targetDays);
        }}
      >
        <label className="space-y-2 text-sm font-medium">
          Source day
          <Select
            onChange={(event) =>
              setSourceDay(event.target.value as DayOfWeek)
            }
            value={sourceDay}
          >
            {weekdays.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </Select>
        </label>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Copy to</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {weekdays
              .filter((day) => day !== sourceDay)
              .map((day) => (
                <label
                  className="flex items-center gap-3 rounded-xl border border-border bg-background p-3 text-sm"
                  key={day}
                >
                  <Checkbox
                    checked={targetDays.includes(day)}
                    onChange={(event) =>
                      setTargetDays((currentDays) =>
                        event.target.checked
                          ? [...currentDays, day]
                          : currentDays.filter((currentDay) => currentDay !== day),
                      )
                    }
                  />
                  {day}
                </label>
              ))}
          </div>
        </fieldset>

        <div className="flex justify-end gap-2">
          <Button
            disabled={isCopying}
            onClick={() => onOpenChange(false)}
            type="button"
            variant="secondary"
          >
            Cancel
          </Button>
          <Button
            disabled={isCopying || targetDays.length === 0}
            type="submit"
          >
            {isCopying ? "Copying" : "Copy schedule"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
