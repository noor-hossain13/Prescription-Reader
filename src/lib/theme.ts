"use client";

// Theme engine for the Light / Dark / System design system.
// The <html> class is applied pre-paint by the inline script in layout.tsx;
// this module keeps React state in sync with that and persists the choice.

export type ThemeChoice = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_KEY = "oshudh.theme";
export const THEMES: ThemeChoice[] = ["light", "dark", "system"];

export function isThemeChoice(v: unknown): v is ThemeChoice {
  return v === "light" || v === "dark" || v === "system";
}

export function storedTheme(): ThemeChoice {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    return isThemeChoice(raw) ? raw : "system";
  } catch {
    return "system";
  }
}

export function systemPrefersDark(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function resolveTheme(choice: ThemeChoice): ResolvedTheme {
  if (choice === "system") return systemPrefersDark() ? "dark" : "light";
  return choice;
}

/** Apply (or remove) the .dark class + color-scheme on <html>. */
export function applyTheme(resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

/**
 * Briefly enable the cross-fade transition class on <html> so a manual
 * theme switch feels smooth. Reduced-motion users never see it (the CSS
 * rule sits behind prefers-reduced-motion: no-preference).
 */
export function playThemeTransition() {
  if (typeof document === "undefined") return;
  if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
  const root = document.documentElement;
  root.classList.add("theme-anim");
  window.setTimeout(() => root.classList.remove("theme-anim"), 380);
}
