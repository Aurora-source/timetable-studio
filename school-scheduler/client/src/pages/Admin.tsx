import { Wand2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const adminAreas = [
  "Teachers",
  "Classrooms",
  "Subjects",
  "Classes",
  "Approvals",
  "Reports",
];

export const AdminPage = () => (
  <div className="space-y-6">
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-normal">Admin</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Management surfaces are scaffolded for future CRUD, approvals, conflict
          overrides, and timetable generation.
        </p>
      </div>
      <Button type="button">
        <Wand2 aria-hidden="true" size={16} />
        Generate timetable
      </Button>
    </section>

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {adminAreas.map((area) => (
        <Card key={area}>
          <CardHeader>
            <CardTitle>{area}</CardTitle>
            <CardDescription>{area} module placeholder</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-16 rounded-xl border border-dashed border-border bg-background" />
          </CardContent>
        </Card>
      ))}
    </section>
  </div>
);
