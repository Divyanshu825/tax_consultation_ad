"use client";

import React, { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { applyDomTheme } from "@/components/common/ThemeSync";
import { useUiStore } from "@/stores/ui-store";

const emptySubscribe = () => () => {};

export function ThemeToggle({ className = "" }: { className?: string }) {
  const resolvedTheme = useUiStore((s) => s.resolvedTheme);
  const setTheme = useUiStore((s) => s.setTheme);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const handleToggle = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    localStorage.setItem("tpc-theme", next);
    setTheme(next, next);
    applyDomTheme(next);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={
        mounted && resolvedTheme === "dark"
          ? "Switch to light mode"
          : "Switch to dark mode"
      }
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:border-primary hover:text-primary ${className}`}
    >
      {mounted && resolvedTheme === "dark" ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </button>
  );
}
