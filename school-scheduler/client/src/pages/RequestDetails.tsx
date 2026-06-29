import { useState } from "react";
import { useParams } from "react-router";
import { Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/auth-context";
import { isAdminRole } from "@/features/auth/permissions";
import { useSchool } from "@/features/schools/school-context";
import {
  getRequestMeta,
  getRequestTitle,
  RequestStatusBadge,
} from "@/features/schedules/request-ui";
import {
  useApproveRequest,
  useCancelRequest,
  useRejectRequest,
  useScheduleRequest,
} from "@/features/schedules/schedule-hooks";

export const RequestDetailsPage = () => {
  const { requestId } = useParams();
  const { user } = useAuth();
  const { activeMembership, activeSchoolId } = useSchool();
  const request = useScheduleRequest(requestId ?? null);
  const approveRequest = useApproveRequest();
  const rejectRequest = useRejectRequest();
  const cancelRequest = useCancelRequest();
  const [comments, setComments] = useState("");
  const [overrideConflicts, setOverrideConflicts] = useState(false);
  const canReview =
    Boolean(activeSchoolId) &&
    (activeMembership?.role === "SchoolOwner" ||
      activeMembership?.role === "SchoolAdmin" ||
      isAdminRole(user?.role));
  const canCancel =
    user?.role === "Teacher" &&
    request.data?.requestStatus === "Pending" &&
    request.data.teacher.userId === user.id;

  if (request.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!request.data) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-background p-8 text-center text-sm text-muted-foreground">
        Request was not found.
      </div>
    );
  }

  const scheduleRequest = request.data;
  const isPending = scheduleRequest.requestStatus === "Pending";

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-normal">
            {getRequestTitle(scheduleRequest)}
          </h1>
          <RequestStatusBadge status={scheduleRequest.requestStatus} />
        </div>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          {getRequestMeta(scheduleRequest)}
        </p>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <Card>
          <CardHeader>
            <CardTitle>Request details</CardTitle>
            <CardDescription>{scheduleRequest.teacher.fullName}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-sm font-medium">Reason</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {scheduleRequest.reason}
              </p>
            </div>
            {scheduleRequest.comments ? (
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="text-sm font-medium">Review comments</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {scheduleRequest.comments}
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Review</CardTitle>
            <CardDescription>Approve or reject pending changes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              disabled={!isPending || (!canReview && !canCancel)}
              onChange={(event) => setComments(event.target.value)}
              placeholder="Optional comments"
              value={comments}
            />
            {canReview && isPending ? (
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox
                  checked={overrideConflicts}
                  disabled={!isPending}
                  onChange={(event) => setOverrideConflicts(event.target.checked)}
                />
                Override conflicts
              </label>
            ) : null}
            <div className="flex flex-col gap-2">
              {canReview && isPending ? (
                <>
                  <Button
                    disabled={!isPending || approveRequest.isPending}
                    onClick={() =>
                      approveRequest.mutate({
                        comments,
                        overrideConflicts,
                        requestId: scheduleRequest.id,
                      })
                    }
                    type="button"
                  >
                    <Check aria-hidden="true" size={16} />
                    Approve
                  </Button>
                  <Button
                    disabled={!isPending || rejectRequest.isPending}
                    onClick={() =>
                      rejectRequest.mutate({
                        comments,
                        requestId: scheduleRequest.id,
                      })
                    }
                    type="button"
                    variant="secondary"
                  >
                    <X aria-hidden="true" size={16} />
                    Reject
                  </Button>
                </>
              ) : null}
              {canCancel ? (
                <Button
                  disabled={cancelRequest.isPending}
                  onClick={() => cancelRequest.mutate(scheduleRequest.id)}
                  type="button"
                  variant="secondary"
                >
                  Cancel request
                </Button>
              ) : null}
              {!isPending ? (
                <div className="rounded-xl border border-border bg-background p-4 text-sm">
                  <p className="font-medium">
                    Request {scheduleRequest.requestStatus.toLowerCase()}
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    This review is final and no further action is available.
                  </p>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
