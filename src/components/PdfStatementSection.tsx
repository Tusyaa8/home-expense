"use client";

import { useState, useTransition } from "react";
import { FileDown, Printer, RefreshCw, AlertCircle } from "lucide-react";
import { formatMoney } from "@/lib/categories";
import { getCategoryLabel, UI_TEXT } from "@/lib/i18n";
import { usePreferences } from "./PreferencesProvider";
import { getStatementAction } from "@/app/actions";
import type { StatementData } from "@/lib/types";

interface PdfStatementSectionProps {
  initialStatement: StatementData;
}

export function PdfStatementSection({
  initialStatement,
}: PdfStatementSectionProps) {
  const { lang } = usePreferences();
  const t = UI_TEXT[lang];
  const [isPending, startTransition] = useTransition();

  const [fromDate, setFromDate] = useState(initialStatement.fromDate);
  const [toDate, setToDate] = useState(initialStatement.toDate);
  const [statement, setStatement] = useState<StatementData>(initialStatement);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadRange = (nextFrom: string, nextTo: string, autoPrint = false) => {
    setErrorMsg(null);
    startTransition(async () => {
      const res = await getStatementAction(nextFrom, nextTo);
      if (!res.ok || !res.data) {
        setErrorMsg(res.error ?? "Could not load statement for this range.");
        return;
      }
      setStatement(res.data);
      if (autoPrint) {
        setTimeout(() => window.print(), 100);
      }
    });
  };

  const handlePrintPdf = () => {
    if (statement.fromDate !== fromDate || statement.toDate !== toDate) {
      loadRange(fromDate, toDate, true);
    } else {
      window.print();
    }
  };

  return (
    <section className="space-y-4">
      {/* Controls Card (hidden in print) */}
      <div className="glass-card no-print p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-300 bg-indigo-100 text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/20 dark:text-indigo-300">
              <FileDown className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                {t.pdfTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {t.pdfSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={handlePrintPdf}
            className="touch-btn bg-indigo-700 text-white shadow-sm hover:bg-indigo-800"
          >
            <Printer className="h-5 w-5" />
            <span>{t.downloadPrintPdf}</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-4">
            <label
              htmlFor="statement-from-date"
              className="mb-1.5 block text-sm font-bold text-slate-800 dark:text-slate-200"
            >
              {t.fromDate}
            </label>
            <input
              id="statement-from-date"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="statement-to-date"
              className="mb-1.5 block text-sm font-bold text-slate-800 dark:text-slate-200"
            >
              {t.toDate}
            </label>
            <input
              id="statement-to-date"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="sm:col-span-4">
            <button
              type="button"
              disabled={isPending}
              onClick={() => loadRange(fromDate, toDate, false)}
              className="touch-btn w-full border-2 border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200 dark:border-white/15 dark:bg-white/10 dark:text-white"
            >
              <RefreshCw className={`h-4 w-4 ${isPending ? "animate-spin" : ""}`} />
              <span>{isPending ? t.loading : t.updatePreview}</span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border-2 border-rose-400 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-950 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-200">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Formal Printable Statement Sheet */}
      <article className="glass-card print-statement p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b-2 border-slate-300 pb-4 sm:flex-row sm:items-end dark:border-white/15">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-700 dark:text-indigo-300 print:text-black">
              {t.statementEyebrow}
            </p>
            <h3 className="mt-1 text-2xl font-extrabold text-slate-950 dark:text-white print:text-black">
              {t.statementHeading}
            </h3>
          </div>
          <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 print:text-black sm:text-right">
            <p>
              {t.periodLabel}:{" "}
              <span className="font-mono font-bold">
                {statement.fromDate} {t.toWord} {statement.toDate}
              </span>
            </p>
            <p className="text-xs opacity-80">
              {t.totalEntriesLabel}:{" "}
              {statement.milkLogs.length +
                statement.basicNeedsExpenses.length +
                statement.entertainmentExpenses.length}
            </p>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-300 bg-slate-50 p-3 dark:border-white/15 dark:bg-white/5 print:bg-white">
            <p className="text-xs font-bold uppercase text-slate-600 dark:text-slate-400 print:text-black">
              {t.milkLabel} ({statement.milkLiters.toFixed(1)} L)
            </p>
            <p className="mt-1 font-mono text-lg font-extrabold text-slate-950 dark:text-white print:text-black">
              {formatMoney(statement.milkTotal)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-300 bg-slate-50 p-3 dark:border-white/15 dark:bg-white/5 print:bg-white">
            <p className="text-xs font-bold uppercase text-slate-600 dark:text-slate-400 print:text-black">
              {t.basicNeeds}
            </p>
            <p className="mt-1 font-mono text-lg font-extrabold text-slate-950 dark:text-white print:text-black">
              {formatMoney(statement.basicNeedsTotal)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-300 bg-slate-50 p-3 dark:border-white/15 dark:bg-white/5 print:bg-white">
            <p className="text-xs font-bold uppercase text-slate-600 dark:text-slate-400 print:text-black">
              {t.entertainment}
            </p>
            <p className="mt-1 font-mono text-lg font-extrabold text-slate-950 dark:text-white print:text-black">
              {formatMoney(statement.entertainmentTotal)}
            </p>
          </div>
          <div className="rounded-xl border-2 border-slate-900 bg-slate-900 p-3 text-white dark:border-white dark:bg-white dark:text-slate-950 print:border-black print:bg-white print:text-black">
            <p className="text-xs font-bold uppercase opacity-80">
              {t.grandTotalLabel}
            </p>
            <p className="mt-1 font-mono text-xl font-extrabold">
              {formatMoney(statement.grandTotal)}
            </p>
          </div>
        </div>

        {/* Category Subtotals */}
        <div className="mt-6">
          <h4 className="mb-2 text-base font-bold text-slate-950 dark:text-white print:text-black">
            {t.categorySubtotalsHeading}
          </h4>
          {statement.categorySubtotals.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">{t.noTxRange}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-300 dark:border-white/15 print:border-black">
                    <th className="py-2 pr-3 font-bold">{t.categoryCol}</th>
                    <th className="py-2 pr-3 font-bold">{t.entriesCol}</th>
                    <th className="py-2 pr-3 font-bold">{t.shareCol}</th>
                    <th className="py-2 text-right font-bold">{t.subtotalCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {statement.categorySubtotals.map((cat) => (
                    <tr
                      key={cat.name}
                      className="border-b border-slate-200 dark:border-white/10 print:border-slate-300"
                    >
                      <td className="py-2 pr-3 font-semibold">
                        {cat.group === "MILK"
                          ? t.milkLabel
                          : getCategoryLabel(cat.name, lang)}
                      </td>
                      <td className="py-2 pr-3 font-mono">{cat.count}</td>
                      <td className="py-2 pr-3 font-mono">{cat.percent.toFixed(1)}%</td>
                      <td className="py-2 text-right font-mono font-bold">
                        {formatMoney(cat.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Milk Entries Table */}
        <div className="mt-6">
          <h4 className="mb-2 text-base font-bold text-slate-950 dark:text-white print:text-black">
            {t.milkEntriesHeading} ({statement.milkLogs.length})
          </h4>
          {statement.milkLogs.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">{t.noMilkRange}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-300 dark:border-white/15 print:border-black">
                    <th className="py-2 pr-3 font-bold">{t.dateCol}</th>
                    <th className="py-2 pr-3 font-bold">{t.quantityCol}</th>
                    <th className="py-2 pr-3 font-bold">{t.rateAppliedCol}</th>
                    <th className="py-2 pr-3 font-bold">{t.notesCol}</th>
                    <th className="py-2 text-right font-bold">{t.amountCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {statement.milkLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-slate-200 dark:border-white/10 print:border-slate-300"
                    >
                      <td className="py-2 pr-3 font-mono">{log.date.slice(0, 10)}</td>
                      <td className="py-2 pr-3 font-mono font-semibold">
                        {log.quantityLiters} L
                      </td>
                      <td className="py-2 pr-3 font-mono">
                        {formatMoney(log.rateApplied)}/L
                      </td>
                      <td className="py-2 pr-3">{log.notes ?? "—"}</td>
                      <td className="py-2 text-right font-mono font-bold">
                        {formatMoney(log.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Basic Needs Table */}
        <div className="mt-6">
          <h4 className="mb-2 text-base font-bold text-slate-950 dark:text-white print:text-black">
            {t.basicNeedsHeading} ({statement.basicNeedsExpenses.length})
          </h4>
          {statement.basicNeedsExpenses.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.noBasicNeedsRange}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-300 dark:border-white/15 print:border-black">
                    <th className="py-2 pr-3 font-bold">{t.dateCol}</th>
                    <th className="py-2 pr-3 font-bold">{t.titleCol}</th>
                    <th className="py-2 pr-3 font-bold">{t.categoryCol}</th>
                    <th className="py-2 pr-3 font-bold">{t.notesCol}</th>
                    <th className="py-2 text-right font-bold">{t.amountCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {statement.basicNeedsExpenses.map((exp) => (
                    <tr
                      key={exp.id}
                      className="border-b border-slate-200 dark:border-white/10 print:border-slate-300"
                    >
                      <td className="py-2 pr-3 font-mono">{exp.date.slice(0, 10)}</td>
                      <td className="py-2 pr-3 font-semibold">{exp.title}</td>
                      <td className="py-2 pr-3">
                        {getCategoryLabel(exp.category, lang)}
                      </td>
                      <td className="py-2 pr-3">{exp.notes ?? "—"}</td>
                      <td className="py-2 text-right font-mono font-bold">
                        {formatMoney(exp.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Entertainment Table */}
        <div className="mt-6">
          <h4 className="mb-2 text-base font-bold text-slate-950 dark:text-white print:text-black">
            {t.entertainmentHeading} ({statement.entertainmentExpenses.length})
          </h4>
          {statement.entertainmentExpenses.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.noEntertainmentRange}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-300 dark:border-white/15 print:border-black">
                    <th className="py-2 pr-3 font-bold">{t.dateCol}</th>
                    <th className="py-2 pr-3 font-bold">{t.titleCol}</th>
                    <th className="py-2 pr-3 font-bold">{t.categoryCol}</th>
                    <th className="py-2 pr-3 font-bold">{t.notesCol}</th>
                    <th className="py-2 text-right font-bold">{t.amountCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {statement.entertainmentExpenses.map((exp) => (
                    <tr
                      key={exp.id}
                      className="border-b border-slate-200 dark:border-white/10 print:border-slate-300"
                    >
                      <td className="py-2 pr-3 font-mono">{exp.date.slice(0, 10)}</td>
                      <td className="py-2 pr-3 font-semibold">{exp.title}</td>
                      <td className="py-2 pr-3">
                        {getCategoryLabel(exp.category, lang)}
                      </td>
                      <td className="py-2 pr-3">{exp.notes ?? "—"}</td>
                      <td className="py-2 text-right font-mono font-bold">
                        {formatMoney(exp.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Final Grand Total Footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t-2 border-slate-900 pt-4 dark:border-white print:border-black">
          <span className="text-base font-bold uppercase tracking-wide">
            {t.finalGrandTotal} ({statement.fromDate} {t.toWord} {statement.toDate})
          </span>
          <span className="font-mono text-2xl font-extrabold">
            {formatMoney(statement.grandTotal)}
          </span>
        </div>
      </article>
    </section>
  );
}
