import { useMutation, useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-context";
import {
  inAppReminderEvent,
  markInAppReminderRead,
  readInAppReminders,
} from "@/features/notifications/in-app-reminders";
import {
  useMarkNotificationRead,
  useNotifications,
} from "@/features/schedules/schedule-hooks";
import {
  acceptInvitationByIdRequest,
  listPendingInvitationsRequest,
} from "@/features/schools/school-api";
import { useSchool } from "@/features/schools/school-context";
import { getInvitationAcceptErrorMessage } from "@/features/schools/invitation-utils";
import { queryClient } from "@/lib/query-client";

export const NotificationsPage = () => {
  const { user } = useAuth();
  const { activeSchoolId } = useSchool();
  const { showToast } = useToast();
  const notifications = useNotifications();
  const markRead = useMarkNotificationRead();
  const [localReminders, setLocalReminders] = useState(() =>
    user ? readInAppReminders(user.id) : [],
  );
  const pendingInvitations = useQuery({
    queryFn: listPendingInvitationsRequest,
    queryKey: ["pending-invitations"],
  });
  const acceptInvitation = useMutation({
    mutationFn: acceptInvitationByIdRequest,
    onError: (error) => {
      showToast({
        description: getInvitationAcceptErrorMessage(error),
        title: "Invitation not accepted",
        variant: "warning",
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pending-invitations"] });
      void queryClient.invalidateQueries({ queryKey: ["schools"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      showToast({
        title: "Invitation accepted",
        variant: "success",
      });
    },
  });
  useEffect(() => {
    const refreshReminders = (): void => {
      setLocalReminders(user ? readInAppReminders(user.id) : []);
    };

    refreshReminders();
    window.addEventListener(inAppReminderEvent, refreshReminders);

    return () => {
      window.removeEventListener(inAppReminderEvent, refreshReminders);
    };
  }, [user]);

  const visibleNotifications = useMemo(
    () =>
      [
        ...(notifications.data?.filter(
          (notification) => activeSchoolId || notification.type !== "Request",
        ) ?? []),
        ...localReminders.filter(
          (reminder) => reminder.schoolId === activeSchoolId,
        ),
      ].sort(
        (first, second) =>
          new Date(second.createdAt).getTime() -
          new Date(first.createdAt).getTime(),
      ),
    [activeSchoolId, localReminders, notifications.data],
  );
  const localReminderIds = useMemo(
    () => new Set(localReminders.map((reminder) => reminder.id)),
    [localReminders],
  );

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-normal">Notifications</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Class reminders, timetable updates, and shared workspace activity.
        </p>
      </section>
      {pendingInvitations.data && pendingInvitations.data.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Pending institution invitations</CardTitle>
            <CardDescription>
              Invitations sent to your account email.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingInvitations.data.map((invitation) => (
              <div
                className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                key={invitation.id}
              >
                <div>
                  <p className="text-sm font-semibold">
                    {invitation.school.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Join as {invitation.role === "SchoolAdmin" ? "institution admin" : "teacher"}
                  </p>
                </div>
                <Button
                  disabled={acceptInvitation.isPending}
                  onClick={() => acceptInvitation.mutate(invitation.id)}
                  type="button"
                >
                  Accept
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
              <Bell aria-hidden="true" size={18} />
            </span>
            <div>
              <CardTitle>Notification center</CardTitle>
              <CardDescription>Updates arrive automatically while you are signed in</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {notifications.isLoading ? (
            <>
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </>
          ) : visibleNotifications.length > 0 ? (
            visibleNotifications.map((notification) => (
              <div
                className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                key={notification.id}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold">{notification.title}</p>
                    {!notification.isRead ? <Badge>Unread</Badge> : null}
                  </div>
                  <p className="text-sm text-muted-foreground">{notification.message}</p>
                </div>
                {!notification.isRead ? (
                  <Button
                    disabled={markRead.isPending}
                    onClick={() => {
                      if (user && localReminderIds.has(notification.id)) {
                        markInAppReminderRead(user.id, notification.id);
                        setLocalReminders(readInAppReminders(user.id));
                        return;
                      }

                      markRead.mutate(notification.id);
                    }}
                    type="button"
                    variant="secondary"
                  >
                    Mark read
                  </Button>
                ) : null}
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-background p-8 text-center text-sm text-muted-foreground">
              No notifications.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
