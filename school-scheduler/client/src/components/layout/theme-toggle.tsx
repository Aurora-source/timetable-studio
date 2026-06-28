import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/app/theme-provider";
import { Button } from "@/components/ui/button";

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Button
      aria-label="Toggle color theme"
      onClick={() => {
        setTheme(isDark ? "light" : "dark");
      }}
      size="icon"
      type="button"
      variant="ghost"
    >
      {isDark ? (
        <Sun aria-hidden="true" size={18} />
      ) : (
        <Moon aria-hidden="true" size={18} />
      )}
    </Button>
  );
};
