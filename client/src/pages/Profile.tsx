import { Mail, Shield, UserCircle } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/auth-context";
import { useCurrentUser } from "@/features/auth/auth-hooks";
import { useSchool } from "@/features/schools/school-context";
import { formatWorkspaceRole } from "@/features/schools/workspace-role";

export const ProfilePage = () => {
  const auth = useAuth();
  const currentUser = useCurrentUser();
  const { activeWorkspaceRole } = useSchool();
  const user = currentUser.data ?? auth.user;

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-normal">Profile</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Account identity and role information for the current session.
        </p>
      </section>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-muted">
              <UserCircle aria-hidden="true" size={28} />
            </span>
            <div className="min-w-0">
              {currentUser.isLoading && !user ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-52" />
                </div>
              ) : (
                <>
                  <CardTitle>{user?.teacher?.fullName ?? user?.email}</CardTitle>
                  <CardDescription>
                    {user?.teacher?.department ?? "Account"}
                  </CardDescription>
                </>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                <Mail aria-hidden="true" size={16} />
                Email
              </div>
              <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                <Shield aria-hidden="true" size={16} />
                Role
              </div>
              <p className="text-sm text-muted-foreground">
                {formatWorkspaceRole(activeWorkspaceRole)}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-sm font-medium">Status</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {user?.isActive ? "Active" : "Inactive"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
