import { appRoutes } from "@school-scheduler/shared";
import { createBrowserRouter } from "react-router";

import { AppShell } from "@/components/layout/app-shell";
import { ProtectedRoute, RoleGuard } from "@/features/auth/auth-guards";
import { AdminPage } from "@/pages/Admin";
import { AnalyticsPage } from "@/pages/Analytics";
import { ClassesPage } from "@/pages/Classes";
import { CreateSchoolPage } from "@/pages/CreateSchool";
import { DashboardPage } from "@/pages/Dashboard";
import { ForbiddenPage } from "@/pages/Forbidden";
import { LandingPage } from "@/pages/Landing";
import { LoginPage } from "@/pages/Login";
import { LoadingPage } from "@/pages/Loading";
import { MyRequestsPage } from "@/pages/MyRequests";
import { NotFoundPage } from "@/pages/NotFound";
import { NotificationsPage } from "@/pages/Notifications";
import { PendingApprovalsPage } from "@/pages/PendingApprovals";
import { PlatformPage } from "@/pages/Platform";
import { ProfilePage } from "@/pages/Profile";
import { RequestDetailsPage } from "@/pages/RequestDetails";
import { RequestHistoryPage } from "@/pages/RequestHistory";
import { RoomsPage } from "@/pages/Rooms";
import { SchedulePage } from "@/pages/Schedule";
import { ServerErrorPage } from "@/pages/ServerError";
import { SessionExpiredPage } from "@/pages/SessionExpired";
import { SettingsPage } from "@/pages/Settings";
import { SubjectsPage } from "@/pages/Subjects";
import { SystemSettingsPage } from "@/pages/SystemSettings";
import { TeachersPage } from "@/pages/Teachers";
import { UnauthorizedPage } from "@/pages/Unauthorized";
import { UserManagementPage } from "@/pages/UserManagement";

const childPath = (path: string): string => path.replace(/^\//, "");

export const router = createBrowserRouter([
  {
    path: appRoutes.landing,
    element: <LandingPage />,
  },
  {
    path: appRoutes.login,
    element: <LoginPage />,
  },
  {
    path: appRoutes.unauthorized,
    element: <UnauthorizedPage />,
  },
  {
    path: appRoutes.sessionExpired,
    element: <SessionExpiredPage />,
  },
  {
    path: appRoutes.loading,
    element: <LoadingPage />,
  },
  {
    path: appRoutes.serverError,
    element: <ServerErrorPage />,
  },
  {
    element: (
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      {
        path: childPath(appRoutes.dashboard),
        element: <DashboardPage />,
      },
      {
        path: childPath(appRoutes.schedule),
        element: <SchedulePage />,
      },
      {
        path: childPath(appRoutes.createSchool),
        element: <CreateSchoolPage />,
      },
      {
        path: childPath(appRoutes.notifications),
        element: <NotificationsPage />,
      },
      {
        path: childPath(appRoutes.myRequests),
        element: (
          <RoleGuard allowedRoles={["PersonalTeacher", "Teacher"]}>
            <MyRequestsPage />
          </RoleGuard>
        ),
      },
      {
        path: "requests/:requestId",
        element: <RequestDetailsPage />,
      },
      {
        path: childPath(appRoutes.requestHistory),
        element: <RequestHistoryPage />,
      },
      {
        path: childPath(appRoutes.pendingApprovals),
        element: (
          <RoleGuard allowedRoles={["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <PendingApprovalsPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.teachers),
        element: (
          <RoleGuard allowedRoles={["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <TeachersPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.classes),
        element: (
          <RoleGuard allowedRoles={["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <ClassesPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.rooms),
        element: (
          <RoleGuard allowedRoles={["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <RoomsPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.subjects),
        element: (
          <RoleGuard allowedRoles={["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <SubjectsPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.analytics),
        element: (
          <RoleGuard allowedRoles={["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <AnalyticsPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.admin),
        element: (
          <RoleGuard allowedRoles={["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <AdminPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.userManagement),
        element: (
          <RoleGuard allowedRoles={["PlatformAdmin", "SuperAdmin"]}>
            <UserManagementPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.platform),
        element: (
          <RoleGuard allowedRoles={["PlatformAdmin", "SuperAdmin"]}>
            <PlatformPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.systemSettings),
        element: (
          <RoleGuard allowedRoles={["PlatformAdmin", "SuperAdmin"]}>
            <SystemSettingsPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.settings),
        element: (
          <RoleGuard allowedRoles={["SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <SettingsPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.profile),
        element: <ProfilePage />,
      },
      {
        path: childPath(appRoutes.forbidden),
        element: <ForbiddenPage />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
