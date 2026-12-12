"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  WalletCards,
  CalendarDays,
  Languages,
  LogOut,
} from "lucide-react";
import { MONTH_NAMES, UI_TEXT } from "@/lib/i18n";
import { usePreferences } from "./PreferencesProvider";

interface DashboardHeaderProps {
  year: number;
  month: number;
}

export function DashboardHeader({ year, month }: DashboardHeaderProps) {
  const router = useRouter();
  const { theme, toggleTheme, lang, setLang, mounted } = usePreferences();
  const [signingOut, setSigningOut] = useState(false);
  const t = UI_TEXT[lang];

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const navigateMonth = (delta: number) => {
    const d = new Date(Date.UTC(year, month - 1 + delta, 1));
    router.push(`/?year=${d.getUTCFullYear()}&month=${d.getUTCMonth() + 1}`);
  };

  const jumpToCurrent = () => {
    const now = new Date();
    router.push(`/?year=${now.getFullYear()}&month=${now.getMonth() + 1}`);
  };

  return (
    <header className="glass-card no-print flex flex-col justify-between gap-4 px-5 py-4 lg:flex-row lg:items-center">
      {/* Brand */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-700 via-blue-700 to-emerald-600 text-white shadow-md">
          <WalletCards className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
            {t.appTitle}
          </h1>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {t.appSubtitle}
          </p>
        </div>
      </div>

      {/* Controls: Month Switcher + Language Toggle + Theme */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Month / Year Switcher */}
        <div className="flex flex-1 items-center justify-between gap-1 rounded-xl border-2 border-slate-300 bg-slate-50 p-1 sm:flex-initial dark:border-white/15 dark:bg-slate-950/70">
          <button
            type="button"
            onClick={() => navigateMonth(-1)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-200 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{t.prev}</span>
          </button>

          <button
            type="button"
            onClick={jumpToCurrent}
            title="Jump to current month"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 px-3 text-base font-bold text-slate-950 transition hover:text-indigo-700 dark:text-white dark:hover:text-indigo-300"
          >
            <CalendarDays className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>
              {MONTH_NAMES[lang][month - 1]} {year}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigateMonth(1)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-200 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <span>{t.next}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Large English | தமிழ் Language Toggle */}
        <div
          role="group"
          aria-label="Language toggle"
          className="inline-flex min-h-[48px] items-center rounded-xl border-2 border-slate-300 bg-slate-100 p-1 dark:border-white/15 dark:bg-slate-950/70"
        >
          <Languages className="mx-2 hidden h-4 w-4 text-indigo-700 sm:block dark:text-indigo-400" />
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`min-h-[40px] rounded-lg px-3.5 text-sm font-bold transition ${
              lang === "en"
                ? "bg-indigo-700 text-white shadow-sm"
                : "text-slate-800 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-white/10"
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang("ta")}
            className={`min-h-[40px] rounded-lg px-3.5 text-sm font-bold transition ${
              lang === "ta"
                ? "bg-indigo-700 text-white shadow-sm"
                : "text-slate-800 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-white/10"
            }`}
          >
            தமிழ்
          </button>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 dark:border-white/15 dark:bg-slate-950/70 dark:text-white dark:hover:bg-white/10"
        >
          {mounted && theme === "dark" ? (
            <>
              <Sun className="h-4 w-4 text-amber-400" />
              <span>{t.lightMode}</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-indigo-700" />
              <span>{t.darkMode}</span>
            </>
          )}
        </button>

        {/* Lock / Sign Out */}
        <button
          type="button"
          disabled={signingOut}
          onClick={handleLogout}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-slate-300 bg-slate-50 px-3.5 text-sm font-semibold text-slate-900 transition hover:border-rose-400 hover:bg-rose-50 hover:text-rose-900 disabled:opacity-50 dark:border-white/15 dark:bg-slate-950/70 dark:text-white dark:hover:bg-rose-500/15"
        >
          <LogOut className="h-4 w-4" />
          <span>{lang === "ta" ? "பூட்டு / வெளியேறு" : "Lock / Sign Out"}</span>
        </button>
      </div>
    </header>
  );
}
