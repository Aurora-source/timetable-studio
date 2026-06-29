import { appRoutes } from "@school-scheduler/shared";
import {
  BarChart3,
  Building2,
  CalendarDays,
  Bell,
  BookOpen,
  ClipboardCheck,
  Clock3,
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
    roles: ["PersonalTeacher", "Teacher", "SchoolAdmin", "SchoolOwner", "PlatformAdmin", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.schedule,
    icon: CalendarDays,
    label: "Schedule",
    roles: ["PersonalTeacher", "Teacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.createSchool,
    icon: Building2,
    label: "Create Institution",
    roles: ["PersonalTeacher", "Teacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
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
    roles: ["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.requestHistory,
    icon: History,
    label: "History",
    roles: ["Teacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.notifications,
    icon: Bell,
    label: "Notifications",
    roles: ["PersonalTeacher", "Teacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.teachers,
    icon: Users,
    label: "Teachers",
    roles: ["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.classes,
    icon: BookOpen,
    label: "Classes",
    roles: ["PersonalTeacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.rooms,
    icon: DoorOpen,
    label: "Rooms",
    roles: ["PersonalTeacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.subjects,
    icon: BookOpen,
    label: "Subjects",
    roles: ["PersonalTeacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.timeSlots,
    icon: Clock3,
    label: "Time Slots",
    roles: ["PersonalTeacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.analytics,
    icon: BarChart3,
    label: "Analytics",
    roles: ["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.admin,
    icon: Shield,
    label: "Admin",
    roles: ["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
  },
  {
    href: appRoutes.platform,
    icon: Building2,
    label: "Platform",
    roles: ["PlatformAdmin", "SuperAdmin"],
  },
  {
    href: appRoutes.userManagement,
    icon: Users,
    label: "User Management",
    roles: ["PlatformAdmin", "SuperAdmin"],
  },
  {
    href: appRoutes.systemSettings,
    icon: SlidersHorizontal,
    label: "System Settings",
    roles: ["PlatformAdmin", "SuperAdmin"],
  },
  {
    href: appRoutes.settings,
    icon: Settings,
    label: "Settings",
    roles: ["PersonalTeacher", "Teacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"],
  },
];

export const getNavigationForRole = (
  role: AuthRole | null | undefined,
): NavigationItem[] =>
  role ? primaryNavigation.filter((item) => item.roles.includes(role)) : [];

const personalNavigationOrder = [
  "Dashboard",
  "Schedule",
  "Classes",
  "Rooms",
  "Subjects",
  "Time Slots",
  "Notifications",
  "Create Institution",
  "Settings",
];

export const getNavigationForWorkspace = ({
  activeSchoolId,
  membershipRole,
  userRole,
}: {
  activeSchoolId: string | null;
  membershipRole: AuthRole | null | undefined;
  userRole: AuthRole | null | undefined;
}): NavigationItem[] => {
  if (!activeSchoolId) {
    return personalNavigationOrder
      .map((label) => primaryNavigation.find((item) => item.label === label))
      .filter((item): item is NavigationItem => Boolean(item));
  }

  return getNavigationForRole(membershipRole ?? userRole);
};

export const getMobileNavigationForRole = (
  role: AuthRole | null | undefined,
  navigation = getNavigationForRole(role),
): NavigationItem[] => {
  const preferredLabels =
    role === "Teacher"
      ? ["Dashboard", "Schedule", "My Requests"]
      : role === "PersonalTeacher"
        ? ["Dashboard", "Schedule", "Settings"]
      : role === "SuperAdmin" || role === "PlatformAdmin"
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
      roles: ["PersonalTeacher", "Teacher", "SchoolAdmin", "SchoolOwner", "PlatformAdmin", "Admin", "SuperAdmin"],
    },
  ];
};
