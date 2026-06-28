import { Users } from "lucide-react";

import { useScheduleResources } from "@/features/schedules/schedule-hooks";

import { ResourcePage } from "./ResourcePage";

export const TeachersPage = () => {
  const resources = useScheduleResources();
  const teachers = resources.teachers.data ?? [];

  return (
    <ResourcePage
      description="Teacher directory for the active workspace."
      icon={Users}
      isError={resources.teachers.isError}
      isLoading={resources.teachers.isLoading}
      items={teachers.map((teacher) => ({
        description: teacher.department,
        id: teacher.id,
        meta: teacher.user?.email ?? teacher.employeeCode,
        title: teacher.fullName,
      }))}
      title="Teachers"
    />
  );
};
