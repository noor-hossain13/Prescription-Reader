"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import {
  applyTheme,
  playThemeTransition,
  resolveTheme,
  storedTheme,
  systemPrefersDark,
  THEME_KEY,
  THEMES,
  type ResolvedTheme,
  type ThemeChoice,
} from "@/lib/theme";

interface ThemeContextValue {
  /** The persisted user choice: light | dark | system. */
  theme: ThemeChoice;
  /** What is actually on screen after resolving "system". */
  resolvedTheme: ResolvedTheme;
  setTheme: (t: ThemeChoice) => void;
  /** Cycles light → dark → system (used by the compact header toggle). */
  cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// The preference lives in localStorage; the "system" choice additionally
// tracks the OS prefers-color-scheme. Both are external stores, so React
// reads them through useSyncExternalStore — hydration-safe with zero
// setState-in-effect churn. Snapshot encodes choice + current system flag.
const listeners = new Set<() => void>();
function notify() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) cb();
  };
  mq.addEventListener("change", cb);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    mq.removeEventListener("change", cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): string {
  return `${storedTheme()}:${systemPrefersDark() ? "1" : "0"}`;
}
function getServerSnapshot(): string {
  return "system:0";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const theme = snap.slice(0, snap.indexOf(":")) as ThemeChoice;
  const resolvedTheme: ResolvedTheme =
    theme === "system" ? (snap.endsWith("1") ? "dark" : "light") : theme;

  // Mirror the resolved theme onto <html> whenever it changes. The
  // pre-paint inline script in layout.tsx already set the right class, so
  // this is only a keeps-in-sync pass — no flash on load or on "system".
  useEffect(() => {
    applyTheme(resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = useCallback((next: ThemeChoice) => {
    playThemeTransition();
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      /* private mode — preference just won't persist */
    }
    applyTheme(resolveTheme(next));
    notify();
  }, []);

  const cycleTheme = useCallback(() => {
    setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]);
  }, [setTheme, theme]);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, cycleTheme }),
    [theme, resolvedTheme, setTheme, cycleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
