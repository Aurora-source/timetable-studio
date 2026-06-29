import { Building2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listPlatformSchoolsRequest } from "@/features/schools/school-api";

export const PlatformPage = () => {
  const schools = useQuery({
    queryFn: listPlatformSchoolsRequest,
    queryKey: ["platform", "schools"],
  });

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-normal">Platform</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          SaaS-level school visibility. Platform admins cannot edit school timetables.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Total schools</CardDescription>
            <CardTitle className="text-2xl">{schools.data?.length ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Active schools</CardDescription>
            <CardTitle className="text-2xl">
              {schools.data?.filter((school) => school.isActive).length ?? 0}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Reported issues</CardDescription>
            <CardTitle className="text-2xl">0</CardTitle>
          </CardHeader>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Institutions</CardTitle>
          <CardDescription>Tenant list for platform operations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {(schools.data ?? []).map((school) => (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-4" key={school.id}>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
                <Building2 aria-hidden="true" size={18} />
              </span>
              <div>
                <p className="text-sm font-medium">{school.name}</p>
                <p className="text-sm text-muted-foreground">{school.slug}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
