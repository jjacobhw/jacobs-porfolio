"use client";

import { Moon, Sun } from "lucide-react";
import { useLayoutEffect } from "react";
import { THEME_KEY } from "../_data/theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

function savedTheme() {
  try {
    const theme = localStorage.getItem(THEME_KEY);
    return theme === "light" || theme === "dark" ? theme : null;
  } catch {
    return null;
  }
}

function applyTheme(theme: string) {
  document.documentElement.setAttribute("data-theme", theme);
}

export function ThemeToggle() {
  useLayoutEffect(() => {
    const system = matchMedia(DARK_QUERY);
    // Without a saved choice, keep following the system setting.
    const sync = () => {
      const theme = savedTheme();
      if (theme) applyTheme(theme);
      else applyTheme(system.matches ? "dark" : "light");
    };

    // Also restores the attribute if React's development remount drops it.
    sync();
    system.addEventListener("change", sync);
    return () => system.removeEventListener("change", sync);
  }, []);

  function toggle() {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage can be blocked. The theme then lasts until the page reloads.
    }
  }

  // CSS picks the icon, so the server doesn't need to know the theme.
  return (
    <button
      type="button"
      aria-label="Toggle dark mode"
      onClick={toggle}
      className="flex size-6 cursor-pointer items-center justify-center rounded-md hover:bg-foreground/10"
    >
      <Moon aria-hidden className="size-3.5 dark:hidden" />
      <Sun aria-hidden className="hidden size-3.5 dark:block" />
    </button>
  );
}
