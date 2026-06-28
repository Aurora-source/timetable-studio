import { zodResolver } from "@hookform/resolvers/zod";
import { appRoutes } from "@school-scheduler/shared";
import { Chrome, GraduationCap, Mail } from "lucide-react";
import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate } from "react-router";
import { z } from "zod";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/features/auth/auth-context";
import { useGoogleLogin, useLogin } from "@/features/auth/auth-hooks";
import { useGoogleIdentity } from "@/features/auth/google-identity";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  rememberMe: z.boolean(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const auth = useAuth();
  const login = useLogin();
  const googleLogin = useGoogleLogin();
  const { showToast } = useToast();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
  const handleGoogleCredential = useCallback(
    (idToken: string) => {
      googleLogin.mutate({
        idToken,
        rememberMe: form.getValues("rememberMe"),
      });
    },
    [form, googleLogin],
  );
  const googleIdentity = useGoogleIdentity({
    clientId: googleClientId,
    onCredential: handleGoogleCredential,
  });

  const onSubmit = (values: LoginFormValues): void => {
    login.mutate(values);
  };
  const isSubmitting = login.isPending || googleLogin.isPending;

  if (auth.isAuthenticated) {
    return <Navigate replace to={appRoutes.dashboard} />;
  }

  return (
    <div className="grid min-h-screen bg-background px-4 py-6 text-foreground">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between self-start">
        <Link className="text-sm font-semibold" to={appRoutes.landing}>
          School Scheduler
        </Link>
        <ThemeToggle />
      </div>

      <main className="mx-auto flex w-full max-w-md items-center">
        <Card className="w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface">
              <GraduationCap aria-hidden="true" size={22} />
            </div>
            <CardTitle>School Scheduler</CardTitle>
            <CardDescription>
              Sign in to manage schedules, approvals, and school operations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="email">
                  Email
                </label>
                <Input
                  autoComplete="email"
                  disabled={isSubmitting}
                  id="email"
                  inputMode="email"
                  placeholder="teacher@school.edu"
                  {...form.register("email")}
                />
                {form.formState.errors.email ? (
                  <p className="text-sm text-muted-foreground">
                    {form.formState.errors.email.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="password">
                  Password
                </label>
                <Input
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  id="password"
                  placeholder="Minimum 8 characters"
                  type="password"
                  {...form.register("password")}
                />
                {form.formState.errors.password ? (
                  <p className="text-sm text-muted-foreground">
                    {form.formState.errors.password.message}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-3">
                <label
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                  htmlFor="rememberMe"
                >
                  <Checkbox
                    disabled={isSubmitting}
                    id="rememberMe"
                    {...form.register("rememberMe")}
                  />
                  Remember me
                </label>
                <button
                  className="text-sm text-muted-foreground opacity-60"
                  disabled
                  type="button"
                >
                  Forgot password?
                </button>
              </div>

              <Button className="w-full" disabled={isSubmitting} type="submit">
                <Mail aria-hidden="true" size={17} />
                {login.isPending ? "Signing in" : "Continue"}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <Button
              className="w-full"
              disabled={
                googleLogin.isPending ||
                (googleIdentity.isConfigured && !googleIdentity.isReady)
              }
              onClick={() => {
                googleIdentity.prompt(() => {
                  showToast({
                    description: googleIdentity.isConfigured
                      ? "Google sign-in is unavailable right now."
                      : "Set VITE_GOOGLE_CLIENT_ID to enable Google sign-in.",
                    title: "Google sign-in unavailable",
                    variant: "warning",
                  });
                });
              }}
              type="button"
              variant="secondary"
            >
              <Chrome aria-hidden="true" size={17} />
              {googleLogin.isPending ? "Signing in" : "Continue with Google"}
            </Button>

            <p className="mt-6 text-center text-xs text-muted-foreground">
              Version {import.meta.env.VITE_APP_VERSION ?? "0.1.0"}
            </p>
            <p className="mt-3 text-center text-sm text-muted-foreground">
              New to School Scheduler?{" "}
              <Link className="font-medium text-foreground" to={appRoutes.register}>
                Create an account
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
