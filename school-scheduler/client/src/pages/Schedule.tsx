import { CalendarDays, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const periods = ["08:00", "09:00", "10:15", "11:15", "13:00", "14:00"];

export const SchedulePage = () => (
  <div className="space-y-6">
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-normal">Schedule</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Responsive schedule surface prepared for FullCalendar, PDF export, and real-time
          updates.
        </p>
      </div>
      <Button type="button">
        <Download aria-hidden="true" size={16} />
        Export PDF
      </Button>
    </section>

    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
            <CalendarDays aria-hidden="true" size={18} />
          </span>
          <div>
            <CardTitle>Weekly View</CardTitle>
            <CardDescription>Calendar integration placeholder</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="grid min-w-[640px] grid-cols-6 border-b border-border bg-muted text-xs font-medium text-muted-foreground">
            <div className="p-3">Time</div>
            {weekdays.map((day) => (
              <div className="border-l border-border p-3" key={day}>
                {day}
              </div>
            ))}
          </div>
          {periods.map((period) => (
            <div
              className="grid min-w-[640px] grid-cols-6 border-b border-border last:border-b-0"
              key={period}
            >
              <div className="p-3 text-xs text-muted-foreground">{period}</div>
              {weekdays.map((day) => (
                <div
                  className="min-h-16 border-l border-border p-3"
                  key={`${day}-${period}`}
                >
                  <div className="h-full rounded-lg border border-dashed border-border" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);
