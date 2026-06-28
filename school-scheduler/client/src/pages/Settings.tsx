import { useTheme } from "@/app/theme-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const themes = ["light", "dark", "system"] as const;

export const SettingsPage = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-normal">Settings</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Application preferences and future school configuration will live here.
        </p>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Theme preference is stored locally.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="inline-flex rounded-xl border border-border bg-surface p-1">
            {themes.map((themeOption) => (
              <Button
                className={cn(
                  "capitalize",
                  theme !== themeOption && "text-muted-foreground",
                )}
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
        </CardContent>
      </Card>
    </div>
  );
};
