"use client";

import { useEffect, useLayoutEffect, useState } from "react";

const THEME_KEY = "theme";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  // On mount, check if user explicitly saved "dark"; otherwise stay light.
  useLayoutEffect(() => {
    const stored = localStorage.getItem(THEME_KEY);
    const isDark = stored === "dark";

    // Manage only the "dark" class; absence of it means light
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    setDark(isDark);
    setMounted(true);
  }, []);

  useEffect(() => {
    // Manage only the "dark" class
    if (dark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem(THEME_KEY, "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem(THEME_KEY, "light");
    }
  }, [dark]);

  if (!mounted) {
    return null;
  }

  return (
    <button
      onClick={() => setDark(!dark)}
      className="px-3 py-1 text-sm rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-sm"
    >
      {dark ? "☀ Light" : "🌙 Dark"}
    </button>
  );
}
