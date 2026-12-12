"use client";

import { useState } from "react";
import { BarChart3, PieChart } from "lucide-react";
import { formatMoney } from "@/lib/categories";
import { getCategoryLabel, UI_TEXT } from "@/lib/i18n";
import { usePreferences } from "./PreferencesProvider";
import type { DashboardSummary } from "@/lib/types";

interface CategoryBreakdownProps {
  summary: DashboardSummary;
}

export function CategoryBreakdown({ summary }: CategoryBreakdownProps) {
  const { lang } = usePreferences();
  const t = UI_TEXT[lang];
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const total = summary.grandTotal;
  const segments = [
    {
      label: t.basicNeeds,
      amount: summary.basicNeedsTotal,
      color: "#059669",
      pct: total > 0 ? (summary.basicNeedsTotal / total) * 100 : 0,
    },
    {
      label: t.milkTotal,
      amount: summary.milkTotal,
      color: "#0284c7",
      pct: total > 0 ? (summary.milkTotal / total) * 100 : 0,
    },
    {
      label: t.entertainment,
      amount: summary.entertainmentTotal,
      color: "#7c3aed",
      pct: total > 0 ? (summary.entertainmentTotal / total) * 100 : 0,
    },
  ];

  const maxDaily = Math.max(...summary.dailySeries.map((d) => d.total), 1);
  const activePoint =
    hoveredDay !== null
      ? summary.dailySeries.find((d) => d.day === hoveredDay) ?? null
      : null;

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Category Distribution Bar & List */}
      <div className="glass-card p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-300 bg-indigo-100 text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/20 dark:text-indigo-300">
              <PieChart className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                {t.spendingBreakdown}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {t.breakdownSubtitle}
              </p>
            </div>
          </div>
          <span className="font-mono text-base font-bold text-slate-900 dark:text-white">
            {formatMoney(total)}
          </span>
        </div>

        {/* Stacked Distribution Bar */}
        <div className="mt-5">
          <div className="flex h-5 w-full overflow-hidden rounded-full bg-slate-200 p-0.5 dark:bg-slate-800">
            {total === 0 ? (
              <div className="h-full w-full rounded-full bg-slate-300 dark:bg-slate-700" />
            ) : (
              segments.map(
                (seg) =>
                  seg.pct > 0 && (
                    <div
                      key={seg.label}
                      style={{
                        width: `${Math.max(seg.pct, 2)}%`,
                        backgroundColor: seg.color,
                      }}
                      title={`${seg.label}: ${formatMoney(seg.amount)} (${seg.pct.toFixed(1)}%)`}
                      className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-500"
                    />
                  )
              )
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            {segments.map((seg) => (
              <div key={seg.label} className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {seg.label}:
                </span>
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                  {seg.pct.toFixed(0)}% ({formatMoney(seg.amount)})
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Category Breakdown */}
        <div className="mt-5 space-y-3">
          {summary.categoryBreakdown.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-slate-300 py-8 text-center text-base font-medium text-slate-600 dark:border-white/15 dark:text-slate-400">
              {t.noSpendingMonth}
            </div>
          ) : (
            summary.categoryBreakdown.slice(0, 7).map((item) => {
              const displayName =
                item.group === "MILK"
                  ? t.milkLabel
                  : getCategoryLabel(item.name, lang);
              return (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm sm:text-base">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {displayName}
                      </span>
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        ({item.count})
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 font-mono">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        {item.percent.toFixed(0)}%
                      </span>
                      <span className="font-bold text-slate-950 dark:text-white">
                        {formatMoney(item.amount)}
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(item.percent, 2)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Pure-SVG Daily Spending Rhythm */}
      <div className="glass-card flex flex-col justify-between p-5 lg:col-span-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-300">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                {t.dailySpendChart}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {t.tapHoverDay}
              </p>
            </div>
          </div>
          {activePoint && (
            <div className="rounded-xl border border-slate-300 bg-slate-100 px-3 py-1.5 text-right dark:border-white/15 dark:bg-slate-800">
              <p className="text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
                {t.dayLabel} {activePoint.day}
              </p>
              <p className="font-mono text-sm font-extrabold text-slate-950 dark:text-white">
                {formatMoney(activePoint.total)}
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 flex-1">
          <svg
            viewBox={`0 0 ${Math.max(summary.dailySeries.length * 14, 300)} 140`}
            className="h-44 w-full overflow-visible"
            role="img"
            aria-label={t.dailySpendChart}
          >
            {[0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = 120 - ratio * 104;
              return (
                <line
                  key={ratio}
                  x1={0}
                  x2={summary.dailySeries.length * 14}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-300 dark:text-white/15"
                  strokeDasharray="3 3"
                  strokeWidth={1}
                />
              );
            })}

            {summary.dailySeries.map((pt, idx) => {
              const x = idx * 14 + 2;
              const barW = 10;
              const chartH = 104;
              const baseY = 120;

              const needsH = (pt.basicNeeds / maxDaily) * chartH;
              const milkH = (pt.milk / maxDaily) * chartH;
              const entH = (pt.entertainment / maxDaily) * chartH;

              const isHovered = hoveredDay === pt.day;

              return (
                <g
                  key={pt.day}
                  onMouseEnter={() => setHoveredDay(pt.day)}
                  onClick={() => setHoveredDay(pt.day)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x - 1}
                    y={10}
                    width={barW + 2}
                    height={115}
                    fill="transparent"
                  />
                  {pt.total === 0 ? (
                    <rect
                      x={x}
                      y={baseY - 2}
                      width={barW}
                      height={2}
                      rx={1}
                      className="fill-slate-300 dark:fill-slate-700"
                    />
                  ) : (
                    <>
                      {needsH > 0 && (
                        <rect
                          x={x}
                          y={baseY - needsH}
                          width={barW}
                          height={needsH}
                          rx={2}
                          fill="#059669"
                          opacity={hoveredDay && !isHovered ? 0.45 : 1}
                        />
                      )}
                      {milkH > 0 && (
                        <rect
                          x={x}
                          y={baseY - needsH - milkH}
                          width={barW}
                          height={milkH}
                          rx={2}
                          fill="#0284c7"
                          opacity={hoveredDay && !isHovered ? 0.45 : 1}
                        />
                      )}
                      {entH > 0 && (
                        <rect
                          x={x}
                          y={baseY - needsH - milkH - entH}
                          width={barW}
                          height={entH}
                          rx={2}
                          fill="#7c3aed"
                          opacity={hoveredDay && !isHovered ? 0.45 : 1}
                        />
                      )}
                    </>
                  )}
                  {(pt.day === 1 || pt.day % 5 === 0) && (
                    <text
                      x={x + barW / 2}
                      y={136}
                      textAnchor="middle"
                      fontSize="9"
                      className="fill-slate-600 font-semibold dark:fill-slate-400"
                    >
                      {pt.day}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-sm font-medium text-slate-700 dark:border-white/10 dark:text-slate-300">
          <span>
            {t.peakDay}:{" "}
            <strong className="font-mono">
              {formatMoney(Math.max(...summary.dailySeries.map((d) => d.total), 0))}
            </strong>
          </span>
          <span>
            {t.activeDays}: {summary.dailySeries.filter((d) => d.total > 0).length}/
            {summary.dailySeries.length}
          </span>
        </div>
      </div>
    </section>
  );
}
