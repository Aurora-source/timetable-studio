import { Bell } from "lucide-react";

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
import {
  useMarkNotificationRead,
  useNotifications,
} from "@/features/schedules/schedule-hooks";

export const NotificationsPage = () => {
  const notifications = useNotifications();
  const markRead = useMarkNotificationRead();

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-normal">Notifications</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Schedule approvals, rejections, and request activity.
        </p>
      </section>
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
          ) : notifications.data && notifications.data.length > 0 ? (
            notifications.data.map((notification) => (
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
                    onClick={() => markRead.mutate(notification.id)}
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
