"use client";

import { useState, useTransition } from "react";
import {
  Milk,
  Droplets,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Calendar,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { formatMoney } from "@/lib/categories";
import { UI_TEXT } from "@/lib/i18n";
import { usePreferences } from "./PreferencesProvider";
import {
  upsertMilkLogAction,
  setMilkRateAction,
  deleteMilkLogAction,
} from "@/app/actions";
import type { DashboardSummary, SerializedMilkLog } from "@/lib/types";

interface MilkTrackerWidgetProps {
  summary: DashboardSummary;
  todayIso: string;
}

const PRESET_QUANTITIES = [0.5, 1.0, 1.5, 2.0];

export function MilkTrackerWidget({ summary, todayIso }: MilkTrackerWidgetProps) {
  const { lang } = usePreferences();
  const t = UI_TEXT[lang];
  const [isPending, startTransition] = useTransition();

  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [customQty, setCustomQty] = useState("1");
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const [editingRate, setEditingRate] = useState(summary.activeRate === null);
  const [rateInput, setRateInput] = useState(
    summary.activeRate ? String(summary.activeRate.ratePerLiter) : "60"
  );

  const activeRate = summary.activeRate?.ratePerLiter ?? null;
  const parsedQty = Number.parseFloat(customQty);
  const previewCost =
    activeRate !== null && Number.isFinite(parsedQty) && parsedQty > 0
      ? parsedQty * activeRate
      : null;

  const existingForDate: SerializedMilkLog | undefined = summary.milkLogs.find(
    (log) => log.date.slice(0, 10) === selectedDate
  );

  const handleLogMilk = (qty: number) => {
    setFeedback(null);
    if (!Number.isFinite(qty) || qty <= 0) {
      setFeedback({ type: "err", text: t.errValidQty });
      return;
    }
    if (activeRate === null) {
      setEditingRate(true);
      setFeedback({ type: "err", text: t.errSetRateFirst });
      return;
    }

    startTransition(async () => {
      const res = await upsertMilkLogAction({
        date: selectedDate,
        quantityLiters: qty,
        notes: notes.trim() || undefined,
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error ?? "Failed to save milk entry." });
      } else {
        setNotes("");
        setFeedback({
          type: "ok",
          text: `${selectedDate}: ${qty} L × ${formatMoney(activeRate)}/L = ${formatMoney(qty * activeRate)}`,
        });
      }
    });
  };

  const handleSaveRate = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const rate = Number.parseFloat(rateInput);
    if (!Number.isFinite(rate) || rate <= 0) {
      setFeedback({ type: "err", text: t.errValidRate });
      return;
    }

    startTransition(async () => {
      const res = await setMilkRateAction({ ratePerLiter: rate });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error ?? "Failed to update milk rate." });
      } else {
        setEditingRate(false);
        setFeedback({
          type: "ok",
          text: `${formatMoney(rate)}/L — ${t.okRateSaved}`,
        });
      }
    });
  };

  const handleDeleteLog = (id: number) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteMilkLogAction(id);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error ?? "Failed to delete milk log." });
      }
    });
  };

  return (
    <aside className="glass-card flex flex-col gap-5 p-5">
      {/* Header + Active Rate Button */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-300 bg-sky-100 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/20 dark:text-sky-300">
            <Milk className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
              {t.milkTrackerTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t.milkTrackerSubtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEditingRate((v) => !v)}
          className="touch-btn border-2 border-sky-400 bg-sky-50 text-sky-900 hover:bg-sky-100 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-200 dark:hover:bg-sky-500/25"
        >
          <Droplets className="h-4 w-4" />
          <span>
            {activeRate !== null
              ? `${t.ratePrefix}: ${formatMoney(activeRate)}/L`
              : t.setRate}
          </span>
          <Pencil className="h-4 w-4" />
        </button>
      </div>

      {/* Rate Editor Panel */}
      {editingRate && (
        <form
          onSubmit={handleSaveRate}
          className="space-y-3 rounded-2xl border-2 border-sky-400 bg-sky-50/90 p-4 dark:border-sky-500/40 dark:bg-sky-950/30"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-base font-bold text-sky-950 dark:text-sky-200">
              {t.setNewMilkRate}
            </span>
            {activeRate !== null && (
              <button
                type="button"
                onClick={() => setEditingRate(false)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200"
              >
                <X className="h-4 w-4" />
                <span>{t.close}</span>
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="number"
              step="any"
              inputMode="decimal"
              min="0.01"
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              placeholder="e.g. 60 or 62.5"
              className="input-field font-mono"
              required
            />
            <button
              type="submit"
              disabled={isPending}
              className="touch-btn shrink-0 bg-sky-700 text-white hover:bg-sky-800"
            >
              <Check className="h-5 w-5" />
              <span>{t.saveNewRate}</span>
            </button>
          </div>

          <p className="flex items-start gap-2 text-sm font-medium text-sky-900 dark:text-sky-200">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t.rateHistoryHint}</span>
          </p>

          {summary.recentRates.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>{t.previousRates}</span>
              {summary.recentRates.slice(0, 3).map((r) => (
                <span
                  key={r.id}
                  className="rounded-lg border border-sky-300 bg-white px-2 py-0.5 font-mono font-semibold dark:border-white/15 dark:bg-slate-900"
                >
                  {formatMoney(r.ratePerLiter)} ({r.effectiveFrom.slice(0, 10)})
                </span>
              ))}
            </div>
          )}
        </form>
      )}

      {/* Date Selector & Existing Entry Status */}
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label
            htmlFor="milk-log-date"
            className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            <Calendar className="h-5 w-5 text-sky-700 dark:text-sky-400" />
            <span>{t.milkLogDate}</span>
          </label>
          <input
            id="milk-log-date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input-field sm:w-auto"
          />
        </div>

        {existingForDate && (
          <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-200">
            {t.alreadyLoggedPrefix} {selectedDate}:{" "}
            <span className="font-mono font-bold">
              {existingForDate.quantityLiters} L
            </span>{" "}
            @ {formatMoney(existingForDate.rateApplied)}/L ={" "}
            <span className="font-mono font-bold">
              {formatMoney(existingForDate.totalAmount)}
            </span>
            . {t.tapToUpdateDate}
          </div>
        )}

        {/* One-Click Presets */}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-800 dark:text-slate-200">
            {t.oneTapMilkQty}
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {PRESET_QUANTITIES.map((qty) => (
              <button
                key={qty}
                type="button"
                disabled={isPending}
                onClick={() => handleLogMilk(qty)}
                className="flex min-h-[60px] flex-col items-center justify-center rounded-xl border-2 border-slate-300 bg-slate-50 px-2 py-2 text-center transition hover:border-sky-600 hover:bg-sky-50 active:scale-[0.98] disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:hover:border-sky-400 dark:hover:bg-sky-500/15"
              >
                <span className="font-mono text-lg font-extrabold text-slate-950 dark:text-white">
                  {qty} L
                </span>
                {activeRate !== null && (
                  <span className="font-mono text-xs font-semibold text-sky-800 dark:text-sky-300">
                    {formatMoney(qty * activeRate)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Quantity + Notes */}
        <div className="space-y-3 rounded-2xl border-2 border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
          <label
            htmlFor="milk-custom-qty"
            className="block text-sm font-bold text-slate-800 dark:text-slate-200"
          >
            {t.customLitresLabel}
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="milk-custom-qty"
              type="number"
              step="any"
              inputMode="decimal"
              min="0.01"
              value={customQty}
              onChange={(e) => setCustomQty(e.target.value)}
              placeholder="e.g. 1, 2 or 1.5"
              className="input-field font-mono sm:flex-1"
            />
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleLogMilk(parsedQty)}
              className="touch-btn shrink-0 bg-sky-700 text-white shadow-sm hover:bg-sky-800"
            >
              <Plus className="h-5 w-5" />
              <span>
                {previewCost !== null
                  ? `${t.saveWithAmount} (${formatMoney(previewCost)})`
                  : t.saveMilk}
              </span>
            </button>
          </div>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t.milkNotePlaceholder}
            aria-label={t.notesOptional}
            className="input-field"
          />
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border-2 px-4 py-3 text-sm font-semibold ${
            feedback.type === "ok"
              ? "border-emerald-400 bg-emerald-50 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-200"
              : "border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-200"
          }`}
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Recent Milk Logs */}
      <div className="border-t-2 border-slate-200 pt-4 dark:border-white/10">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            {t.milkEntriesThisMonth} ({summary.milkLogs.length})
          </h3>
          <span className="font-mono text-sm font-bold text-sky-800 dark:text-sky-300">
            {summary.milkLiters.toFixed(1)} L · {formatMoney(summary.milkTotal)}
          </span>
        </div>

        <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
          {summary.milkLogs.length === 0 ? (
            <p className="rounded-xl border-2 border-dashed border-slate-300 py-6 text-center text-base font-medium text-slate-600 dark:border-white/15 dark:text-slate-400">
              {t.noMilkEntries}
            </p>
          ) : (
            summary.milkLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col justify-between gap-2 rounded-xl border-2 border-slate-200 bg-slate-50 px-3.5 py-3 sm:flex-row sm:items-center dark:border-white/10 dark:bg-white/[0.03]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-base font-bold text-slate-950 dark:text-white">
                      {log.date.slice(0, 10)}
                    </span>
                    <span className="rounded-lg bg-sky-100 px-2 py-0.5 font-mono text-sm font-bold text-sky-900 dark:bg-sky-500/20 dark:text-sky-200">
                      {log.quantityLiters} L
                    </span>
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                      @ {formatMoney(log.rateApplied)}/L
                    </span>
                  </div>
                  {log.notes && (
                    <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                      {log.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="font-mono text-base font-extrabold text-slate-950 dark:text-white">
                    {formatMoney(log.totalAmount)}
                  </span>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDeleteLog(log.id)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 text-sm font-semibold text-rose-800 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>{t.delete}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
