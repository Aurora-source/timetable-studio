import { BookOpen } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useScheduleResources } from "@/features/schedules/schedule-hooks";
import { useResourceMutations } from "@/features/schedules/schedule-hooks";
import { downloadTextFile } from "@/features/schedules/schedule-import-export";
import { formatClassLabel } from "@/features/schedules/schedule-utils";

import { ResourcePage } from "./ResourcePage";

export const ClassesPage = () => {
  const resources = useScheduleResources();
  const mutations = useResourceMutations();
  const classes = resources.classes.data ?? [];
  const [name, setName] = useState("");
  const [section, setSection] = useState("");
  const [academicYear, setAcademicYear] = useState("");

  return (
    <div className="space-y-4">
      <form
        className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-[1fr_140px_160px_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          mutations.createClass.mutate(
            { academicYear, name, section },
            {
              onSuccess: () => {
                setAcademicYear("");
                setName("");
                setSection("");
              },
            },
          );
        }}
      >
        <label className="space-y-2 text-sm font-medium">
          Class/Grade
          <Input onChange={(event) => setName(event.target.value)} placeholder="7" value={name} />
        </label>
        <label className="space-y-2 text-sm font-medium">
          Section
          <Input onChange={(event) => setSection(event.target.value)} placeholder="A (optional)" value={section} />
        </label>
        <label className="space-y-2 text-sm font-medium">
          Academic year
          <Input onChange={(event) => setAcademicYear(event.target.value)} placeholder="2026-2027" value={academicYear} />
        </label>
        <Button className="self-end" disabled={!name || !academicYear || mutations.createClass.isPending} type="submit">
          Add
        </Button>
      </form>
      <div className="flex justify-end">
        <Button
          onClick={() =>
            downloadTextFile({
              content: ["Name,Section,Academic year", ...classes.map((schoolClass) => `${schoolClass.name},${schoolClass.section},${schoolClass.academicYear}`)].join("\n"),
              fileName: "classes.csv",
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
        description="Classes and cohorts for the active workspace."
        icon={BookOpen}
        isError={resources.classes.isError}
        isLoading={resources.classes.isLoading}
        items={classes.map((schoolClass) => ({
          action: (
            <Button
              onClick={() => mutations.deleteClass.mutate(schoolClass.id)}
              size="sm"
              type="button"
              variant="ghost"
            >
              Delete
            </Button>
          ),
          description: schoolClass.section
            ? `Section ${schoolClass.section}`
            : "No section",
          id: schoolClass.id,
          meta: schoolClass.academicYear,
          title: formatClassLabel(schoolClass),
        }))}
        title="Classes"
      />
    </div>
  );
};
