import { appRoutes } from "@school-scheduler/shared";
import {
  BarChart3,
  CalendarDays,
  Bell,
  BookOpen,
  ClipboardCheck,
  DoorOpen,
  FileClock,
  History,
  LayoutDashboard,
  Settings,
  Shield,
  SlidersHorizontal,
  Users,
  UserCircle,
  type LucideIcon,
} from "lucide-react";

import type { AuthRole } from "@/features/auth/auth-types";

export type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: AuthRole[];
};

export const primaryNavigation: NavigationItem[] = [
  {
    href: appRoutes.dashboard,
    icon: LayoutDashboard,
    label: "Dashboard",
    roles: ["Teacher", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.schedule,
    icon: CalendarDays,
    label: "Schedule",
    roles: ["Teacher", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.myRequests,
    icon: FileClock,
    label: "My Requests",
    roles: ["Teacher"],
  },
  {
    href: appRoutes.pendingApprovals,
    icon: ClipboardCheck,
    label: "Approvals",
    roles: ["Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.requestHistory,
    icon: History,
    label: "History",
    roles: ["Teacher", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.notifications,
    icon: Bell,
    label: "Notifications",
    roles: ["Teacher"],
  },
  {
    href: appRoutes.teachers,
    icon: Users,
    label: "Teachers",
    roles: ["Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.classes,
    icon: BookOpen,
    label: "Classes",
    roles: ["Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.rooms,
    icon: DoorOpen,
    label: "Rooms",
    roles: ["Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.subjects,
    icon: BookOpen,
    label: "Subjects",
    roles: ["Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.analytics,
    icon: BarChart3,
    label: "Analytics",
    roles: ["Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.admin,
    icon: Shield,
    label: "Admin",
    roles: ["Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.userManagement,
    icon: Users,
    label: "User Management",
    roles: ["SuperAdmin"],
  },
  {
    href: appRoutes.systemSettings,
    icon: SlidersHorizontal,
    label: "System Settings",
    roles: ["SuperAdmin"],
  },
  {
    href: appRoutes.settings,
    icon: Settings,
    label: "Settings",
    roles: ["Admin", "SuperAdmin"],
  },
];

export const getNavigationForRole = (
  role: AuthRole | null | undefined,
): NavigationItem[] =>
  role ? primaryNavigation.filter((item) => item.roles.includes(role)) : [];

export const getMobileNavigationForRole = (
  role: AuthRole | null | undefined,
): NavigationItem[] => {
  const navigation = getNavigationForRole(role);
  const preferredLabels =
    role === "Teacher"
      ? ["Dashboard", "Schedule", "My Requests"]
      : role === "SuperAdmin"
        ? ["Dashboard", "Approvals", "Analytics"]
        : ["Dashboard", "Approvals", "Schedule"];

  return [
    ...preferredLabels
      .map((label) => navigation.find((item) => item.label === label))
      .filter((item): item is NavigationItem => Boolean(item)),
    {
      label: "Profile",
      href: appRoutes.profile,
      icon: UserCircle,
      roles: ["Teacher", "Admin", "SuperAdmin"],
    },
  ];
};
