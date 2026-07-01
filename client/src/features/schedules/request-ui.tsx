import { Link } from "react-router";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { formatClassLabel, formatTimeSlot } from "./schedule-utils";
import type { ScheduleRequestEntry, ScheduleRequestStatus } from "./schedule-types";

const statusClassName = {
  Approved: "bg-muted text-muted-foreground",
  Pending: "bg-surface text-foreground",
  Rejected: "bg-muted text-muted-foreground",
} satisfies Record<ScheduleRequestStatus, string>;

export const RequestStatusBadge = ({ status }: { status: ScheduleRequestStatus }) => (
  <Badge className={statusClassName[status]}>{status}</Badge>
);

export const getRequestTitle = (request: ScheduleRequestEntry): string =>
  request.proposedSubject?.name ??
  request.schedule?.subject.name ??
  "Schedule change";

export const getRequestMeta = (request: ScheduleRequestEntry): string => {
  const day = request.proposedDayOfWeek ?? request.schedule?.dayOfWeek ?? "Unscheduled";
  const timeSlot = request.proposedTimeSlot ?? request.schedule?.timeSlot;
  const room =
    request.proposedRoom?.roomNumber ??
    (request.proposedRoomId === null
      ? "No room"
      : request.schedule?.room?.roomNumber ?? "No room");
  const schoolClass = request.proposedClass ?? request.schedule?.class;

  return `${day} · ${timeSlot ? formatTimeSlot(timeSlot) : "No time"} · ${
    schoolClass ? formatClassLabel(schoolClass) : "No class"
  } · ${room}`;
};

export const ScheduleRequestRow = ({
  request,
}: {
  request: ScheduleRequestEntry;
}) => (
  <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0 space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-semibold">{getRequestTitle(request)}</p>
        <RequestStatusBadge status={request.requestStatus} />
      </div>
      <p className="text-sm text-muted-foreground">{getRequestMeta(request)}</p>
      <p className="line-clamp-1 text-sm text-muted-foreground">{request.reason}</p>
    </div>
    <Button asChild type="button" variant="secondary">
      <Link to={`/requests/${request.id}`}>Open</Link>
    </Button>
  </div>
);
