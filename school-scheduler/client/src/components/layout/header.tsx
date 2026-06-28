import { Bell, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { ProfileMenu } from "./profile-menu";

export const Header = () => (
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
        <p className="truncate text-sm font-semibold">School Scheduler</p>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <Button aria-label="Notifications" size="icon" type="button" variant="ghost">
          <Bell aria-hidden="true" size={18} />
        </Button>
        <ProfileMenu />
      </div>
    </div>
  </header>
);
