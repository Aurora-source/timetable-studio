import { appRoutes } from "@school-scheduler/shared";
import { ArrowRight, BellRing, CalendarDays, Clock3, DoorOpen } from "lucide-react";
import { useEffect, useState } from "react";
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
import { useAuth } from "@/features/auth/auth-context";
import { useSchool } from "@/features/schools/school-context";
import {
  useSchedules,
  useTimeSlots,
} from "@/features/schedules/schedule-hooks";
import {
  formatClassLabel,
  formatTimeSlot,
} from "@/features/schedules/schedule-utils";
import {
  getCurrentSchedule,
  getNextScheduleOccurrence,
  getTodayInTimezone,
  getTomorrowInTimezone,
  getWorkspaceTimezone,
} from "@/features/schedules/schedule-time";
import {
  clearScheduledClassReminders,
  getReminderButtonLabel,
  requestBrowserNotificationPermission,
  scheduleClassReminders,
  supportsBrowserNotifications,
} from "@/features/notifications/browser-reminders";
import { loadUserSettings, saveUserSettings } from "@/features/settings/user-settings";

export const DashboardPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { activeMembership, activeSchoolId, schoolSettings } = useSchool();
  const schedules = useSchedules({ status: "Published" });
  const timeSlots = useTimeSlots();
  const [remindersEnabled, setRemindersEnabled] = useState(
    () => loadUserSettings().browserRemindersEnabled,
  );
  const timezone = getWorkspaceTimezone({
    institutionTimezone:
      schoolSettings.data?.timezone ?? activeMembership?.school.timezone,
    isPersonal: !activeSchoolId,
  });
  const now = new Date();
  const todayDate = getTodayInTimezone(timezone, now);
  const today = todayDate.weekday;
  const tomorrow = getTomorrowInTimezone(timezone, now);
  const todaysSchedules =
    schedules.data
      ?.filter((schedule) => schedule.dayOfWeek === today)
      .sort((first, second) => first.timeSlot.periodNumber - second.timeSlot.periodNumber) ?? [];
  const tomorrowSchedules =
    schedules.data
      ?.filter((schedule) => schedule.dayOfWeek === tomorrow)
      .sort((first, second) => first.timeSlot.periodNumber - second.timeSlot.periodNumber)
      .slice(0, 3) ?? [];
  const currentClass = getCurrentSchedule(
    schedules.data ?? [],
    timezone,
    now,
  )?.schedule;
  const nextOccurrence = getNextScheduleOccurrence(
    schedules.data ?? [],
    timezone,
    now,
  );
  const nextClass = nextOccurrence?.schedule;
  const nextOccurrenceDate = nextOccurrence
    ? getTodayInTimezone(timezone, new Date(nextOccurrence.startAt))
    : null;
  const nextDayLabel =
    nextOccurrenceDate &&
    nextOccurrenceDate.year === todayDate.year &&
    nextOccurrenceDate.month === todayDate.month &&
    nextOccurrenceDate.day === todayDate.day
      ? nextClass?.dayOfWeek
      : nextClass
        ? `Next ${nextClass.dayOfWeek}`
        : null;
  const freePeriodState = calculateFreePeriods(
    timeSlots.data ?? [],
    todaysSchedules,
  );
  const overviewCards = [
    {
      title: "Current class",
      description: currentClass
        ? `${currentClass.subject.name} · ${formatClassLabel(currentClass.class)}${
            currentClass.room ? ` · ${currentClass.room.roomNumber}` : ""
          }`
        : "No class is scheduled right now.",
      icon: CalendarDays,
    },
    {
      title: "Next class",
      description: nextClass
        ? `${nextDayLabel} · ${formatTimeSlot(nextClass.timeSlot)} · ${nextClass.subject.name}`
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

  const persistReminderPreference = (): void => {
    const settings = loadUserSettings();

    saveUserSettings({
      ...settings,
      browserRemindersEnabled: true,
      notificationPreferences: {
        ...settings.notificationPreferences,
        classStart: true,
        fifteenMinutes: true,
        fiveMinutes: true,
        morningSummary: true,
      },
    });
    setRemindersEnabled(true);
  };

  const disableReminders = (): void => {
    const settings = loadUserSettings();

    clearScheduledClassReminders();
    saveUserSettings({
      ...settings,
      browserRemindersEnabled: false,
    });
    setRemindersEnabled(false);
    showToast({
      title: "Reminders disabled",
      variant: "success",
    });
  };

  useEffect(() => {
    if (!remindersEnabled || !user) {
      return;
    }

    scheduleClassReminders(schedules.data ?? [], timezone, {
      schoolId: activeSchoolId,
      userId: user.id,
    });
  }, [
    activeSchoolId,
    remindersEnabled,
    schedules.data,
    timezone,
    user,
  ]);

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
            if (remindersEnabled) {
              disableReminders();
              return;
            }

            if (!supportsBrowserNotifications()) {
              persistReminderPreference();
              showToast({
                description:
                  "This browser does not support system notifications. In-app reminders are enabled.",
                title: "Reminders enabled",
                variant: "warning",
              });
              return;
            }

            const permission = await requestBrowserNotificationPermission();

            if (permission === "granted") {
              persistReminderPreference();
              showToast({
                description: "Class reminders are enabled while this app is open.",
                title: "Reminders enabled",
                variant: "success",
              });
              return;
            }

            persistReminderPreference();
            showToast({
              description:
                permission === "denied"
                  ? "Notifications are blocked in browser settings."
                  : "Allow notifications in your browser to receive class reminders.",
              title: "Reminders enabled",
              variant: "warning",
            });
          }}
          aria-pressed={remindersEnabled}
          type="button"
          variant={remindersEnabled ? "default" : "secondary"}
        >
          <BellRing aria-hidden="true" size={16} />
          {getReminderButtonLabel(remindersEnabled)}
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
                {formatTimeSlot(schedule.timeSlot)} ·{" "}
                {formatClassLabel(schedule.class)}
                {schedule.room ? ` · ${schedule.room.roomNumber}` : ""}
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
                {formatTimeSlot(schedule.timeSlot)} ·{" "}
                {formatClassLabel(schedule.class)}
                {schedule.room ? ` · ${schedule.room.roomNumber}` : ""}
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
