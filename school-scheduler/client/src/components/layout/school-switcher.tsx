import { appRoutes } from "@school-scheduler/shared";
import { Link } from "react-router";
import { Building2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useSchool } from "@/features/schools/school-context";

export const SchoolSwitcher = () => {
  const { activeSchoolId, memberships, setActiveSchoolId } = useSchool();

  return (
    <div className="flex items-center gap-2">
      <Building2 aria-hidden="true" className="text-muted-foreground" size={16} />
      <Select
        aria-label="Workspace"
        className="h-9 w-44"
        onChange={(event) => setActiveSchoolId(event.target.value || null)}
        value={activeSchoolId ?? ""}
      >
        <option value="">Personal timetable</option>
        {memberships.map((membership) => (
          <option key={membership.id} value={membership.schoolId}>
            {membership.school.name}
          </option>
        ))}
      </Select>
      <Button asChild size="sm" type="button" variant="ghost">
        <Link to={appRoutes.createSchool}>Create</Link>
      </Button>
      <Button asChild size="sm" type="button" variant="ghost">
        <Link to={appRoutes.onboarding}>Join</Link>
      </Button>
    </div>
  );
};
