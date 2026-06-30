import { Link } from "react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Activity,
  BellRing,
  ClipboardCheck,
  Settings,
  Trash2,
  TriangleAlert,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import {
  getInstitutionManagementRequest,
  notifyInstitutionMembersRequest,
  removeInstitutionMemberRequest,
  updateInstitutionMemberRoleRequest,
} from "@/features/schools/school-api";
import { useSchool } from "@/features/schools/school-context";
import { ScheduleRequestRow } from "@/features/schedules/request-ui";
import {
  useAuditLogs,
  useScheduleRequests,
} from "@/features/schedules/schedule-hooks";
import { ApiClientError } from "@/lib/api";
import { queryClient } from "@/lib/query-client";

export const AdminPage = () => {
  const { activeSchoolId } = useSchool();
  const { showToast } = useToast();
  const pendingRequests = useScheduleRequests({ requestStatus: "Pending" });
  const auditLogs = useAuditLogs();
  const management = useQuery({
    enabled: Boolean(activeSchoolId),
    queryFn: () => getInstitutionManagementRequest(activeSchoolId ?? ""),
    queryKey: ["institution-management", activeSchoolId],
  });
  const refreshManagement = (): void => {
    void queryClient.invalidateQueries({
      queryKey: ["institution-management", activeSchoolId],
    });
  };
  const updateMemberRole = useMutation({
    mutationFn: updateInstitutionMemberRoleRequest,
    onError: (error) => {
      showToast({
        description:
          error instanceof ApiClientError
            ? error.message
            : "The member role could not be changed.",
        title: "Role not changed",
        variant: "warning",
      });
    },
    onSuccess: refreshManagement,
  });
  const removeMember = useMutation({
    mutationFn: removeInstitutionMemberRequest,
    onError: (error) => {
      showToast({
        description:
          error instanceof ApiClientError
            ? error.message
            : "The member could not be removed.",
        title: "Member not removed",
        variant: "warning",
      });
    },
    onSuccess: () => {
      refreshManagement();
      showToast({ title: "Member removed", variant: "success" });
    },
  });
  const notifyMembers = useMutation({
    mutationFn: notifyInstitutionMembersRequest,
    onError: (error) => {
      showToast({
        description:
          error instanceof ApiClientError
            ? error.message
            : "Members could not be notified.",
        title: "Notification not sent",
        variant: "warning",
      });
    },
    onSuccess: ({ notified }) => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      showToast({
        description: `${notified} institution members notified.`,
        title: "Timetable published",
        variant: "success",
      });
    },
  });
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
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={!activeSchoolId || notifyMembers.isPending}
            onClick={() => {
              if (activeSchoolId) {
                notifyMembers.mutate(activeSchoolId);
              }
            }}
            type="button"
          >
            <BellRing aria-hidden="true" size={16} />
            {notifyMembers.isPending ? "Notifying" : "Notify members"}
          </Button>
          <Button asChild type="button" variant="secondary">
            <Link to="/settings">
              <Settings aria-hidden="true" size={16} />
              Institution settings
            </Link>
          </Button>
        </div>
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

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
              <Users aria-hidden="true" size={18} />
            </span>
            <div>
              <CardTitle>
                {management.data?.institution.name ?? "Institution management"}
              </CardTitle>
              <CardDescription>
                Members, roles, and pending invitations
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {management.isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : management.data ? (
            <>
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  ["Members", management.data.counts.members],
                  ["Teachers", management.data.counts.teachers],
                  ["Admins", management.data.counts.admins],
                  ["Pending invites", management.data.counts.pendingInvitations],
                ].map(([label, value]) => (
                  <div
                    className="rounded-xl border border-border bg-background p-3"
                    key={label}
                  >
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="mt-1 text-xl font-semibold">{value}</p>
                  </div>
                ))}
              </div>
              <div className="divide-y divide-border rounded-xl border border-border">
                {management.data.members.map((member) => (
                  <div
                    className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between"
                    key={member.id}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {member.fullName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {member.email} · Joined{" "}
                        {new Date(member.joinedAt).toLocaleDateString()}
                      </p>
                    </div>
                    {member.role === "SchoolOwner" ? (
                      <span className="text-sm text-muted-foreground">
                        Institution Owner
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Select
                          aria-label={`Role for ${member.fullName}`}
                          disabled={updateMemberRole.isPending}
                          onChange={(event) => {
                            if (activeSchoolId) {
                              updateMemberRole.mutate({
                                membershipId: member.id,
                                role: event.target.value as
                                  | "SchoolAdmin"
                                  | "Teacher",
                                schoolId: activeSchoolId,
                              });
                            }
                          }}
                          value={member.role}
                        >
                          <option value="Teacher">Teacher</option>
                          <option value="SchoolAdmin">Institution Admin</option>
                        </Select>
                        <Button
                          aria-label={`Remove ${member.fullName}`}
                          disabled={removeMember.isPending}
                          onClick={() => {
                            if (activeSchoolId) {
                              removeMember.mutate({
                                membershipId: member.id,
                                schoolId: activeSchoolId,
                              });
                            }
                          }}
                          size="icon"
                          type="button"
                          variant="ghost"
                        >
                          <Trash2 aria-hidden="true" size={16} />
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
              Institution members could not be loaded.
            </div>
          )}
        </CardContent>
      </Card>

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
