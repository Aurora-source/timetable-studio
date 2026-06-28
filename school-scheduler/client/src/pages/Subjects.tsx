import { BookOpen } from "lucide-react";

import { useScheduleResources } from "@/features/schedules/schedule-hooks";

import { ResourcePage } from "./ResourcePage";

export const SubjectsPage = () => {
  const resources = useScheduleResources();
  const subjects = resources.subjects.data ?? [];

  return (
    <ResourcePage
      description="Subject catalog for the active workspace."
      icon={BookOpen}
      isError={resources.subjects.isError}
      isLoading={resources.subjects.isLoading}
      items={subjects.map((subject) => ({
        description: subject.shortCode,
        id: subject.id,
        meta: subject.color ?? "Default color",
        title: subject.name,
      }))}
      title="Subjects"
    />
  );
};
