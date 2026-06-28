import { BookOpen } from "lucide-react";

import { useScheduleResources } from "@/features/schedules/schedule-hooks";

import { ResourcePage } from "./ResourcePage";

export const ClassesPage = () => {
  const resources = useScheduleResources();
  const classes = resources.classes.data ?? [];

  return (
    <ResourcePage
      description="Classes and sections for the active workspace."
      icon={BookOpen}
      isError={resources.classes.isError}
      isLoading={resources.classes.isLoading}
      items={classes.map((schoolClass) => ({
        description: `Section ${schoolClass.section}`,
        id: schoolClass.id,
        meta: schoolClass.academicYear,
        title: schoolClass.name,
      }))}
      title="Classes"
    />
  );
};
