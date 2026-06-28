import { Bell } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const NotificationsPage = () => (
  <div className="space-y-6">
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-normal">Notifications</h1>
      <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
        Authentication-aware notification surface for future schedule updates and
        approvals.
      </p>
    </section>
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
            <Bell aria-hidden="true" size={18} />
          </span>
          <div>
            <CardTitle>No notifications</CardTitle>
            <CardDescription>Real-time notifications will appear here.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="min-h-28 rounded-xl border border-dashed border-border bg-background" />
      </CardContent>
    </Card>
  </div>
);
