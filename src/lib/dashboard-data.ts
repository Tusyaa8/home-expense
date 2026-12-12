import { prisma } from "./prisma";
import { getCategoryMeta } from "./categories";
import type {
  CategoryBreakdownItem,
  DailySpendPoint,
  DashboardSummary,
  SerializedExpense,
  SerializedMilkLog,
  StatementData,
} from "./types";

export function normalizeMonthParams(
  yearParam?: string | string[],
  monthParam?: string | string[]
): { year: number; month: number } {
  const now = new Date();
  const rawYear = Array.isArray(yearParam) ? yearParam[0] : yearParam;
  const rawMonth = Array.isArray(monthParam) ? monthParam[0] : monthParam;

  const parsedYear = rawYear ? Number.parseInt(rawYear, 10) : now.getFullYear();
  const parsedMonth = rawMonth ? Number.parseInt(rawMonth, 10) : now.getMonth() + 1;

  const year =
    Number.isFinite(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100
      ? parsedYear
      : now.getFullYear();
  const month =
    Number.isFinite(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
      ? parsedMonth
      : now.getMonth() + 1;

  return { year, month };
}

function buildEmptyDailySeries(year: number, month: number): DailySpendPoint[] {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const mm = String(month).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return {
      day,
      dateKey: `${year}-${mm}-${dd}`,
      basicNeeds: 0,
      entertainment: 0,
      milk: 0,
      total: 0,
    };
  });
}

