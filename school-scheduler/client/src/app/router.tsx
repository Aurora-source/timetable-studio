import { appRoutes } from "@school-scheduler/shared";
import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter } from "react-router";

import { AppShell } from "@/components/layout/app-shell";
import { ProtectedRoute, RoleGuard } from "@/features/auth/auth-guards";
import { LoadingPage } from "@/pages/Loading";

const AdminPage = lazy(() => import("@/pages/Admin").then((module) => ({ default: module.AdminPage })));
const AnalyticsPage = lazy(() =>
  import("@/pages/Analytics").then((module) => ({ default: module.AnalyticsPage })),
);
const ClassesPage = lazy(() =>
  import("@/pages/Classes").then((module) => ({ default: module.ClassesPage })),
);
const CreateSchoolPage = lazy(() =>
  import("@/pages/CreateSchool").then((module) => ({ default: module.CreateSchoolPage })),
);
const DashboardPage = lazy(() =>
  import("@/pages/Dashboard").then((module) => ({ default: module.DashboardPage })),
);
const ForbiddenPage = lazy(() =>
  import("@/pages/Forbidden").then((module) => ({ default: module.ForbiddenPage })),
);
const GoogleAuthCallbackPage = lazy(() =>
  import("@/pages/GoogleAuthCallback").then((module) => ({
    default: module.GoogleAuthCallbackPage,
  })),
);
const LandingPage = lazy(() =>
  import("@/pages/Landing").then((module) => ({ default: module.LandingPage })),
);
const LoginPage = lazy(() =>
  import("@/pages/Login").then((module) => ({ default: module.LoginPage })),
);
const MyRequestsPage = lazy(() =>
  import("@/pages/MyRequests").then((module) => ({ default: module.MyRequestsPage })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/NotFound").then((module) => ({ default: module.NotFoundPage })),
);
const OnboardingPage = lazy(() =>
  import("@/pages/Onboarding").then((module) => ({ default: module.OnboardingPage })),
);
const NotificationsPage = lazy(() =>
  import("@/pages/Notifications").then((module) => ({ default: module.NotificationsPage })),
);
const PendingApprovalsPage = lazy(() =>
  import("@/pages/PendingApprovals").then((module) => ({
    default: module.PendingApprovalsPage,
  })),
);
const PlatformPage = lazy(() =>
  import("@/pages/Platform").then((module) => ({ default: module.PlatformPage })),
);
const ProfilePage = lazy(() =>
  import("@/pages/Profile").then((module) => ({ default: module.ProfilePage })),
);
const RequestDetailsPage = lazy(() =>
  import("@/pages/RequestDetails").then((module) => ({ default: module.RequestDetailsPage })),
);
const RequestHistoryPage = lazy(() =>
  import("@/pages/RequestHistory").then((module) => ({ default: module.RequestHistoryPage })),
);
const RegisterPage = lazy(() =>
  import("@/pages/Register").then((module) => ({ default: module.RegisterPage })),
);
const RoomsPage = lazy(() =>
  import("@/pages/Rooms").then((module) => ({ default: module.RoomsPage })),
);
const SchedulePage = lazy(() =>
  import("@/pages/Schedule").then((module) => ({ default: module.SchedulePage })),
);
const ServerErrorPage = lazy(() =>
  import("@/pages/ServerError").then((module) => ({ default: module.ServerErrorPage })),
);
const SessionExpiredPage = lazy(() =>
  import("@/pages/SessionExpired").then((module) => ({ default: module.SessionExpiredPage })),
);
const SettingsPage = lazy(() =>
  import("@/pages/Settings").then((module) => ({ default: module.SettingsPage })),
);
const SubjectsPage = lazy(() =>
  import("@/pages/Subjects").then((module) => ({ default: module.SubjectsPage })),
);
const SystemSettingsPage = lazy(() =>
  import("@/pages/SystemSettings").then((module) => ({ default: module.SystemSettingsPage })),
);
const TeachersPage = lazy(() =>
  import("@/pages/Teachers").then((module) => ({ default: module.TeachersPage })),
);
const TimeSlotsPage = lazy(() =>
  import("@/pages/TimeSlots").then((module) => ({ default: module.TimeSlotsPage })),
);
const UnauthorizedPage = lazy(() =>
  import("@/pages/Unauthorized").then((module) => ({ default: module.UnauthorizedPage })),
);
const UserManagementPage = lazy(() =>
  import("@/pages/UserManagement").then((module) => ({ default: module.UserManagementPage })),
);

const childPath = (path: string): string => path.replace(/^\//, "");
const withSuspense = (element: ReactNode) => (
  <Suspense fallback={<LoadingPage />}>{element}</Suspense>
);

export const router = createBrowserRouter([
  {
    path: appRoutes.landing,
    element: withSuspense(<LandingPage />),
  },
  {
    path: appRoutes.login,
    element: withSuspense(<LoginPage />),
  },
  {
    path: appRoutes.register,
    element: withSuspense(<RegisterPage />),
  },
  {
    path: appRoutes.googleCallback,
    element: withSuspense(<GoogleAuthCallbackPage />),
  },
  {
    path: appRoutes.unauthorized,
    element: withSuspense(<UnauthorizedPage />),
  },
  {
    path: appRoutes.sessionExpired,
    element: withSuspense(<SessionExpiredPage />),
  },
  {
    path: appRoutes.loading,
    element: <LoadingPage />,
  },
  {
    path: appRoutes.serverError,
    element: withSuspense(<ServerErrorPage />),
  },
  {
    element: withSuspense(
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>,
    ),
    children: [
      {
        path: childPath(appRoutes.dashboard),
        element: <DashboardPage />,
      },
      {
        path: childPath(appRoutes.onboarding),
        element: <OnboardingPage />,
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
          <RoleGuard allowedRoles={["Teacher"]}>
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
        element: (
          <RoleGuard allowedRoles={["Teacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <RequestHistoryPage />
          </RoleGuard>
        ),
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
          <RoleGuard allowedRoles={["PersonalTeacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <ClassesPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.rooms),
        element: (
          <RoleGuard allowedRoles={["PersonalTeacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <RoomsPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.subjects),
        element: (
          <RoleGuard allowedRoles={["PersonalTeacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <SubjectsPage />
          </RoleGuard>
        ),
      },
      {
        path: childPath(appRoutes.timeSlots),
        element: (
          <RoleGuard allowedRoles={["PersonalTeacher", "SchoolAdmin", "SchoolOwner", "Admin", "SuperAdmin"]}>
            <TimeSlotsPage />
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
        element: <SettingsPage />,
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
