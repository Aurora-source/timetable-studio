import { zodResolver } from "@hookform/resolvers/zod";
import { appRoutes } from "@school-scheduler/shared";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

import {
  formatClassLabel,
  formatTimeSlot,
  scheduleToFormValues,
  weekdays,
} from "./schedule-utils";
import type {
  ClassOption,
  RoomOption,
  ScheduleConflict,
  ScheduleEntry,
  ScheduleFormValues,
  SubjectOption,
  TeacherOption,
  TimeSlotOption,
} from "./schedule-types";

const scheduleFormSchema = z.object({
  classId: z.string().uuid("Select a class."),
  dayOfWeek: z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]),
  notes: z.string().max(500).default(""),
  reason: z.string().max(1000).default(""),
  roomId: z.union([z.string().uuid(), z.literal("")]),
  subjectId: z.string().uuid("Select a subject."),
  teacherId: z.string().uuid("Select a teacher."),
  timeSlotId: z.string().uuid("Select a time slot."),
});

type ScheduleDialogMode = "create" | "edit";

const emptyDefaults: ScheduleFormValues = {
  classId: "",
  dayOfWeek: "Monday",
  notes: "",
  reason: "",
  roomId: "",
  subjectId: "",
  teacherId: "",
  timeSlotId: "",
};

export const ScheduleDialog = ({
  canEdit,
  canChooseTeacher,
  canManageTimeSlots,
  classes,
  conflicts,
  defaultValues,
  isSubmitting,
  mode,
  onDelete,
  onDuplicate,
  onOpenChange,
  onSubmit,
  open,
  requiresReason,
  rooms,
  schedule,
  submitLabel,
  subjects,
  teachers,
  timeSlots,
}: {
  canEdit: boolean;
  canChooseTeacher: boolean;
  canManageTimeSlots: boolean;
  classes: ClassOption[];
  conflicts?: ScheduleConflict[];
  defaultValues?: Partial<ScheduleFormValues>;
  isSubmitting: boolean;
  mode: ScheduleDialogMode;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: ScheduleFormValues) => void;
  open: boolean;
  requiresReason?: boolean;
  rooms: RoomOption[];
  schedule: ScheduleEntry | null;
  subjects: SubjectOption[];
  teachers: TeacherOption[];
  timeSlots: TimeSlotOption[];
  submitLabel?: string;
}) => {
  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleFormSchema),
    defaultValues: emptyDefaults,
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    form.reset({
      ...emptyDefaults,
      ...defaultValues,
      ...(schedule ? scheduleToFormValues(schedule) : {}),
    });
  }, [defaultValues, form, open, schedule]);

  const fieldsDisabled = isSubmitting || !canEdit;
  const selectedTeacherId = form.watch("teacherId");

  return (
    <Dialog
      description={
        mode === "create"
          ? requiresReason
            ? "Submit a schedule request for admin review."
            : "Create a published timetable entry."
          : canEdit
            ? requiresReason
              ? "Submit schedule changes for admin review."
              : "Update this published timetable entry."
            : "You can view this entry, but your role cannot edit it."
      }
      onOpenChange={onOpenChange}
      open={open}
      title={mode === "create" ? "Create schedule" : canEdit ? "Edit schedule" : "Schedule details"}
    >
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="teacherId">
              Teacher
            </label>
            {canChooseTeacher && canEdit ? (
              <Select disabled={isSubmitting} id="teacherId" {...form.register("teacherId")}>
                <option value="">Select teacher</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.fullName}
                  </option>
                ))}
              </Select>
            ) : (
              <>
                <input type="hidden" {...form.register("teacherId")} />
                <Select disabled id="teacherId" value={selectedTeacherId}>
                  <option value="">Select teacher</option>
                  {teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.fullName}
                    </option>
                  ))}
                </Select>
              </>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="subjectId">
              Subject
            </label>
            <Select disabled={fieldsDisabled} id="subjectId" {...form.register("subjectId")}>
              <option value="">Select subject</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="classId">
              Class
            </label>
            <Select disabled={fieldsDisabled} id="classId" {...form.register("classId")}>
              <option value="">Select class</option>
              {classes.map((schoolClass) => (
                <option key={schoolClass.id} value={schoolClass.id}>
                  {formatClassLabel(schoolClass)}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="roomId">
              Room
            </label>
            <Select disabled={fieldsDisabled} id="roomId" {...form.register("roomId")}>
              <option value="">No room</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.roomNumber}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="dayOfWeek">
              Day
            </label>
            <Select disabled={fieldsDisabled} id="dayOfWeek" {...form.register("dayOfWeek")}>
              {weekdays.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="timeSlotId">
              Time slot
            </label>
            <Select
              disabled={fieldsDisabled || timeSlots.length === 0}
              id="timeSlotId"
              {...form.register("timeSlotId")}
            >
              <option value="">
                {timeSlots.length === 0 ? "No time slots configured" : "Select time slot"}
              </option>
              {timeSlots.map((timeSlot) => (
                <option key={timeSlot.id} value={timeSlot.id}>
                  {timeSlot.label} · {formatTimeSlot(timeSlot)}
                </option>
              ))}
            </Select>
            {timeSlots.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No time slots yet.{" "}
                {canManageTimeSlots ? (
                  <Link
                    className="font-medium text-primary hover:underline"
                    onClick={() => onOpenChange(false)}
                    to={appRoutes.timeSlots}
                  >
                    Create one first.
                  </Link>
                ) : (
                  "Ask an institution administrator to create one first."
                )}
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="notes">
            Notes
          </label>
          <Input
            disabled={fieldsDisabled}
            id="notes"
            placeholder="Optional"
            {...form.register("notes")}
          />
        </div>

        {requiresReason ? (
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="reason">
              Reason
            </label>
            <Input
              disabled={fieldsDisabled}
              id="reason"
              placeholder="Briefly explain the change"
              {...form.register("reason")}
            />
          </div>
        ) : null}

        {conflicts && conflicts.length > 0 ? (
          <div className="space-y-2 rounded-xl border border-border bg-muted p-4">
            <p className="text-sm font-medium">Conflicts detected</p>
            <ul className="space-y-1 text-sm leading-5 text-muted-foreground">
              {conflicts.map((conflict) => (
                <li key={`${conflict.type}-${conflict.scheduleId ?? conflict.message}`}>
                  {conflict.message}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {canEdit && Object.values(form.formState.errors).length > 0 ? (
          <p className="text-sm text-muted-foreground">
            Complete the required schedule fields before saving.
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {mode === "edit" && canEdit && onDuplicate ? (
            <Button disabled={isSubmitting} onClick={onDuplicate} type="button" variant="ghost">
              Duplicate
            </Button>
          ) : null}
          {mode === "edit" && canEdit && onDelete ? (
            <Button disabled={isSubmitting} onClick={onDelete} type="button" variant="secondary">
              Delete
            </Button>
          ) : null}
          <div className="flex flex-1 justify-end gap-2">
            <Button
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              type="button"
              variant="secondary"
            >
              {canEdit ? "Cancel" : "Close"}
            </Button>
            {canEdit ? (
              <Button disabled={isSubmitting || timeSlots.length === 0} type="submit">
                {isSubmitting ? "Saving" : (submitLabel ?? "Save schedule")}
              </Button>
            ) : null}
          </div>
        </div>
      </form>
    </Dialog>
  );
};
