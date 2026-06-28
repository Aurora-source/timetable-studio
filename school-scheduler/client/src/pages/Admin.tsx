import { Link } from "react-router";
import { Activity, ClipboardCheck, Settings, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ScheduleRequestRow } from "@/features/schedules/request-ui";
import {
  useAuditLogs,
  useScheduleRequests,
} from "@/features/schedules/schedule-hooks";

export const AdminPage = () => {
  const pendingRequests = useScheduleRequests({ requestStatus: "Pending" });
  const auditLogs = useAuditLogs();
  const today = new Date().toDateString();
  const todayChanges =
    auditLogs.data?.filter(
      (log) => new Date(log.timestamp).toDateString() === today,
    ).length ?? 0;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-normal">Admin</h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Review schedule requests, monitor conflicts, and track recent activity.
          </p>
        </div>
        <Button asChild type="button">
          <Link to="/settings">
            <Settings aria-hidden="true" size={16} />
            School settings
          </Link>
        </Button>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Pending Requests</CardTitle>
            <CardDescription>Teacher changes waiting for review</CardDescription>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">
            {pendingRequests.data?.length ?? 0}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Today's Conflicts</CardTitle>
            <CardDescription>Conflicts detected during review</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-2 text-3xl font-semibold">
            <TriangleAlert aria-hidden="true" size={22} />
            0
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Today's Changes</CardTitle>
            <CardDescription>Approval workflow audit entries</CardDescription>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">{todayChanges}</CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_22rem]">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
                <ClipboardCheck aria-hidden="true" size={18} />
              </span>
              <div>
                <CardTitle>Quick Approvals</CardTitle>
                <CardDescription>Newest pending requests</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingRequests.isLoading ? (
              <Skeleton className="h-20 w-full" />
            ) : pendingRequests.data && pendingRequests.data.length > 0 ? (
              pendingRequests.data
                .slice(0, 5)
                .map((request) => (
                  <ScheduleRequestRow key={request.id} request={request} />
                ))
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-background p-8 text-center text-sm text-muted-foreground">
                No pending requests.
              </div>
            )}
            <Button asChild type="button" variant="secondary">
              <Link to="/approvals">Open approvals</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
                <Activity aria-hidden="true" size={18} />
              </span>
              <div>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest audit entries</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {auditLogs.isLoading ? (
              <Skeleton className="h-20 w-full" />
            ) : auditLogs.data && auditLogs.data.length > 0 ? (
              auditLogs.data.slice(0, 6).map((log) => (
                <div className="rounded-xl border border-border bg-background p-3" key={log.id}>
                  <p className="text-sm font-medium">{log.action}</p>
                  <p className="text-xs text-muted-foreground">
                    {log.entity} · {log.actor?.email ?? "Unknown"}
                  </p>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
                No recent activity.
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
};
