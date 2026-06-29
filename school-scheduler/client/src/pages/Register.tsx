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
import { useGoogleRegister, useRegister } from "@/features/auth/auth-hooks";
import { useGoogleIdentity } from "@/features/auth/google-identity";

const registerSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  fullName: z.string().min(1, "Enter your name."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  rememberMe: z.boolean(),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage = () => {
  const auth = useAuth();
  const register = useRegister();
  const googleRegister = useGoogleRegister();
  const { showToast } = useToast();
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      fullName: "",
      password: "",
      rememberMe: true,
    },
  });
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
  const handleGoogleCredential = useCallback(
    (idToken: string) => {
      googleRegister.mutate({
        idToken,
        rememberMe: form.getValues("rememberMe"),
      });
    },
    [form, googleRegister],
  );
  const googleIdentity = useGoogleIdentity({
    clientId: googleClientId,
    onCredential: handleGoogleCredential,
  });
  const isSubmitting = register.isPending || googleRegister.isPending;

  if (auth.isAuthenticated) {
    return <Navigate replace to={appRoutes.onboarding} />;
  }

  return (
    <div className="grid min-h-screen bg-background px-4 py-6 text-foreground">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between self-start">
        <Link className="text-sm font-semibold" to={appRoutes.landing}>
          Timetable Studio
        </Link>
        <ThemeToggle />
      </div>

      <main className="mx-auto flex w-full max-w-md items-center">
        <Card className="w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface">
              <GraduationCap aria-hidden="true" size={22} />
            </div>
            <CardTitle>Create your account</CardTitle>
            <CardDescription>
              Start personally, then create or join an institution when you are ready.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={form.handleSubmit((values) => register.mutate(values))}>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="fullName">
                  Name
                </label>
                <Input disabled={isSubmitting} id="fullName" {...form.register("fullName")} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="email">
                  Email
                </label>
                <Input
                  autoComplete="email"
                  disabled={isSubmitting}
                  id="email"
                  inputMode="email"
                  {...form.register("email")}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="password">
                  Password
                </label>
                <Input
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  id="password"
                  type="password"
                  {...form.register("password")}
                />
              </div>
              {Object.values(form.formState.errors).length > 0 ? (
                <p className="text-sm text-muted-foreground">
                  Complete the required account fields before continuing.
                </p>
              ) : null}
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox disabled={isSubmitting} {...form.register("rememberMe")} />
                Remember me
              </label>
              <Button className="w-full" disabled={isSubmitting} type="submit">
                <Mail aria-hidden="true" size={17} />
                {register.isPending ? "Creating account" : "Create account"}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <Button
              className="w-full"
              disabled={googleRegister.isPending || (googleIdentity.isConfigured && !googleIdentity.isReady)}
              onClick={() => {
                googleIdentity.prompt(() => {
                  showToast({
                    description: googleIdentity.isConfigured
                      ? "Google registration is unavailable right now."
                      : "Set VITE_GOOGLE_CLIENT_ID to enable Google registration.",
                    title: "Google unavailable",
                    variant: "warning",
                  });
                });
              }}
              type="button"
              variant="secondary"
            >
              <Chrome aria-hidden="true" size={17} />
              {googleRegister.isPending ? "Creating account" : "Continue with Google"}
            </Button>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link className="font-medium text-foreground" to={appRoutes.login}>
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
