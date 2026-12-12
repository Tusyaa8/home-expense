import type { ExpenseGroup } from "./categories";

export interface SerializedExpense {
  id: number;
  title: string;
  amount: number;
  group: ExpenseGroup | string;
  category: string;
  date: string;
  notes: string | null;
  createdAt: string;
}

export interface SerializedMilkLog {
  id: number;
  date: string;
  quantityLiters: number;
  rateApplied: number;
  totalAmount: number;
  notes: string | null;
  createdAt: string;
}

export interface SerializedMilkRate {
  id: number;
  ratePerLiter: number;
  effectiveFrom: string;
  createdAt: string;
}

export interface CategoryBreakdownItem {
  name: string;
  group: "BASIC_NEEDS" | "ENTERTAINMENT" | "MILK";
  amount: number;
  percent: number;
  color: string;
  count: number;
}

export interface DailySpendPoint {
  day: number;
  dateKey: string;
  basicNeeds: number;
  entertainment: number;
  milk: number;
  total: number;
}

export interface StatementData {
  fromDate: string; // YYYY-MM-DD
  toDate: string;   // YYYY-MM-DD
  milkLogs: SerializedMilkLog[];
  basicNeedsExpenses: SerializedExpense[];
  entertainmentExpenses: SerializedExpense[];
  milkTotal: number;
  milkLiters: number;
  basicNeedsTotal: number;
  entertainmentTotal: number;
  grandTotal: number;
  categorySubtotals: CategoryBreakdownItem[];
}

export interface DashboardSummary {
  year: number;
  month: number; // 1-12
  grandTotal: number;
  milkTotal: number;
  milkLiters: number;
  basicNeedsTotal: number;
  entertainmentTotal: number;
  basicNeedsCount: number;
  entertainmentCount: number;
  milkLogsCount: number;
  activeRate: SerializedMilkRate | null;
  recentRates: SerializedMilkRate[];
  expenses: SerializedExpense[];
  milkLogs: SerializedMilkLog[];
  categoryBreakdown: CategoryBreakdownItem[];
  dailySeries: DailySpendPoint[];
  initialStatement: StatementData;
  dbConnected: boolean;
  dbError?: string;
}
