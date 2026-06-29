import { NavLink } from "react-router";

import { useAuth } from "@/features/auth/auth-context";
import { useSchool } from "@/features/schools/school-context";
import { cn } from "@/lib/utils";

import {
  getMobileNavigationForRole,
  getNavigationForWorkspace,
} from "./navigation";

export const BottomNavigation = () => {
  const { user } = useAuth();
  const { activeMembership, activeSchoolId } = useSchool();
  const workspaceNavigation = getNavigationForWorkspace({
    activeSchoolId,
    membershipRole: activeMembership?.role,
    userRole: user?.role,
  });
  const navigation = getMobileNavigationForRole(user?.role, workspaceNavigation);

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-2 py-2 backdrop-blur lg:hidden"
    >
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${navigation.length}, minmax(0, 1fr))` }}
      >
        {navigation.map((item) => (
          <NavLink
            className={({ isActive }) =>
              cn(
                "flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground",
                isActive && "bg-muted text-foreground",
              )
            }
            key={item.href}
            to={item.href}
          >
            <item.icon aria-hidden="true" size={17} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
