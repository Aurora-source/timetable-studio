import { appRoutes } from "@school-scheduler/shared";
import { ArrowRight, CalendarDays, Clock3, DoorOpen } from "lucide-react";
import { Link } from "react-router";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const overviewCards = [
  {
    title: "Today",
    description: "No live timetable data yet.",
    icon: CalendarDays,
  },
  {
    title: "Pending Requests",
    description: "Teacher edit flow will appear here.",
    icon: Clock3,
  },
  {
    title: "Rooms",
    description: "Availability dashboard is scaffolded.",
    icon: DoorOpen,
  },
];

export const DashboardPage = () => (
  <div className="space-y-6">
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <Badge>Foundation</Badge>
        <h1 className="text-2xl font-semibold tracking-normal">Dashboard</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Empty operational dashboard ready for schedule, approval, notification, and
          analytics modules.
        </p>
      </div>
      <Button asChild>
        <Link to={appRoutes.schedule}>
          View schedule
          <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </Button>
    </section>

    <section className="grid gap-4 md:grid-cols-3">
      {overviewCards.map((card) => (
        <Card key={card.title}>
          <CardHeader>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
              <card.icon aria-hidden="true" size={18} />
            </div>
            <CardTitle>{card.title}</CardTitle>
            <CardDescription>{card.description}</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </section>

    <Card>
      <CardHeader>
        <CardTitle>Live Activity</CardTitle>
        <CardDescription>
          Socket.IO is initialized on the API. Activity events will be added with feature
          implementation.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-border bg-background text-sm text-muted-foreground">
          No activity yet
        </div>
      </CardContent>
    </Card>
  </div>
);
