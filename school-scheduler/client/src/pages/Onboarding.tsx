import { appRoutes } from "@school-scheduler/shared";
import { Building2, CalendarDays, Link2 } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useSchool } from "@/features/schools/school-context";

const choices = [
  {
    description: "Use Timetable Studio like a private calendar. No admin, no approvals.",
    href: appRoutes.schedule,
    icon: CalendarDays,
    title: "Personal Timetable",
  },
  {
    description: "Create classes, rooms, subjects, periods, and invite your team.",
    href: appRoutes.createSchool,
    icon: Building2,
    title: "Create an Institution",
  },
  {
    description: "Paste an invitation token or link from an institution owner or admin.",
    href: appRoutes.settings,
    icon: Link2,
    title: "Join an Institution",
  },
];

export const OnboardingPage = () => {
  const { setActiveSchoolId } = useSchool();

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground">Welcome</p>
        <h1 className="text-3xl font-semibold tracking-normal">How would you like to use Timetable Studio?</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          You can start with a private timetable and add institution workspaces later.
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        {choices.map((choice) => {
          const Icon = choice.icon;

          return (
            <Card key={choice.title}>
              <CardHeader>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
                  <Icon aria-hidden="true" size={18} />
                </span>
                <CardTitle>{choice.title}</CardTitle>
                <CardDescription>{choice.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  asChild
                  className="w-full"
                  onClick={() => {
                    if (choice.title === "Personal Timetable") {
                      setActiveSchoolId(null);
                    }
                  }}
                >
                  <Link to={choice.href}>Continue</Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
