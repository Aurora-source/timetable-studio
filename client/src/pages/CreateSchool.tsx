import { appRoutes } from "@school-scheduler/shared";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useSchool } from "@/features/schools/school-context";
import {
  getSchoolCreateErrorMessage,
  submitSchoolCreation,
} from "@/features/schools/school-creation";
import type { SchoolFormValues } from "@/features/schools/school-types";

const schoolFormSchema = z.object({
  academicYear: z.string().min(1),
  country: z.string().default(""),
  logo: z.string().default(""),
  name: z.string().min(1),
  requireApprovalForTeacherEdits: z.boolean(),
  timezone: z.string().min(1),
  workingDays: z.array(z.string()).min(1),
});

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export const CreateSchoolPage = () => {
  const { createSchool } = useSchool();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const form = useForm<SchoolFormValues>({
    defaultValues: {
      academicYear: "2026-2027",
      country: "",
      logo: "",
      name: "",
      requireApprovalForTeacherEdits: true,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      workingDays: weekdays,
    },
    resolver: zodResolver(schoolFormSchema),
  });
  const selectedDays = form.watch("workingDays");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-normal">Create Institution</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Set up a shared institution workspace when your personal timetable is ready for collaboration.
        </p>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Institution details</CardTitle>
          <CardDescription>You will become the institution owner.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={form.handleSubmit(
              async (values) => {
                try {
                  await submitSchoolCreation({
                    createSchool: createSchool.mutateAsync,
                    onSuccess: () => {
                      form.reset();
                      navigate(`${appRoutes.settings}?newSchool=1`);
                    },
                    values,
                  });
                } catch {
                  // The mutation keeps the form intact and surfaces the error below and by toast.
                }
              },
              () => {
                showToast({
                  description: "Complete the required institution details and try again.",
                  title: "Institution details are incomplete",
                  variant: "warning",
                });
              },
            )}
          >
            <Input placeholder="Institution name" {...form.register("name")} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input placeholder="Country" {...form.register("country")} />
              <Input placeholder="Timezone" {...form.register("timezone")} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input placeholder="Academic year" {...form.register("academicYear")} />
              <Input placeholder="Logo URL" {...form.register("logo")} />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Working days</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {weekdays.map((day) => (
                  <label className="flex items-center gap-2 text-sm" key={day}>
                    <Checkbox
                      checked={selectedDays.includes(day)}
                      onChange={(event) => {
                        const nextDays = event.target.checked
                          ? [...selectedDays, day]
                          : selectedDays.filter((item) => item !== day);

                        form.setValue("workingDays", nextDays, { shouldValidate: true });
                      }}
                    />
                    {day}
                  </label>
                ))}
              </div>
            </div>
            <label className="flex items-start gap-3 rounded-xl border border-border bg-background p-4 text-sm">
              <Checkbox {...form.register("requireApprovalForTeacherEdits")} />
              <span>
                <span className="block font-medium">Require approval for teacher edits</span>
                <span className="mt-1 block text-muted-foreground">
                  Turn this off if teachers should publish timetable changes directly.
                </span>
              </span>
            </label>
            <Button disabled={createSchool.isPending} type="submit">
              {createSchool.isPending ? "Creating" : "Create institution"}
            </Button>
            {createSchool.error ? (
              <p className="text-sm text-red-500" role="alert">
                {getSchoolCreateErrorMessage(createSchool.error)}
              </p>
            ) : null}
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
