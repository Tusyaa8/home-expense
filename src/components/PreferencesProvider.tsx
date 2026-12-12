"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";

type Theme = "light" | "dark";

interface PreferencesContextValue {
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  setLang: (lang: Lang) => void;
  mounted: boolean;
}

const PreferencesContext = createContext<PreferencesContextValue>({
  theme: "light",
  toggleTheme: () => {},
  lang: "en",
  setLang: () => {},
  mounted: false,
});

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [lang, setLangState] = useState<Lang>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("home-expense-theme") as Theme | null;
    const initialTheme: Theme = savedTheme === "dark" ? "dark" : "light";
    setTheme(initialTheme);
    document.documentElement.classList.toggle("dark", initialTheme === "dark");

    const savedLang = localStorage.getItem("home-expense-lang") as Lang | null;
    if (savedLang === "ta" || savedLang === "en") {
      setLangState(savedLang);
    }
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      localStorage.setItem("home-expense-theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  };

  const setLang = (nextLang: Lang) => {
    setLangState(nextLang);
    localStorage.setItem("home-expense-lang", nextLang);
  };

  return (
    <PreferencesContext.Provider
      value={{ theme, toggleTheme, lang, setLang, mounted }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
