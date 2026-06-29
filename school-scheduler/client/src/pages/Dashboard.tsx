import { appRoutes } from "@school-scheduler/shared";
import { ArrowRight, BellRing, CalendarDays, Clock3, DoorOpen } from "lucide-react";
import { Link } from "react-router";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { calculateFreePeriods } from "@/features/schedules/free-periods";
import {
  useSchedules,
  useTimeSlots,
} from "@/features/schedules/schedule-hooks";
import { formatTimeSlot, weekdays } from "@/features/schedules/schedule-utils";
import {
  requestBrowserNotificationPermission,
  scheduleClassReminders,
  supportsBrowserNotifications,
} from "@/features/notifications/browser-reminders";
import { loadUserSettings, saveUserSettings } from "@/features/settings/user-settings";

export const DashboardPage = () => {
  const { showToast } = useToast();
  const schedules = useSchedules({ status: "Published" });
  const timeSlots = useTimeSlots();
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const tomorrow =
    weekdays[(weekdays.findIndex((weekday) => weekday === today) + 1) % weekdays.length] ?? "Monday";
  const todaysSchedules =
    schedules.data
      ?.filter((schedule) => schedule.dayOfWeek === today)
      .sort((first, second) => first.timeSlot.periodNumber - second.timeSlot.periodNumber) ?? [];
  const tomorrowSchedules =
    schedules.data
      ?.filter((schedule) => schedule.dayOfWeek === tomorrow)
      .sort((first, second) => first.timeSlot.periodNumber - second.timeSlot.periodNumber)
      .slice(0, 3) ?? [];
  const currentClass = todaysSchedules[0];
  const nextClass = todaysSchedules[1] ?? currentClass;
  const freePeriodState = calculateFreePeriods(
    timeSlots.data ?? [],
    todaysSchedules,
  );
  const overviewCards = [
    {
      title: "Current class",
      description: currentClass
        ? `${currentClass.subject.name} in ${currentClass.room.roomNumber}`
        : "No class is scheduled right now.",
      icon: CalendarDays,
    },
    {
      title: "Next class",
      description: nextClass
        ? `${formatTimeSlot(nextClass.timeSlot)} · ${nextClass.subject.name}`
        : "No upcoming class for today.",
      icon: Clock3,
    },
    {
      title: "Free periods",
      description: freePeriodState.configured
        ? `${freePeriodState.freePeriods} open ${freePeriodState.freePeriods === 1 ? "period" : "periods"} today.`
        : "No time slots configured yet.",
      icon: DoorOpen,
    },
  ];

  return (
    <div className="space-y-6">
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <Badge>Today</Badge>
        <h1 className="text-2xl font-semibold tracking-normal">Dashboard</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Your timetable overview for today, upcoming classes, and reminders.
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
            if (!supportsBrowserNotifications()) {
              showToast({
                description: "This browser does not support local timetable reminders.",
                title: "Notifications unavailable",
                variant: "warning",
              });
              return;
            }

            const permission = await requestBrowserNotificationPermission();

            if (permission === "granted") {
              const settings = loadUserSettings();
              saveUserSettings({
                ...settings,
                notificationPreferences: {
                  ...settings.notificationPreferences,
                  classStart: true,
                  fifteenMinutes: true,
                  fiveMinutes: true,
                  morningSummary: true,
                },
              });
              scheduleClassReminders(schedules.data ?? []);
              showToast({
                description: "Class reminders are enabled while this app is open.",
                title: "Notifications enabled",
                variant: "success",
              });
              return;
            }

            showToast({
              description: "Allow notifications in your browser to receive class reminders.",
              title: "Notifications not enabled",
              variant: "warning",
            });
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
            {card.title === "Free periods" && !freePeriodState.configured ? (
              <div className="space-y-3 pt-2">
                <p className="text-sm text-muted-foreground">
                  Create time slots to calculate free periods.
                </p>
                <Button asChild size="sm" variant="secondary">
                  <Link to={appRoutes.timeSlots}>Create time slots</Link>
                </Button>
              </div>
            ) : null}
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
                {formatTimeSlot(schedule.timeSlot)} · {schedule.class.name} ·{" "}
                {schedule.room.roomNumber}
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

    <Card>
      <CardHeader>
        <CardTitle>Tomorrow Preview</CardTitle>
        <CardDescription>{tomorrow} schedule highlights</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {tomorrowSchedules.length > 0 ? (
          tomorrowSchedules.map((schedule) => (
            <div className="rounded-xl border border-border bg-background p-4" key={schedule.id}>
              <p className="text-sm font-medium">{schedule.subject.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatTimeSlot(schedule.timeSlot)} · {schedule.class.name} ·{" "}
                {schedule.room.roomNumber}
              </p>
            </div>
          ))
        ) : (
          <div className="flex min-h-28 items-center justify-center rounded-xl border border-dashed border-border bg-background text-sm text-muted-foreground">
            No classes tomorrow
          </div>
        )}
      </CardContent>
    </Card>
  </div>
  );
};
