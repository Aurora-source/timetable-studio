import { ClipboardCheck } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ScheduleRequestRow } from "@/features/schedules/request-ui";
import { useScheduleRequests } from "@/features/schedules/schedule-hooks";

export const PendingApprovalsPage = () => {
  const requests = useScheduleRequests({ requestStatus: "Pending" });

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-normal">Pending Approvals</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Review teacher schedule requests and publish approved changes.
        </p>
      </section>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
              <ClipboardCheck aria-hidden="true" size={18} />
            </span>
            <div>
              <CardTitle>Review queue</CardTitle>
              <CardDescription>Requests update live when teachers submit changes</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {requests.isLoading ? (
            <>
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </>
          ) : requests.data && requests.data.length > 0 ? (
            requests.data.map((request) => (
              <ScheduleRequestRow key={request.id} request={request} />
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-background p-8 text-center text-sm text-muted-foreground">
              No pending approvals.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
