export type ReminderPreferenceKey =
  | "fifteenMinutes"
  | "fiveMinutes"
  | "classStart"
  | "morningSummary"
  | "tomorrowSummary";

export type UserSettings = {
  accentColor: string;
  browserRemindersEnabled: boolean;
  defaultTimetableView: "teacher" | "class" | "room";
  language: "en";
  notificationPreferences: Record<ReminderPreferenceKey, boolean>;
  startDayOfWeek: "Monday" | "Sunday";
  timeFormat: "12h" | "24h";
};

const userSettingsKey = "school-scheduler:user-settings";

export const accentColors = [
  { label: "Blue", value: "#2563EB" },
  { label: "Green", value: "#16A34A" },
  { label: "Red", value: "#DC2626" },
  { label: "Neutral", value: "#52525B" },
] as const;

export const defaultUserSettings: UserSettings = {
  accentColor: "#2563EB",
  browserRemindersEnabled: false,
  defaultTimetableView: "teacher",
  language: "en",
  notificationPreferences: {
    classStart: true,
    fifteenMinutes: true,
    fiveMinutes: true,
    morningSummary: true,
    tomorrowSummary: false,
  },
  startDayOfWeek: "Monday",
  timeFormat: "24h",
};

const isUserSettings = (value: unknown): value is UserSettings => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const settings = value as Partial<UserSettings>;

  return (
    typeof settings.accentColor === "string" &&
    (settings.browserRemindersEnabled === undefined ||
      typeof settings.browserRemindersEnabled === "boolean") &&
    settings.language === "en" &&
    (settings.defaultTimetableView === "teacher" ||
      settings.defaultTimetableView === "class" ||
      settings.defaultTimetableView === "room") &&
    (settings.startDayOfWeek === "Monday" || settings.startDayOfWeek === "Sunday") &&
    (settings.timeFormat === "12h" || settings.timeFormat === "24h") &&
    typeof settings.notificationPreferences === "object"
  );
};

export const loadUserSettings = (): UserSettings => {
  if (typeof window === "undefined") {
    return defaultUserSettings;
  }

  const rawValue = window.localStorage.getItem(userSettingsKey);

  if (!rawValue) {
    return defaultUserSettings;
  }

  try {
    const parsedValue: unknown = JSON.parse(rawValue);

    if (!isUserSettings(parsedValue)) {
      return defaultUserSettings;
    }

    return {
      ...defaultUserSettings,
      ...parsedValue,
      notificationPreferences: {
        ...defaultUserSettings.notificationPreferences,
        ...parsedValue.notificationPreferences,
      },
    };
  } catch {
    return defaultUserSettings;
  }
};

export const saveUserSettings = (settings: UserSettings): void => {
  window.localStorage.setItem(userSettingsKey, JSON.stringify(settings));
  document.documentElement.style.setProperty("--primary", settings.accentColor);
  document.documentElement.style.setProperty("--ring", settings.accentColor);
};
