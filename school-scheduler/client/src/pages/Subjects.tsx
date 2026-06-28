import { BookOpen } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useScheduleResources } from "@/features/schedules/schedule-hooks";
import { useResourceMutations } from "@/features/schedules/schedule-hooks";
import { downloadTextFile } from "@/features/schedules/schedule-import-export";

import { ResourcePage } from "./ResourcePage";

export const SubjectsPage = () => {
  const resources = useScheduleResources();
  const mutations = useResourceMutations();
  const subjects = resources.subjects.data ?? [];
  const [name, setName] = useState("");
  const [shortCode, setShortCode] = useState("");

  return (
    <div className="space-y-4">
      <form
        className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-[1fr_160px_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          mutations.createSubject.mutate(
            { color: null, name, shortCode },
            {
              onSuccess: () => {
                setName("");
                setShortCode("");
              },
            },
          );
        }}
      >
        <Input onChange={(event) => setName(event.target.value)} placeholder="Subject name" value={name} />
        <Input onChange={(event) => setShortCode(event.target.value)} placeholder="Code" value={shortCode} />
        <Button disabled={!name || !shortCode || mutations.createSubject.isPending} type="submit">
          Add
        </Button>
      </form>
      <div className="flex justify-end">
        <Button
          onClick={() =>
            downloadTextFile({
              content: ["Name,Code,Color", ...subjects.map((subject) => `${subject.name},${subject.shortCode},${subject.color ?? ""}`)].join("\n"),
              fileName: "subjects.csv",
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
        description="Subject catalog for the active workspace."
        icon={BookOpen}
        isError={resources.subjects.isError}
        isLoading={resources.subjects.isLoading}
        items={subjects.map((subject) => ({
          action: (
            <Button
              onClick={() => mutations.deleteSubject.mutate(subject.id)}
              size="sm"
              type="button"
              variant="ghost"
            >
              Delete
            </Button>
          ),
          description: subject.shortCode,
          id: subject.id,
          meta: subject.color ?? "Default color",
          title: subject.name,
        }))}
        title="Subjects"
      />
    </div>
  );
};
