import { appRoutes } from "@school-scheduler/shared";
import { CalendarDays, Search } from "lucide-react";
import { Link } from "react-router";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export const LandingPage = () => (
  <div className="min-h-screen bg-background text-foreground">
    <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
      <Link
        className="flex items-center gap-3 text-sm font-semibold"
        to={appRoutes.landing}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface">
          <CalendarDays aria-hidden="true" size={18} />
        </span>
        School Scheduler
      </Link>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Button asChild variant="secondary">
          <Link to={appRoutes.login}>Sign in</Link>
        </Button>
      </div>
    </header>

    <main className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_420px] lg:items-center">
      <section className="max-w-2xl space-y-7">
        <Badge>Public timetable access</Badge>
        <div className="space-y-4">
          <h1 className="max-w-xl text-balance text-4xl font-semibold tracking-normal sm:text-5xl">
            School Timetable Management
          </h1>
          <p className="max-w-xl text-base leading-7 text-muted-foreground">
            A minimal foundation for public schedules, teacher workflows, admin review,
            and future real-time timetable generation.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link to={appRoutes.schedule}>Open schedules</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to={appRoutes.login}>Teacher login</Link>
          </Button>
        </div>
      </section>

      <Card className="overflow-hidden">
        <CardContent className="p-5">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={16}
            />
            <Input
              aria-label="Search public schedules"
              className="pl-9"
              placeholder="Search teacher or classroom"
            />
          </div>
          <div className="mt-5 space-y-3">
            {["Teacher timetable", "Class timetable", "Classroom availability"].map(
              (item) => (
                <div
                  className="flex items-center justify-between rounded-xl border border-border bg-background p-4"
                  key={item}
                >
                  <span className="text-sm font-medium">{item}</span>
                  <span className="text-xs text-muted-foreground">Ready</span>
                </div>
              ),
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  </div>
);
