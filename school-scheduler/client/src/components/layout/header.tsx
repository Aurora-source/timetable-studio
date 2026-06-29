import { Bell, Search } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNotifications } from "@/features/schedules/schedule-hooks";

import { ProfileMenu } from "./profile-menu";
import { SchoolSwitcher } from "./school-switcher";

export const Header = () => {
  const notifications = useNotifications();
  const unreadCount =
    notifications.data?.filter((notification) => !notification.isRead).length ?? 0;

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="relative hidden w-full max-w-md sm:block">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={16}
          />
          <Input
            aria-label="Search"
            className="pl-9"
            placeholder="Search teachers, rooms"
          />
        </div>

        <div className="min-w-0 flex-1 sm:hidden">
          <p className="truncate text-sm font-semibold">Timetable Studio</p>
        </div>

        <div className="ml-auto flex items-center gap-1">
          <div className="hidden md:block">
            <SchoolSwitcher />
          </div>
          <Button aria-label="Notifications" asChild size="icon" type="button" variant="ghost">
            <Link className="relative" to="/notifications">
              <Bell aria-hidden="true" size={18} />
              {unreadCount > 0 ? (
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-primary" />
              ) : null}
            </Link>
          </Button>
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
};
