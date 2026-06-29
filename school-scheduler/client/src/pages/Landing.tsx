import { appRoutes } from "@school-scheduler/shared";
import {
  BellRing,
  Building2,
  CalendarDays,
  CheckCircle2,
  Moon,
  Smartphone,
  Users,
} from "lucide-react";
import { Link } from "react-router";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  ["Personal timetable", "Start with your own schedule before inviting anyone."],
  ["Institution collaboration", "Create an institution workspace when your team is ready."],
  ["Real-time updates", "Approvals, notifications, and timetable changes sync live."],
  ["Browser reminders", "Class reminders are structured for Push API later."],
];

const teacherReasons = [
  "Free forever for individual teachers",
  "Works on mobile and desktop",
  "Personal schedules stay separate from institution workspaces",
];

const institutionReasons = [
  "Owners and admins review teacher requests",
  "Rooms, classes, subjects, and schedules are tenant-scoped",
  "Socket.IO updates keep teams aligned",
];

export const LandingPage = () => (
  <div className="min-h-screen bg-background text-foreground">
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link className="flex items-center gap-3 text-sm font-semibold" to={appRoutes.landing}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface">
            <CalendarDays aria-hidden="true" size={18} />
          </span>
          Timetable Studio
        </Link>
        <nav className="hidden items-center gap-5 text-sm text-muted-foreground md:flex">
          <a href="#features">Features</a>
          <a href="#institutions">Institutions</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="secondary">
            <Link to={appRoutes.login}>Sign In</Link>
          </Button>
        </div>
      </div>
    </header>

    <main>
      <section className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_440px] lg:items-center">
        <div className="space-y-7">
          <Badge>Free forever for individual teachers</Badge>
          <div className="space-y-4">
            <h1 className="max-w-3xl text-balance text-4xl font-semibold tracking-normal sm:text-5xl">
              Timetables for teachers, classes, and institutions.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground">
              Start with a personal timetable, then create an institution workspace when your
              team is ready to collaborate.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link to={appRoutes.register}>Start free</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to={appRoutes.register}>Create institution</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to={appRoutes.login}>Sign In</Link>
            </Button>
          </div>
        </div>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Today</CardTitle>
            <CardDescription>Personal timetable preview</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {["Class · 08:30", "Lab session · 10:15", "Free period · 12:00", "Custom event · 13:30"].map((item) => (
              <div className="rounded-xl border border-border bg-background p-4" key={item}>
                <p className="text-sm font-medium">{item}</p>
                <p className="mt-1 text-xs text-muted-foreground">Reminder ready</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="border-t border-border" id="features">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-8 space-y-2">
            <h2 className="text-2xl font-semibold tracking-normal">Features</h2>
            <p className="text-sm leading-6 text-muted-foreground">Built for adoption from day one.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-4">
            {features.map(([title, description], index) => {
              const icons = [CalendarDays, Building2, Users, BellRing];
              const Icon = icons[index] ?? CheckCircle2;

              return (
                <Card key={title}>
                  <CardHeader>
                    <Icon aria-hidden="true" size={18} />
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-16 sm:px-6 lg:grid-cols-2" id="institutions">
        <Card>
          <CardHeader>
            <CardTitle>Why Teachers Love It</CardTitle>
            <CardDescription>Useful before an institution ever signs up.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {teacherReasons.map((reason) => (
              <p className="flex items-center gap-2 text-sm" key={reason}>
                <CheckCircle2 aria-hidden="true" size={16} />
                {reason}
              </p>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Why Institutions Love It</CardTitle>
            <CardDescription>Collaboration without losing tenant isolation.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {institutionReasons.map((reason) => (
              <p className="flex items-center gap-2 text-sm" key={reason}>
                <CheckCircle2 aria-hidden="true" size={16} />
                {reason}
              </p>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-16 sm:px-6 md:grid-cols-3">
          {[
            ["1", "Create your personal timetable"],
            ["2", "Enable browser reminders"],
            ["3", "Create an institution and invite teachers"],
          ].map(([step, title]) => (
            <Card key={step}>
              <CardHeader>
                <Badge>{step}</Badge>
                <CardTitle>{title}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" id="faq">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Can I use it alone?", "Yes. Personal timetable mode does not require an institution."],
            ["Does it work on phones?", "Yes. The app is mobile-first and installable as a PWA."],
            ["Can institutions collaborate?", "Yes. Owners invite admins and teachers into scoped workspaces."],
          ].map(([question, answer]) => (
            <Card key={question}>
              <CardHeader>
                <CardTitle>{question}</CardTitle>
                <CardDescription>{answer}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>
    </main>

    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>Timetable Studio</p>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Smartphone size={14} /> PWA ready</span>
          <span className="flex items-center gap-1"><Moon size={14} /> Dark mode</span>
        </div>
      </div>
    </footer>
  </div>
);
