import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const metrics = [
  ["Teacher workload", "0 periods"],
  ["Room utilization", "0%"],
  ["Class utilization", "0 periods"],
];

export const AnalyticsPage = () => (
  <div className="space-y-6">
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-normal">Analytics</h1>
      <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
        Dashboard shell for workload, utilization, reports, and weekly heatmaps.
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
        <CardDescription>Data visualization placeholder</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3">
          {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, index) => (
            <div className="grid grid-cols-[48px_1fr] items-center gap-3" key={day}>
              <span className="text-sm text-muted-foreground">{day}</span>
              <div className="h-8 rounded-lg bg-muted">
                <div
                  className="h-full rounded-lg bg-primary"
                  style={{ width: `${(index + 2) * 12}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);