export function buildStatementFromRecords(
  fromDate: string,
  toDate: string,
  expenses: SerializedExpense[],
  milkLogs: SerializedMilkLog[]
): StatementData {
  const basicNeedsExpenses: SerializedExpense[] = [];
  const entertainmentExpenses: SerializedExpense[] = [];
  let basicNeedsTotal = 0;
  let entertainmentTotal = 0;

  const catMap = new Map<
    string,
    {
      group: "BASIC_NEEDS" | "ENTERTAINMENT" | "MILK";
      amount: number;
      count: number;
      color: string;
    }
  >();

  for (const exp of expenses) {
    if (exp.group === "ENTERTAINMENT") {
      entertainmentExpenses.push(exp);
      entertainmentTotal += exp.amount;
    } else {
      basicNeedsExpenses.push(exp);
      basicNeedsTotal += exp.amount;
    }

    const meta = getCategoryMeta(exp.category);
    const existing = catMap.get(exp.category);
    if (existing) {
      existing.amount += exp.amount;
      existing.count += 1;
    } else {
      catMap.set(exp.category, {
        group: exp.group === "ENTERTAINMENT" ? "ENTERTAINMENT" : "BASIC_NEEDS",
        amount: exp.amount,
        count: 1,
        color: meta.color,
      });
    }
  }

  let milkTotal = 0;
  let milkLiters = 0;
  for (const log of milkLogs) {
    milkTotal += log.totalAmount;
    milkLiters += log.quantityLiters;
  }

  if (milkLogs.length > 0) {
    catMap.set("Daily Milk", {
      group: "MILK",
      amount: milkTotal,
      count: milkLogs.length,
      color: "#0284c7",
    });
  }

  const grandTotal = basicNeedsTotal + entertainmentTotal + milkTotal;
  const categorySubtotals: CategoryBreakdownItem[] = Array.from(catMap.entries())
    .map(([name, val]) => ({
      name,
      group: val.group,
      amount: val.amount,
      percent: grandTotal > 0 ? (val.amount / grandTotal) * 100 : 0,
      color: val.color,
      count: val.count,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    fromDate,
    toDate,
    milkLogs,
    basicNeedsExpenses,
    entertainmentExpenses,
    milkTotal,
    milkLiters,
    basicNeedsTotal,
    entertainmentTotal,
    grandTotal,
    categorySubtotals,
  };
}

export async function getStatementForDateRange(
  fromDate: string,
  toDate: string
): Promise<StatementData> {
  const fromMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fromDate.slice(0, 10));
  const toMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(toDate.slice(0, 10));

  if (!fromMatch || !toMatch) {
    throw new Error("Invalid date format. Use YYYY-MM-DD.");
  }

  const start = new Date(
    Date.UTC(
      Number(fromMatch[1]),
      Number(fromMatch[2]) - 1,
      Number(fromMatch[3]),
      0,
      0,
      0,
      0
    )
  );
  const endExclusive = new Date(
    Date.UTC(
      Number(toMatch[1]),
      Number(toMatch[2]) - 1,
      Number(toMatch[3]) + 1,
      0,
      0,
      0,
      0
    )
  );

  const [expenses, milkLogs] = await Promise.all([
    prisma.expense.findMany({
      where: {
        date: {
          gte: start,
          lt: endExclusive,
        },
      },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    }),
    prisma.milkLog.findMany({
      where: {
        date: {
          gte: start,
          lt: endExclusive,
        },
      },
      orderBy: { date: "asc" },
    }),
  ]);

  const serializedExpenses: SerializedExpense[] = expenses.map((e) => ({
    id: e.id,
    title: e.title,
    amount: e.amount,
    group: e.group,
    category: e.category,
    date: e.date.toISOString(),
    notes: e.notes,
    createdAt: e.createdAt.toISOString(),
  }));

  const serializedMilk: SerializedMilkLog[] = milkLogs.map((m) => ({
    id: m.id,
    date: m.date.toISOString(),
    quantityLiters: m.quantityLiters,
    rateApplied: m.rateApplied,
    totalAmount: m.totalAmount,
    notes: m.notes,
    createdAt: m.createdAt.toISOString(),
  }));

  return buildStatementFromRecords(
    fromDate.slice(0, 10),
    toDate.slice(0, 10),
    serializedExpenses,
    serializedMilk
  );
}

export async function getDashboardSummary(
  year: number,
  month: number
): Promise<DashboardSummary> {
  const startOfMonth = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const startOfNextMonth = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const mm = String(month).padStart(2, "0");
  const fromDate = `${year}-${mm}-01`;
  const toDate = `${year}-${mm}-${String(daysInMonth).padStart(2, "0")}`;

  const dailySeries = buildEmptyDailySeries(year, month);
  const emptyStatement = buildStatementFromRecords(fromDate, toDate, [], []);

  if (!process.env.DATABASE_URL) {
    return {
      year,
      month,
      grandTotal: 0,
      milkTotal: 0,
      milkLiters: 0,
      basicNeedsTotal: 0,
      entertainmentTotal: 0,
      basicNeedsCount: 0,
      entertainmentCount: 0,
      milkLogsCount: 0,
      activeRate: null,
      recentRates: [],
      expenses: [],
      milkLogs: [],
      categoryBreakdown: [],
      dailySeries,
      initialStatement: emptyStatement,
      dbConnected: false,
      dbError: "DATABASE_URL is not configured in .env yet.",
    };
  }

  try {
    const [expenses, milkLogs, recentRates] = await Promise.all([
      prisma.expense.findMany({
        where: {
          date: {
            gte: startOfMonth,
            lt: startOfNextMonth,
          },
        },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      }),
      prisma.milkLog.findMany({
        where: {
          date: {
            gte: startOfMonth,
            lt: startOfNextMonth,
          },
        },
        orderBy: { date: "desc" },
      }),
      prisma.milkRate.findMany({
        orderBy: [{ effectiveFrom: "desc" }, { id: "desc" }],
        take: 5,
      }),
    ]);

    let basicNeedsTotal = 0;
    let entertainmentTotal = 0;
    let basicNeedsCount = 0;
    let entertainmentCount = 0;

    for (const exp of expenses) {
      if (exp.group === "ENTERTAINMENT") {
        entertainmentTotal += exp.amount;
        entertainmentCount += 1;
      } else {
        basicNeedsTotal += exp.amount;
        basicNeedsCount += 1;
      }

      const dayIdx = exp.date.getUTCDate() - 1;
      if (dailySeries[dayIdx]) {
        if (exp.group === "ENTERTAINMENT") {
          dailySeries[dayIdx].entertainment += exp.amount;
        } else {
          dailySeries[dayIdx].basicNeeds += exp.amount;
        }
        dailySeries[dayIdx].total += exp.amount;
      }
    }

    let milkTotal = 0;
    let milkLiters = 0;
    for (const log of milkLogs) {
      milkTotal += log.totalAmount;
      milkLiters += log.quantityLiters;

      const dayIdx = log.date.getUTCDate() - 1;
      if (dailySeries[dayIdx]) {
        dailySeries[dayIdx].milk += log.totalAmount;
        dailySeries[dayIdx].total += log.totalAmount;
      }
    }

    const serializedExpenses: SerializedExpense[] = expenses.map((e) => ({
      id: e.id,
      title: e.title,
      amount: e.amount,
      group: e.group,
      category: e.category,
      date: e.date.toISOString(),
      notes: e.notes,
      createdAt: e.createdAt.toISOString(),
    }));

    const serializedMilk: SerializedMilkLog[] = milkLogs.map((m) => ({
      id: m.id,
      date: m.date.toISOString(),
      quantityLiters: m.quantityLiters,
      rateApplied: m.rateApplied,
      totalAmount: m.totalAmount,
      notes: m.notes,
      createdAt: m.createdAt.toISOString(),
    }));

    const initialStatement = buildStatementFromRecords(
      fromDate,
      toDate,
      [...serializedExpenses].reverse(),
      [...serializedMilk].reverse()
    );

    const activeRateRecord = recentRates[0] ?? null;

    return {
      year,
      month,
      grandTotal: basicNeedsTotal + entertainmentTotal + milkTotal,
      milkTotal,
      milkLiters,
      basicNeedsTotal,
      entertainmentTotal,
      basicNeedsCount,
      entertainmentCount,
      milkLogsCount: milkLogs.length,
      activeRate: activeRateRecord
        ? {
            id: activeRateRecord.id,
            ratePerLiter: activeRateRecord.ratePerLiter,
            effectiveFrom: activeRateRecord.effectiveFrom.toISOString(),
            createdAt: activeRateRecord.createdAt.toISOString(),
          }
        : null,
      recentRates: recentRates.map((r) => ({
        id: r.id,
        ratePerLiter: r.ratePerLiter,
        effectiveFrom: r.effectiveFrom.toISOString(),
        createdAt: r.createdAt.toISOString(),
      })),
      expenses: serializedExpenses,
      milkLogs: serializedMilk,
      categoryBreakdown: initialStatement.categorySubtotals,
      dailySeries,
      initialStatement,
      dbConnected: true,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database connection error";
    return {
      year,
      month,
      grandTotal: 0,
      milkTotal: 0,
      milkLiters: 0,
      basicNeedsTotal: 0,
      entertainmentTotal: 0,
      basicNeedsCount: 0,
      entertainmentCount: 0,
      milkLogsCount: 0,
      activeRate: null,
      recentRates: [],
      expenses: [],
      milkLogs: [],
      categoryBreakdown: [],
      dailySeries,
      initialStatement: emptyStatement,
      dbConnected: false,
      dbError: message,
    };
  }
}
