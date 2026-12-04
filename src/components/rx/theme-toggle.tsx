"use client";

import { Laptop, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

/** Compact header toggle — cycles Light → Dark → System with one tap. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, resolvedTheme, cycleTheme } = useTheme();
  const { t } = useI18n();
  const label =
    theme === "system"
      ? t("theme.systemActive")
      : resolvedTheme === "dark"
        ? t("theme.darkActive")
        : t("theme.lightActive");
  return (
    <Button
      variant="outline"
      size="icon"
      className={cn("h-9 w-9 shrink-0 rounded-full bg-card/70 shadow-soft backdrop-blur", className)}
      onClick={() => cycleTheme()}
      aria-label={label}
      title={label}
    >
      {theme === "system" ? (
        <Laptop className="h-4 w-4" />
      ) : resolvedTheme === "dark" ? (
        <Moon className="h-4 w-4" />
      ) : (
        <Sun className="h-4 w-4" />
      )}
    </Button>
  );
}

const OPTIONS = [
  { key: "light", icon: Sun },
  { key: "dark", icon: Moon },
  { key: "system", icon: Laptop },
] as const;

/** Three-way segmented control for the Settings → Appearance section. */
export function ThemeSegmented() {
  const { theme, setTheme } = useTheme();
  const { t } = useI18n();
  return (
    <div role="radiogroup" aria-label={t("theme.label")} className="grid w-full max-w-xs grid-cols-3 gap-1 rounded-xl border bg-muted/60 p-1">
      {OPTIONS.map(({ key, icon: Icon }) => {
        const active = theme === key;
        return (
          <button
            key={key}
            role="radio"
            aria-checked={active}
            onClick={() => setTheme(key)}
            className={cn(
              "flex min-h-[40px] flex-col items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
              active
                ? "bg-card text-foreground shadow-soft ring-1 ring-primary-line"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {t(key === "light" ? "theme.light" : key === "dark" ? "theme.dark" : "theme.system")}
          </button>
        );
      })}
    </div>
  );
}
