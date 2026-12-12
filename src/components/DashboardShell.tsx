"use client";

import { useState } from "react";
import { LayoutDashboard, PlusCircle, Milk, FileText, DatabaseZap } from "lucide-react";
import { UI_TEXT } from "@/lib/i18n";
import { usePreferences } from "./PreferencesProvider";
import { DashboardHeader } from "./DashboardHeader";
import { KpiCards } from "./KpiCards";
import { CategoryBreakdown } from "./CategoryBreakdown";
import { AddExpenseForm } from "./AddExpenseForm";
import { MilkTrackerWidget } from "./MilkTrackerWidget";
import { TransactionLedger } from "./TransactionLedger";
import { PdfStatementSection } from "./PdfStatementSection";
import type { DashboardSummary } from "@/lib/types";

type MobileTab = "home" | "milk" | "add" | "ledger";

interface DashboardShellProps {
  summary: DashboardSummary;
  todayIso: string;
}

export function DashboardShell({ summary, todayIso }: DashboardShellProps) {
  const { lang } = usePreferences();
  const t = UI_TEXT[lang];
  const [activeTab, setActiveTab] = useState<MobileTab>("home");

  const tabs: { id: MobileTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "home", label: t.tabHome, icon: LayoutDashboard },
    { id: "milk", label: t.tabMilk, icon: Milk },
    { id: "add", label: t.tabAdd, icon: PlusCircle },
    { id: "ledger", label: t.tabLedger, icon: FileText },
  ];

  // On the default landing view ("home"), Summary + Milk Tracker + Quick Add + Breakdown are all directly visible.
  const showOverview = activeTab === "home";
  const showMilk = activeTab === "home" || activeTab === "milk";
  const showAdd = activeTab === "home" || activeTab === "add";
  const showLedger = activeTab === "ledger";

  return (
    <div className="relative min-h-screen overflow-x-hidden pb-24 lg:pb-10">
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
        <DashboardHeader year={summary.year} month={summary.month} />

        {!summary.dbConnected && (
          <div className="no-print flex items-start gap-3 rounded-2xl border-2 border-amber-400 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200">
            <DatabaseZap className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">{t.dbPendingTitle}</p>
              <p className="mt-0.5 font-normal">
                {summary.dbError ??
                  "Add DATABASE_URL to your .env file and verify PostgreSQL connectivity."}
              </p>
            </div>
          </div>
        )}

        {/* Top Mobile Quick-Switch Tabs */}
        <nav
          aria-label="Section tabs"
          className="no-print grid grid-cols-2 gap-2 sm:grid-cols-4 lg:hidden"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 px-3 py-2 text-sm font-bold transition ${
                  active
                    ? "border-indigo-700 bg-indigo-700 text-white shadow-sm"
                    : "border-slate-300 bg-white text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* KPI Summary Cards */}
        <div
          className={`no-print ${
            showOverview ? "block" : "hidden lg:block"
          }`}
        >
          <KpiCards summary={summary} />
        </div>

        {/* Milk Tracker + Quick Add Expense (Both appear directly on default Home view!) */}
        <div className="no-print grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div
            className={`lg:col-span-5 xl:col-span-4 lg:order-2 ${
              showMilk ? "block" : "hidden lg:block"
            }`}
          >
            <MilkTrackerWidget summary={summary} todayIso={todayIso} />
          </div>
          <div
            className={`lg:col-span-7 xl:col-span-8 lg:order-1 ${
              showAdd ? "block" : "hidden lg:block"
            }`}
          >
            <AddExpenseForm todayIso={todayIso} />
          </div>
        </div>

        {/* Category Breakdown & Daily Chart */}
        <div
          className={`no-print ${
            showOverview ? "block" : "hidden lg:block"
          }`}
        >
          <CategoryBreakdown summary={summary} />
        </div>

        {/* Paginated Transaction Ledger & Date-to-Date PDF Statement */}
        <div
          className={`space-y-5 ${
            showLedger ? "block" : "hidden lg:block print:block"
          }`}
        >
          <div className="no-print">
            <TransactionLedger summary={summary} />
          </div>
          <PdfStatementSection initialStatement={summary.initialStatement} />
        </div>
      </main>

      {/* Sticky Bottom Tab Bar on Mobile */}
      <nav
        aria-label="Mobile bottom navigation"
        className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t-2 border-slate-300 bg-white/95 backdrop-blur-md lg:hidden dark:border-white/15 dark:bg-slate-950/95"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-indigo-50 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300"
                  : "text-slate-700 dark:text-slate-300"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
