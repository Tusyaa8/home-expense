"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  Search,
  Trash2,
  Pencil,
  Check,
  X,
  Receipt,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  CATEGORIES,
  CATEGORIES_BY_GROUP,
  formatMoney,
  getCategoryMeta,
  type ExpenseGroup,
} from "@/lib/categories";
import { getCategoryLabel, UI_TEXT } from "@/lib/i18n";
import { usePreferences } from "./PreferencesProvider";
import { updateExpenseAction, deleteExpenseAction } from "@/app/actions";
import type { DashboardSummary, SerializedExpense } from "@/lib/types";

interface TransactionLedgerProps {
  summary: DashboardSummary;
}

const PAGE_SIZE = 10;

export function TransactionLedger({ summary }: TransactionLedgerProps) {
  const { lang } = usePreferences();
  const t = UI_TEXT[lang];
  const [isPending, startTransition] = useTransition();

  // Search, Filter & Pagination state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterGroup, setFilterGroup] = useState<"ALL" | ExpenseGroup>("ALL");
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"date_desc" | "amount_desc" | "amount_asc">(
    "date_desc"
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Inline Edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editGroup, setEditGroup] = useState<ExpenseGroup>("BASIC_NEEDS");
  const [editCategory, setEditCategory] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editNotes, setEditNotes] = useState("");

  const availableFilterCategories = useMemo(() => {
    if (filterGroup === "ALL") return CATEGORIES;
    return CATEGORIES_BY_GROUP[filterGroup];
  }, [filterGroup]);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = summary.expenses.filter((exp) => {
      if (filterGroup !== "ALL" && exp.group !== filterGroup) return false;
      if (filterCategory !== "ALL" && exp.category !== filterCategory) return false;
      if (q) {
        const localizedCat = getCategoryLabel(exp.category, lang);
        const hay = `${exp.title} ${exp.category} ${localizedCat} ${exp.notes ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "amount_desc") return b.amount - a.amount;
      if (sortBy === "amount_asc") return a.amount - b.amount;
      return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
    });
  }, [summary.expenses, filterGroup, filterCategory, searchQuery, sortBy, lang]);

  const totalPages = Math.max(1, Math.ceil(filteredExpenses.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterGroup, filterCategory, sortBy, summary.year, summary.month]);

  const paginatedExpenses = useMemo(() => {
    const startIdx = (safePage - 1) * PAGE_SIZE;
    return filteredExpenses.slice(startIdx, startIdx + PAGE_SIZE);
  }, [filteredExpenses, safePage]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((acc, e) => acc + e.amount, 0),
    [filteredExpenses]
  );

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = new Set<number>([1, totalPages, safePage]);
    if (safePage > 1) pages.add(safePage - 1);
    if (safePage < totalPages) pages.add(safePage + 1);
    return Array.from(pages).sort((a, b) => a - b);
  }, [totalPages, safePage]);

  const startEdit = (exp: SerializedExpense) => {
    const validGroup: ExpenseGroup =
      exp.group === "ENTERTAINMENT" ? "ENTERTAINMENT" : "BASIC_NEEDS";
    setErrorMsg(null);
    setEditingId(exp.id);
    setEditTitle(exp.title);
    setEditAmount(String(exp.amount));
    setEditGroup(validGroup);
    setEditCategory(exp.category);
    setEditDate(exp.date.slice(0, 10));
    setEditNotes(exp.notes ?? "");
  };

  const handleSaveEdit = (id: number) => {
    setErrorMsg(null);
    const parsedAmount = Number.parseFloat(editAmount);
    if (!editTitle.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg(t.errValidAmount);
      return;
    }
    startTransition(async () => {
      const res = await updateExpenseAction(id, {
        title: editTitle.trim(),
        amount: parsedAmount,
        group: editGroup,
        category: editCategory,
        date: editDate,
        notes: editNotes.trim() || undefined,
      });
      if (!res.ok) {
        setErrorMsg(res.error ?? "Failed to update expense.");
      } else {
        setEditingId(null);
      }
    });
  };

  const handleDelete = (id: number) => {
    setErrorMsg(null);
    startTransition(async () => {
      const res = await deleteExpenseAction(id);
      if (!res.ok) {
        setErrorMsg(res.error ?? "Failed to delete expense.");
      }
    });
  };

  const rangeStart = filteredExpenses.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredExpenses.length);

  return (
    <section className="glass-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 text-slate-800 dark:border-white/15 dark:bg-white/10 dark:text-white">
            <Receipt className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
              {t.ledgerTitle}
            </h2>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {t.showingOf} {rangeStart}–{rangeEnd} {t.ofText} {filteredExpenses.length} ·{" "}
              {t.subtotalLabel}:{" "}
              <strong className="font-mono text-slate-950 dark:text-white">
                {formatMoney(filteredTotal)}
              </strong>
            </p>
          </div>
        </div>

        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as "date_desc" | "amount_desc" | "amount_asc")
          }
          aria-label="Sort expenses"
          className="min-h-[48px] rounded-xl border-2 border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-900 dark:border-white/15 dark:bg-slate-950/80 dark:text-white"
        >
          <option value="date_desc">{t.sortNewest}</option>
          <option value="amount_desc">{t.sortHighest}</option>
          <option value="amount_asc">{t.sortLowest}</option>
        </select>
      </div>

      {/* Non-overlapping Flex Search & Filters */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="sm:col-span-5">
          <div className="flex min-h-[48px] items-center gap-2.5 rounded-xl border-2 border-slate-300 bg-white px-3.5 transition focus-within:border-indigo-600 focus-within:ring-2 focus-within:ring-indigo-600/20 dark:border-white/15 dark:bg-slate-950/80">
            {searchQuery.length === 0 && (
              <Search
                className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
            )}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="min-w-0 flex-1 bg-transparent py-2 text-base font-medium text-slate-950 placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 text-sm font-bold text-slate-800 hover:bg-slate-200 dark:border-white/15 dark:bg-white/10 dark:text-white"
              >
                <X className="h-4 w-4" />
                <span>{t.clear}</span>
              </button>
            )}
          </div>
        </div>

        <div className="sm:col-span-3">
          <select
            value={filterGroup}
            onChange={(e) => {
              const next = e.target.value as "ALL" | ExpenseGroup;
              setFilterGroup(next);
              setFilterCategory("ALL");
            }}
            aria-label={t.allGroups}
            className="input-field"
          >
            <option value="ALL">{t.allGroups}</option>
            <option value="BASIC_NEEDS">{t.basicNeeds}</option>
            <option value="ENTERTAINMENT">{t.entertainment}</option>
          </select>
        </div>

        <div className="sm:col-span-4">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            aria-label={t.allCategories}
            className="input-field"
          >
            <option value="ALL">{t.allCategories}</option>
            {availableFilterCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {getCategoryLabel(c.id, lang)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {errorMsg && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border-2 border-rose-400 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-950 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-200">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Paginated Ledger List */}
      <div className="mt-4 space-y-3">
        {paginatedExpenses.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 py-10 text-center dark:border-white/15">
            <p className="text-base font-bold text-slate-700 dark:text-slate-300">
              {t.noMatchingExpenses}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t.tryClearFilters}
            </p>
          </div>
        ) : (
          paginatedExpenses.map((exp) => {
            const meta = getCategoryMeta(exp.category);
            const isEditing = editingId === exp.id;

            if (isEditing) {
              return (
                <div
                  key={exp.id}
                  className="space-y-3 rounded-2xl border-2 border-indigo-500 bg-indigo-50/70 p-4 dark:bg-indigo-950/25"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      aria-label={t.expenseTitle}
                      className="input-field sm:col-span-5"
                    />
                    <input
                      type="number"
                      step="any"
                      inputMode="decimal"
                      min="0.01"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      aria-label={t.amountLabel}
                      className="input-field font-mono sm:col-span-3"
                    />
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      aria-label={t.dateLabel}
                      className="input-field sm:col-span-4"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <select
                      value={editGroup}
                      onChange={(e) => {
                        const g = e.target.value as ExpenseGroup;
                        setEditGroup(g);
                        setEditCategory(CATEGORIES_BY_GROUP[g][0].id);
                      }}
                      aria-label="Edit group"
                      className="input-field sm:col-span-4"
                    >
                      <option value="BASIC_NEEDS">{t.basicNeeds}</option>
                      <option value="ENTERTAINMENT">{t.entertainment}</option>
                    </select>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      aria-label="Edit category"
                      className="input-field sm:col-span-4"
                    >
                      {CATEGORIES_BY_GROUP[editGroup].map((c) => (
                        <option key={c.id} value={c.id}>
                          {getCategoryLabel(c.id, lang)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder={t.notesOptional}
                      aria-label={t.notesOptional}
                      className="input-field sm:col-span-4"
                    />
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="touch-btn border-2 border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <X className="h-4 w-4" />
                      <span>{t.cancel}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSaveEdit(exp.id)}
                      className="touch-btn bg-indigo-700 text-white hover:bg-indigo-800"
                    >
                      <Check className="h-4 w-4" />
                      <span>{t.saveChanges}</span>
                    </button>
                  </div>
                </div>
              );
            }

            const groupLabel =
              exp.group === "ENTERTAINMENT" ? t.entertainment : t.basicNeeds;

            return (
              <div
                key={exp.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3.5 sm:flex-row sm:items-center dark:border-white/10 dark:bg-white/[0.03]"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: meta.color }}
                    />
                    <span className="text-base font-bold text-slate-950 dark:text-white">
                      {exp.title}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.badgeBg}`}
                    >
                      {getCategoryLabel(exp.category, lang)}
                    </span>
                    <span className="rounded-lg border border-slate-300 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-300">
                      {groupLabel}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                    <span className="font-mono">{exp.date.slice(0, 10)}</span>
                    {exp.notes && (
                      <>
                        <span>·</span>
                        <span>{exp.notes}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                  <span className="font-mono text-xl font-extrabold text-slate-950 dark:text-white">
                    {formatMoney(exp.amount)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => startEdit(exp)}
                      className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border-2 border-indigo-300 bg-indigo-50 px-3.5 text-sm font-bold text-indigo-900 transition hover:bg-indigo-100 disabled:opacity-50 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-200"
                    >
                      <Pencil className="h-4 w-4" />
                      <span>{t.edit}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(exp.id)}
                      className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border-2 border-rose-300 bg-rose-50 px-3.5 text-sm font-bold text-rose-900 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>{t.delete}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Senior-Friendly Pagination Controls */}
      {totalPages > 1 && (
        <nav
          aria-label="Ledger pagination"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-slate-200 pt-4 dark:border-white/10"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="touch-btn border-2 border-slate-300 bg-white text-slate-900 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/15 dark:bg-slate-900 dark:text-white"
          >
            <ChevronLeft className="h-5 w-5" />
            <span>{t.previousPage}</span>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {pageNumbers.map((pageNum, idx) => {
              const prevNum = pageNumbers[idx - 1];
              const showEllipsis = prevNum !== undefined && pageNum - prevNum > 1;
              const isCurrent = pageNum === safePage;
              return (
                <div key={pageNum} className="flex items-center gap-2">
                  {showEllipsis && (
                    <span className="px-1 text-base font-bold text-slate-500">
                      ...
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`min-h-[48px] rounded-xl border-2 px-4 text-base font-bold transition ${
                      isCurrent
                        ? "border-indigo-700 bg-indigo-700 text-white shadow-sm"
                        : "border-slate-300 bg-white text-slate-900 hover:bg-slate-100 dark:border-white/15 dark:bg-slate-900 dark:text-white"
                    }`}
                  >
                    {t.pageWord} {pageNum}
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="touch-btn border-2 border-slate-300 bg-white text-slate-900 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/15 dark:bg-slate-900 dark:text-white"
          >
            <span>{t.nextPage}</span>
            <ChevronRight className="h-5 w-5" />
          </button>
        </nav>
      )}
    </section>
  );
}
