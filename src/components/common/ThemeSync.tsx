"use client";

import { useEffect } from "react";
import { useUiStore, type ResolvedTheme, type ThemePreference } from "@/stores/ui-store";
import type { SupportedLanguage } from "@/config/site";

function resolveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref === "light" || pref === "dark") return pref;
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyDomTheme(resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (resolved === "dark") root.classList.add("dark");
  else root.classList.remove("dark");
  root.setAttribute("data-theme", resolved);
  root.style.colorScheme = resolved;
}

export function ThemeSync() {
  const setTheme = useUiStore((s) => s.setTheme);
  const setLanguage = useUiStore((s) => s.setLanguage);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedTheme =
        (localStorage.getItem("tpc-theme") as ThemePreference | null) || "system";
      const resolved = resolveTheme(savedTheme);
      setTheme(savedTheme, resolved);
      applyDomTheme(resolved);

      const savedLang = localStorage.getItem("tpc-lang") as SupportedLanguage | null;
      if (savedLang === "en" || savedLang === "hi") {
        setLanguage(savedLang);
      }
    }, 0);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onMediaChange = () => {
      const pref =
        (localStorage.getItem("tpc-theme") as ThemePreference | null) || "system";
      if (pref === "system") {
        const next = resolveTheme("system");
        setTheme("system", next);
        applyDomTheme(next);
      }
    };

    media.addEventListener("change", onMediaChange);
    return () => {
      window.clearTimeout(timer);
      media.removeEventListener("change", onMediaChange);
    };
  }, [setTheme, setLanguage]);

  return null;
}
