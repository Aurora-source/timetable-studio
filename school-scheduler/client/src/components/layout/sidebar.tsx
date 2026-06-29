import { appRoutes } from "@school-scheduler/shared";
import { GraduationCap } from "lucide-react";
import { Link, NavLink } from "react-router";

import { useAuth } from "@/features/auth/auth-context";
import { useSchool } from "@/features/schools/school-context";
import { cn } from "@/lib/utils";

import { getNavigationForWorkspace } from "./navigation";

export const Sidebar = () => {
  const { user } = useAuth();
  const { activeMembership, activeSchoolId } = useSchool();
  const navigation = getNavigationForWorkspace({
    activeSchoolId,
    membershipRole: activeMembership?.role,
    userRole: user?.role,
  });

  return (
    <aside className="hidden min-h-screen w-64 shrink-0 border-r border-border bg-background px-4 py-5 lg:block">
      <Link
        className="mb-8 flex items-center gap-3 rounded-xl px-2 text-sm font-semibold"
        to={appRoutes.dashboard}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface">
          <GraduationCap aria-hidden="true" size={18} />
        </span>
        School Scheduler
      </Link>

      <nav aria-label="Primary navigation" className="space-y-1">
        {navigation.map((item) => (
          <NavLink
            className={({ isActive }) =>
              cn(
                "flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground",
                isActive && "bg-muted text-foreground",
              )
            }
            key={item.href}
            to={item.href}
          >
            <item.icon aria-hidden="true" size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};
