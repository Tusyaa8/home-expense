export type ExpenseGroup = "BASIC_NEEDS" | "ENTERTAINMENT";

export interface CategoryMeta {
  id: string;
  label: string;
  group: ExpenseGroup;
  color: string;
  badgeBg: string;
}

export const EXPENSE_GROUPS: Record<
  ExpenseGroup,
  { label: string; shortLabel: string; accent: string }
> = {
  BASIC_NEEDS: {
    label: "Basic Needs",
    shortLabel: "Basic Needs",
    accent: "#059669",
  },
  ENTERTAINMENT: {
    label: "Entertainment",
    shortLabel: "Entertainment",
    accent: "#7c3aed",
  },
};

export const CATEGORIES: CategoryMeta[] = [
  // Basic Needs (10)
  {
    id: "Groceries",
    label: "Groceries",
    group: "BASIC_NEEDS",
    color: "#059669",
    badgeBg:
      "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  },
  {
    id: "Vegetables & Fruits",
    label: "Vegetables & Fruits",
    group: "BASIC_NEEDS",
    color: "#16a34a",
    badgeBg:
      "bg-green-50 text-green-800 border-green-300 dark:bg-green-500/15 dark:text-green-300 dark:border-green-500/30",
  },
  {
    id: "Electricity",
    label: "Electricity",
    group: "BASIC_NEEDS",
    color: "#d97706",
    badgeBg:
      "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  },
  {
    id: "Water",
    label: "Water",
    group: "BASIC_NEEDS",
    color: "#0284c7",
    badgeBg:
      "bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
  },
  {
    id: "Cooking Gas (LPG)",
    label: "Cooking Gas (LPG)",
    group: "BASIC_NEEDS",
    color: "#ea580c",
    badgeBg:
      "bg-orange-50 text-orange-800 border-orange-300 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30",
  },
  {
    id: "Internet & Mobile",
    label: "Internet & Mobile",
    group: "BASIC_NEEDS",
    color: "#2563eb",
    badgeBg:
      "bg-blue-50 text-blue-800 border-blue-300 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
  },
  {
    id: "Rent & Maintenance",
    label: "Rent & Maintenance",
    group: "BASIC_NEEDS",
    color: "#0d9488",
    badgeBg:
      "bg-teal-50 text-teal-800 border-teal-300 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30",
  },
  {
    id: "Healthcare & Medicine",
    label: "Healthcare & Medicine",
    group: "BASIC_NEEDS",
    color: "#dc2626",
    badgeBg:
      "bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
  },
  {
    id: "Fuel & Transport",
    label: "Fuel & Transport",
    group: "BASIC_NEEDS",
    color: "#ca8a04",
    badgeBg:
      "bg-yellow-50 text-yellow-900 border-yellow-300 dark:bg-yellow-500/15 dark:text-yellow-300 dark:border-yellow-500/30",
  },
  {
    id: "Household Supplies",
    label: "Household Supplies",
    group: "BASIC_NEEDS",
    color: "#0891b2",
    badgeBg:
      "bg-cyan-50 text-cyan-800 border-cyan-300 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30",
  },

  // Entertainment (5)
  {
    id: "Dining Out",
    label: "Dining Out",
    group: "ENTERTAINMENT",
    color: "#db2777",
    badgeBg:
      "bg-pink-50 text-pink-800 border-pink-300 dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-500/30",
  },
  {
    id: "Movies & Streaming",
    label: "Movies & Streaming",
    group: "ENTERTAINMENT",
    color: "#7c3aed",
    badgeBg:
      "bg-violet-50 text-violet-800 border-violet-300 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30",
  },
  {
    id: "Outings & Trips",
    label: "Outings & Trips",
    group: "ENTERTAINMENT",
    color: "#4f46e5",
    badgeBg:
      "bg-indigo-50 text-indigo-800 border-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
  },
  {
    id: "Shopping & Gifts",
    label: "Shopping & Gifts",
    group: "ENTERTAINMENT",
    color: "#c026d3",
    badgeBg:
      "bg-fuchsia-50 text-fuchsia-800 border-fuchsia-300 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 dark:border-fuchsia-500/30",
  },
  {
    id: "Other",
    label: "Other",
    group: "ENTERTAINMENT",
    color: "#475569",
    badgeBg:
      "bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/30",
  },
];

export const CATEGORIES_BY_GROUP: Record<ExpenseGroup, CategoryMeta[]> = {
  BASIC_NEEDS: CATEGORIES.filter((c) => c.group === "BASIC_NEEDS"),
  ENTERTAINMENT: CATEGORIES.filter((c) => c.group === "ENTERTAINMENT"),
};

export function getCategoryMeta(category: string): CategoryMeta {
  return (
    CATEGORIES.find((c) => c.id === category) ?? {
      id: category,
      label: category,
      group: "BASIC_NEEDS",
      color: "#475569",
      badgeBg:
        "bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/30",
    }
  );
}

/**
 * Formats amounts strictly in Indian Rupees (₹).
 */
export function formatMoney(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe);
}
