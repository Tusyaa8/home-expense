"use client";

import { useState, useTransition } from "react";
import { PlusCircle, Home, Sparkles, AlertCircle } from "lucide-react";
import {
  CATEGORIES_BY_GROUP,
  formatMoney,
  type ExpenseGroup,
} from "@/lib/categories";
import { getCategoryLabel, UI_TEXT } from "@/lib/i18n";
import { usePreferences } from "./PreferencesProvider";
import { addExpenseAction } from "@/app/actions";

interface AddExpenseFormProps {
  todayIso: string;
}

export function AddExpenseForm({ todayIso }: AddExpenseFormProps) {
  const { lang } = usePreferences();
  const t = UI_TEXT[lang];
  const [isPending, startTransition] = useTransition();

  const [group, setGroup] = useState<ExpenseGroup>("BASIC_NEEDS");
  const [category, setCategory] = useState<string>(
    CATEGORIES_BY_GROUP.BASIC_NEEDS[0].id
  );
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayIso);
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleGroupChange = (nextGroup: ExpenseGroup) => {
    setGroup(nextGroup);
    setCategory(CATEGORIES_BY_GROUP[nextGroup][0].id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const parsedAmount = Number.parseFloat(amount);
    if (!title.trim()) {
      setFeedback({ type: "err", text: t.errEnterTitle });
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFeedback({ type: "err", text: t.errValidAmount });
      return;
    }

    const savedTitle = title.trim();
    const savedCategoryLabel = getCategoryLabel(category, lang);
    startTransition(async () => {
      const res = await addExpenseAction({
        title: savedTitle,
        amount: parsedAmount,
        group,
        category,
        date,
        notes: notes.trim() || undefined,
      });
      if (!res.ok) {
        setFeedback({ type: "err", text: res.error ?? "Failed to save expense." });
      } else {
        setTitle("");
        setAmount("");
        setNotes("");
        setFeedback({
          type: "ok",
          text: `${savedTitle} — ${formatMoney(parsedAmount)} (${savedCategoryLabel})`,
        });
      }
    });
  };

  return (
    <section className="glass-card p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-300">
            <PlusCircle className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
              {t.addExpenseTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t.addExpenseSubtitle}
            </p>
          </div>
        </div>

        {/* Group Segmented Toggle */}
        <div className="grid grid-cols-2 gap-2 rounded-xl border-2 border-slate-300 bg-slate-100 p-1 dark:border-white/15 dark:bg-slate-950/70">
          <button
            type="button"
            onClick={() => handleGroupChange("BASIC_NEEDS")}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold transition ${
              group === "BASIC_NEEDS"
                ? "bg-emerald-700 text-white shadow-sm"
                : "text-slate-800 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-white/10"
            }`}
          >
            <Home className="h-4 w-4" />
            <span>{t.basicNeeds}</span>
          </button>
          <button
            type="button"
            onClick={() => handleGroupChange("ENTERTAINMENT")}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold transition ${
              group === "ENTERTAINMENT"
                ? "bg-violet-700 text-white shadow-sm"
                : "text-slate-800 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-white/10"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>{t.entertainment}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {/* Category Selector Pills */}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-800 dark:text-slate-200">
            {t.selectCategory}
          </p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES_BY_GROUP[group].map((cat) => {
              const selected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[44px] rounded-xl border-2 px-3.5 py-2 text-sm font-semibold transition ${
                    selected
                      ? group === "BASIC_NEEDS"
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-violet-700 bg-violet-700 text-white"
                      : "border-slate-300 bg-slate-50 text-slate-900 hover:border-slate-400 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
                  }`}
                >
                  {getCategoryLabel(cat.id, lang)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label
              htmlFor="expense-title"
              className="mb-1.5 block text-sm font-bold text-slate-800 dark:text-slate-200"
            >
              {t.expenseTitle}
            </label>
            <input
              id="expense-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                group === "BASIC_NEEDS"
                  ? t.expenseTitlePlaceholderNeeds
                  : t.expenseTitlePlaceholderEnt
              }
              className="input-field"
              required
            />
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="expense-amount"
              className="mb-1.5 block text-sm font-bold text-slate-800 dark:text-slate-200"
            >
              {t.amountLabel}
            </label>
            <input
              id="expense-amount"
              type="number"
              step="any"
              inputMode="decimal"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="input-field font-mono"
              required
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="expense-date"
              className="mb-1.5 block text-sm font-bold text-slate-800 dark:text-slate-200"
            >
              {t.dateLabel}
            </label>
            <input
              id="expense-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
              required
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="expense-notes"
              className="mb-1.5 block text-sm font-bold text-slate-800 dark:text-slate-200"
            >
              {t.notesOptional}
            </label>
            <input
              id="expense-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.notesPlaceholder}
              className="input-field"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className={`touch-btn shrink-0 text-white shadow-sm ${
              group === "BASIC_NEEDS"
                ? "bg-emerald-700 hover:bg-emerald-800"
                : "bg-violet-700 hover:bg-violet-800"
            }`}
          >
            <PlusCircle className="h-5 w-5" />
            <span>{isPending ? t.saving : t.saveExpense}</span>
          </button>
        </div>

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
      </form>
    </section>
  );
}
