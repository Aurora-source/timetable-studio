import { appRoutes } from "@school-scheduler/shared";
import { LogOut, Moon, Sun, UserCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

import { useTheme } from "@/app/theme-provider";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-context";
import { useLogout } from "@/features/auth/auth-hooks";
import { useSchool } from "@/features/schools/school-context";
import { formatWorkspaceRole } from "@/features/schools/workspace-role";

export const ProfileMenu = () => {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const { activeWorkspaceRole } = useSchool();
  const logout = useLogout();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const isDark = theme === "dark";

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <Button
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Open profile menu"
        onClick={() => setIsOpen((currentValue) => !currentValue)}
        size="icon"
        type="button"
        variant="ghost"
      >
        <UserCircle aria-hidden="true" size={20} />
      </Button>

      {isOpen ? (
        <div
          className="absolute right-0 top-12 z-50 w-64 rounded-2xl border border-border bg-surface p-2 shadow-sm"
          role="menu"
        >
          <div className="border-b border-border px-3 py-3">
            <p className="truncate text-sm font-medium">
              {user?.teacher?.fullName ?? user?.email ?? "Account"}
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {formatWorkspaceRole(activeWorkspaceRole)}
            </p>
          </div>

          <Link
            className="mt-2 flex h-10 items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
            onClick={() => setIsOpen(false)}
            role="menuitem"
            to={appRoutes.profile}
          >
            <UserCircle aria-hidden="true" size={17} />
            Profile
          </Link>

          <button
            className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            role="menuitem"
            type="button"
          >
            {isDark ? (
              <Sun aria-hidden="true" size={17} />
            ) : (
              <Moon aria-hidden="true" size={17} />
            )}
            {isDark ? "Light mode" : "Dark mode"}
          </button>

          <button
            className="flex h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
            disabled={logout.isPending}
            onClick={() => logout.mutate()}
            role="menuitem"
            type="button"
          >
            <LogOut aria-hidden="true" size={17} />
            {logout.isPending ? "Signing out" : "Logout"}
          </button>
        </div>
      ) : null}
    </div>
  );
};
