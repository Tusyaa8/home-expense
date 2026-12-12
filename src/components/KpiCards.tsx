"use client";

import { Wallet, Milk, Home, Sparkles, Droplets } from "lucide-react";
import { formatMoney } from "@/lib/categories";
import { UI_TEXT } from "@/lib/i18n";
import { usePreferences } from "./PreferencesProvider";
import type { DashboardSummary } from "@/lib/types";

interface KpiCardsProps {
  summary: DashboardSummary;
}

export function KpiCards({ summary }: KpiCardsProps) {
  const { lang } = usePreferences();
  const t = UI_TEXT[lang];

  const totalTx =
    summary.basicNeedsCount + summary.entertainmentCount + summary.milkLogsCount;
  const daysInMonth = new Date(summary.year, summary.month, 0).getDate();
  const dailyAvg = summary.grandTotal / Math.max(daysInMonth, 1);

  const pct = (part: number) =>
    summary.grandTotal > 0 ? Math.round((part / summary.grandTotal) * 100) : 0;

  const cards = [
    {
      title: t.totalSpend,
      value: formatMoney(summary.grandTotal),
      subtitle: `${totalTx} ${t.entries} · ~${formatMoney(dailyAvg)}${t.perDay}`,
      icon: Wallet,
      accentBorder: "border-l-4 border-l-indigo-600",
      iconClass:
        "bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30",
      badge: `${daysInMonth} ${t.days}`,
    },
    {
      title: t.milkTotal,
      value: formatMoney(summary.milkTotal),
      subtitle: `${summary.milkLiters.toFixed(1)} ${t.litersTotal} · ${summary.milkLogsCount} ${t.logs}`,
      icon: Milk,
      accentBorder: "border-l-4 border-l-sky-600",
      iconClass:
        "bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/30",
      badge: summary.activeRate
        ? `${formatMoney(summary.activeRate.ratePerLiter)}${t.activeRateSuffix}`
        : t.setMilkRate,
      badgeIcon: Droplets,
    },
    {
      title: t.basicNeedsTotal,
      value: formatMoney(summary.basicNeedsTotal),
      subtitle: `${summary.basicNeedsCount} ${t.billsEssentials}`,
      icon: Home,
      accentBorder: "border-l-4 border-l-emerald-600",
      iconClass:
        "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30",
      badge: `${pct(summary.basicNeedsTotal)}${t.ofTotal}`,
    },
    {
      title: t.entertainmentTotal,
      value: formatMoney(summary.entertainmentTotal),
      subtitle: `${summary.entertainmentCount} ${t.diningOutings}`,
      icon: Sparkles,
      accentBorder: "border-l-4 border-l-violet-600",
      iconClass:
        "bg-violet-100 text-violet-800 border-violet-300 dark:bg-violet-500/20 dark:text-violet-300 dark:border-violet-500/30",
      badge: `${pct(summary.entertainmentTotal)}${t.ofTotal}`,
    },
  ];

  return (
    <section
      aria-label="Monthly spending summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const BadgeIcon = card.badgeIcon;
        return (
          <div
            key={card.title}
            className={`glass-card ${card.accentBorder} p-5 transition duration-150 hover:border-slate-400 dark:hover:border-white/25`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                  {card.title}
                </p>
                <p className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${card.iconClass}`}
              >
                <Icon className="h-6 w-6" />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-700 dark:text-slate-300">
              <span className="font-medium">{card.subtitle}</span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800 dark:border-white/15 dark:bg-white/10 dark:text-slate-200">
                {BadgeIcon && <BadgeIcon className="h-3.5 w-3.5" />}
                {card.badge}
              </span>
            </div>
          </div>
        );
      })}
    </section>
  );
}
