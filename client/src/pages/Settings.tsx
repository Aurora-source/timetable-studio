import { appRoutes } from "@school-scheduler/shared";
import { useMutation } from "@tanstack/react-query";
import { Bell, CalendarDays, Copy, Mail, Palette, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { useTheme } from "@/app/theme-provider";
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
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { ApiClientError } from "@/lib/api";
import { createInvitationRequest } from "@/features/schools/school-api";
import { useSchool } from "@/features/schools/school-context";
import { copyInvitationLink } from "@/features/schools/invitation-utils";
import type { InvitationFormValues } from "@/features/schools/school-types";
import {
  accentColors,
  defaultUserSettings,
  loadUserSettings,
  saveUserSettings,
  type ReminderPreferenceKey,
  type UserSettings,
} from "@/features/settings/user-settings";
import { cn } from "@/lib/utils";

const themes = ["light", "dark", "system"] as const;
const reminderLabels: Array<{ key: ReminderPreferenceKey; label: string }> = [
  { key: "fifteenMinutes", label: "15 minutes before class" },
  { key: "fiveMinutes", label: "5 minutes before class" },
  { key: "classStart", label: "Class starting now" },
  { key: "morningSummary", label: "Morning summary" },
  { key: "tomorrowSummary", label: "Tomorrow preview" },
];
const schoolSetupLinks: Array<[label: string, href: string]> = [
  ["Add classes", appRoutes.classes],
  ["Add rooms", appRoutes.rooms],
  ["Add subjects", appRoutes.subjects],
  ["Add time slots", appRoutes.timeSlots],
];

export const SettingsPage = () => {
  const { theme, setTheme } = useTheme();
  const {
    acceptInvitation,
    activeMembership,
    activeSchoolId,
    schoolSettings,
    updateSchoolSettings,
  } = useSchool();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [settings, setSettings] = useState<UserSettings>(() => loadUserSettings());
  const [invitationToken, setInvitationToken] = useState(
    () => searchParams.get("invitation") ?? "",
  );
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] =
    useState<InvitationFormValues["role"]>("Teacher");
  const [invitationLink, setInvitationLink] = useState("");
  const invitationLinkInputRef = useRef<HTMLInputElement | null>(null);
  const showSchoolNextSteps = Boolean(activeSchoolId && searchParams.get("newSchool"));
  const canInvite =
    Boolean(activeSchoolId) &&
    (activeMembership?.role === "SchoolOwner" ||
      activeMembership?.role === "SchoolAdmin");
  const createInvitation = useMutation({
    mutationFn: createInvitationRequest,
    onError: (error) => {
      showToast({
        description:
          error instanceof ApiClientError
            ? error.message
            : "The invitation could not be created.",
        title: "Invitation not created",
        variant: "warning",
      });
    },
    onSuccess: ({ token }) => {
      const link = `${window.location.origin}${appRoutes.settings}?invitation=${encodeURIComponent(token)}`;

      setInvitationLink(link);
      setInviteEmail("");
      showToast({
        title: "Invitation created",
        variant: "success",
      });
    },
  });

  useEffect(() => {
    saveUserSettings(settings);
  }, [settings]);

  const updateSettings = (nextSettings: Partial<UserSettings>) => {
    setSettings((currentSettings) => ({
      ...currentSettings,
      ...nextSettings,
    }));
  };

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-normal">Settings</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Tune the timetable experience for this browser.
        </p>
      </section>

      {showSchoolNextSteps ? (
        <Card>
          <CardHeader>
            <CardTitle>Set up your institution workspace</CardTitle>
            <CardDescription>
              Add the timetable resources your school uses. You can invite teachers after the
              structure is ready.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {canInvite ? (
              <Button asChild type="button" variant="secondary">
                <a href="#school-invitations">Invite teachers</a>
              </Button>
            ) : null}
            {schoolSetupLinks.map(([label, href]) => (
              <Button asChild key={href} type="button" variant="secondary">
                <Link to={href}>{label}</Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {canInvite && activeSchoolId ? (
        <Card id="school-invitations">
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
                <Mail aria-hidden="true" size={18} />
              </span>
              <div>
                <CardTitle>Invite school members</CardTitle>
                <CardDescription>
                  Generate a seven-day invitation link for a teacher or institution admin.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              className="grid gap-3 sm:grid-cols-[1fr_180px_auto]"
              onSubmit={(event) => {
                event.preventDefault();
                createInvitation.mutate({
                  schoolId: activeSchoolId,
                  values: {
                    email: inviteEmail.trim() || null,
                    role: inviteRole,
                  },
                });
              }}
            >
              <Input
                aria-label="Invitee email"
                onChange={(event) => setInviteEmail(event.target.value)}
                placeholder="Recipient email (optional)"
                type="email"
                value={inviteEmail}
              />
              <Select
                aria-label="Invitation role"
                onChange={(event) =>
                  setInviteRole(
                    event.target.value as InvitationFormValues["role"],
                  )
                }
                value={inviteRole}
              >
                <option value="Teacher">Teacher</option>
                <option value="SchoolAdmin">Institution admin</option>
              </Select>
              <Button
                disabled={createInvitation.isPending}
                type="submit"
              >
                {createInvitation.isPending ? "Creating" : "Create invite"}
              </Button>
            </form>
            {invitationLink ? (
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  aria-label="Invitation link"
                  readOnly
                  ref={invitationLinkInputRef}
                  value={invitationLink}
                />
                <Button
                  onClick={() => {
                    const input = invitationLinkInputRef.current;

                    if (!input) {
                      return;
                    }

                    void copyInvitationLink({
                      clipboard: navigator.clipboard,
                      input,
                      link: invitationLink,
                    }).then((result) => {
                      if (result === "copied") {
                        showToast({
                          title: "Invitation link copied",
                          variant: "success",
                        });
                        return;
                      }

                      showToast({
                        description:
                          "Copy blocked by browser. Link selected — press Ctrl+C.",
                        title: "Link selected",
                        variant: "warning",
                      });
                    });
                  }}
                  type="button"
                  variant="secondary"
                >
                  <Copy aria-hidden="true" size={16} />
                  Copy link
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
              <Palette aria-hidden="true" size={18} />
            </span>
            <div>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Theme and accent preferences are stored locally.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-medium">Theme</p>
            <div className="inline-flex rounded-xl border border-border bg-surface p-1">
              {themes.map((themeOption) => (
                <Button
                  className={cn("capitalize", theme !== themeOption && "text-muted-foreground")}
                  key={themeOption}
                  onClick={() => {
                    setTheme(themeOption);
                  }}
                  size="sm"
                  type="button"
                  variant={theme === themeOption ? "secondary" : "ghost"}
                >
                  {themeOption}
                </Button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">Accent color</p>
            <div className="flex flex-wrap gap-2">
              {accentColors.map((color) => (
                <Button
                  aria-pressed={settings.accentColor === color.value}
                  key={color.value}
                  onClick={() => updateSettings({ accentColor: color.value })}
                  type="button"
                  variant={settings.accentColor === color.value ? "secondary" : "ghost"}
                >
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: color.value }}
                  />
                  {color.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {activeSchoolId ? (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
                <SlidersHorizontal aria-hidden="true" size={18} />
              </span>
              <div>
                <CardTitle>Institution workflow</CardTitle>
                <CardDescription>Control how teachers edit school-managed timetables.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-start gap-3 rounded-xl border border-border bg-background p-4 text-sm">
              <Checkbox
                checked={
                  (schoolSettings.data as { requireApprovalForTeacherEdits?: boolean } | undefined)
                    ?.requireApprovalForTeacherEdits ?? true
                }
                disabled={schoolSettings.isLoading || updateSchoolSettings.isPending}
                onChange={(event) =>
                  updateSchoolSettings.mutate({
                    requireApprovalForTeacherEdits: event.target.checked,
                  })
                }
              />
              <span>
                <span className="block font-medium">Require approval for teacher edits</span>
                <span className="mt-1 block text-muted-foreground">
                  When disabled, teachers can publish their own school timetable changes directly.
                </span>
              </span>
            </label>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Join an institution</CardTitle>
          <CardDescription>Use an invitation token or link from an institution owner or admin.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="flex flex-col gap-3 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              acceptInvitation.mutate(invitationToken, {
                onSuccess: () => setInvitationToken(""),
              });
            }}
          >
            <Input
              onChange={(event) => setInvitationToken(event.target.value)}
              placeholder="Invitation token or link"
              value={invitationToken}
            />
            <Button disabled={!invitationToken || acceptInvitation.isPending} type="submit">
              Join
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
              <CalendarDays aria-hidden="true" size={18} />
            </span>
            <div>
              <CardTitle>Timetable defaults</CardTitle>
              <CardDescription>Used when opening schedule and reminder views.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-2 text-sm font-medium">
            Time format
            <Select
              onChange={(event) =>
                updateSettings({ timeFormat: event.target.value as UserSettings["timeFormat"] })
              }
              value={settings.timeFormat}
            >
              <option value="24h">24-hour</option>
              <option value="12h">12-hour</option>
            </Select>
          </label>
          <label className="space-y-2 text-sm font-medium">
            Default view
            <Select
              onChange={(event) =>
                updateSettings({
                  defaultTimetableView: event.target
                    .value as UserSettings["defaultTimetableView"],
                })
              }
              value={settings.defaultTimetableView}
            >
              <option value="teacher">Teacher</option>
              <option value="class">Class</option>
              <option value="room">Room</option>
            </Select>
          </label>
          <label className="space-y-2 text-sm font-medium">
            Start day
            <Select
              onChange={(event) =>
                updateSettings({
                  startDayOfWeek: event.target.value as UserSettings["startDayOfWeek"],
                })
              }
              value={settings.startDayOfWeek}
            >
              <option value="Monday">Monday</option>
              <option value="Sunday">Sunday</option>
            </Select>
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
              <Bell aria-hidden="true" size={18} />
            </span>
            <div>
              <CardTitle>Notification preferences</CardTitle>
              <CardDescription>Control browser reminders for this device.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {reminderLabels.map((reminder) => (
            <label
              className="flex items-center gap-3 rounded-xl border border-border bg-background p-3 text-sm"
              key={reminder.key}
            >
              <Checkbox
                checked={settings.notificationPreferences[reminder.key]}
                onChange={(event) =>
                  updateSettings({
                    notificationPreferences: {
                      ...settings.notificationPreferences,
                      [reminder.key]: event.target.checked,
                    },
                  })
                }
              />
              {reminder.label}
            </label>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted">
              <SlidersHorizontal aria-hidden="true" size={18} />
            </span>
            <div>
              <CardTitle>Localization</CardTitle>
              <CardDescription>Language support is prepared for expansion.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="w-full max-w-sm space-y-2 text-sm font-medium">
            Language
            <Select disabled value={settings.language}>
              <option value="en">English</option>
            </Select>
          </label>
          <Button
            onClick={() => setSettings(defaultUserSettings)}
            type="button"
            variant="secondary"
          >
            Reset preferences
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
