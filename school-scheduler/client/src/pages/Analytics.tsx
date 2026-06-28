import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useScheduleResources, useSchedules } from "@/features/schedules/schedule-hooks";

export const AnalyticsPage = () => {
  const schedules = useSchedules({ status: "Published" });
  const resources = useScheduleResources();
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const todaySchedules = schedules.data?.filter((schedule) => schedule.dayOfWeek === today) ?? [];
  const teacherCount = resources.teachers.data?.length ?? 0;
  const roomCount = resources.rooms.data?.length ?? 0;
  const freePeriods = Math.max(
    0,
    (resources.timeSlots.data?.filter((slot) => !slot.isBreak).length ?? 0) -
      todaySchedules.length,
  );
  const metrics = [
    ["Classes today", String(todaySchedules.length)],
    ["Weekly workload", `${schedules.data?.length ?? 0} periods`],
    ["Free periods", String(freePeriods)],
    ["Teachers", String(teacherCount)],
    ["Rooms", String(roomCount)],
    ["Pending approvals", "Live in Admin"],
  ];

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-normal">Analytics</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Lightweight workload, utilization, and activity signals for the active workspace.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {metrics.map(([label, value]) => (
          <Card key={label}>
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle className="text-2xl">{value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Heatmap</CardTitle>
          <CardDescription>Periods by weekday</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => {
              const count = schedules.data?.filter((schedule) => schedule.dayOfWeek === day).length ?? 0;
              const width = Math.min(100, count * 12);

              return (
                <div className="grid grid-cols-[72px_1fr] items-center gap-3" key={day}>
                  <span className="text-sm text-muted-foreground">{day.slice(0, 3)}</span>
                  <div className="h-8 rounded-lg bg-muted">
                    <div className="h-full rounded-lg bg-primary" style={{ width: `${width}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
