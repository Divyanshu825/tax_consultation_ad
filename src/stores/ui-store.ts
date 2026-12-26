"use client";

import { create } from "zustand";
import type { SupportedLanguage } from "@/config/site";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface UiState {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  language: SupportedLanguage;
  searchOpen: boolean;
  assistantOpen: boolean;
  setTheme: (theme: ThemePreference, resolved: ResolvedTheme) => void;
  setLanguage: (lang: SupportedLanguage) => void;
  setSearchOpen: (open: boolean) => void;
  setAssistantOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  theme: "system",
  resolvedTheme: "light",
  language: "en",
  searchOpen: false,
  assistantOpen: false,
  setTheme: (theme, resolvedTheme) => set({ theme, resolvedTheme }),
  setLanguage: (language) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("tpc-lang", language);
    }
    set({ language });
  },
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setAssistantOpen: (assistantOpen) => set({ assistantOpen }),
}));
