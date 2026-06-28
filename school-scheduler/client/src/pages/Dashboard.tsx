import { appRoutes } from "@school-scheduler/shared";
import { ArrowRight, BellRing, CalendarDays, Clock3, DoorOpen } from "lucide-react";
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
import { useSchedules } from "@/features/schedules/schedule-hooks";
import {
  requestBrowserNotificationPermission,
  scheduleClassReminders,
} from "@/features/notifications/browser-reminders";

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

export const DashboardPage = () => {
  const schedules = useSchedules({ status: "Published" });
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const todaysSchedules =
    schedules.data?.filter((schedule) => schedule.dayOfWeek === today) ?? [];

  return (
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
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button asChild>
          <Link to={appRoutes.schedule}>
            View schedule
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </Button>
        <Button
          onClick={async () => {
            const permission = await requestBrowserNotificationPermission();

            if (permission === "granted") {
              scheduleClassReminders(schedules.data ?? []);
            }
          }}
          type="button"
          variant="secondary"
        >
          <BellRing aria-hidden="true" size={16} />
          Enable reminders
        </Button>
      </div>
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
        <CardTitle>Today's Timeline</CardTitle>
        <CardDescription>Upcoming classes and free periods</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {todaysSchedules.length > 0 ? (
          todaysSchedules.map((schedule) => (
            <div className="rounded-xl border border-border bg-background p-4" key={schedule.id}>
              <p className="text-sm font-medium">{schedule.subject.name}</p>
              <p className="text-sm text-muted-foreground">
                {schedule.class.name} · {schedule.room.roomNumber}
              </p>
            </div>
          ))
        ) : (
          <div className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-border bg-background text-sm text-muted-foreground">
            No classes today
          </div>
        )}
      </CardContent>
    </Card>
  </div>
  );
};
