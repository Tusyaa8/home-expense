"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { isAuthenticatedSession } from "@/lib/auth";
import { getStatementForDateRange } from "@/lib/dashboard-data";
import type { ExpenseGroup } from "@/lib/categories";
import type { StatementData } from "@/lib/types";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

export interface StatementActionResult {
  ok: boolean;
  data?: StatementData;
  error?: string;
}

function parseUtcDate(dateStr: string): Date {
  const clean = dateStr.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean);
  if (!match) {
    const now = new Date();
    return new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
  }
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10) - 1;
  const day = Number.parseInt(match[3], 10);
  return new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
}

export async function addExpenseAction(input: {
  title: string;
  amount: number;
  group: ExpenseGroup;
  category: string;
  date: string;
  notes?: string;
}): Promise<ActionResult> {
  try {
    if (!(await isAuthenticatedSession())) {
      return { ok: false, error: "Session expired. Please sign in again." };
    }
    const title = input.title.trim();
    if (!title) return { ok: false, error: "Title is required." };
    if (!Number.isFinite(input.amount) || input.amount <= 0) {
      return { ok: false, error: "Amount must be greater than zero." };
    }
    const group: ExpenseGroup =
      input.group === "ENTERTAINMENT" ? "ENTERTAINMENT" : "BASIC_NEEDS";

    await prisma.expense.create({
      data: {
        title,
        amount: Math.round(input.amount * 100) / 100,
        group,
        category: input.category.trim() || "Groceries",
        date: parseUtcDate(input.date),
        notes: input.notes?.trim() || null,
      },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to add expense.",
    };
  }
}

export async function updateExpenseAction(
  id: number,
  input: {
    title: string;
    amount: number;
    group: ExpenseGroup;
    category: string;
    date: string;
    notes?: string;
  }
): Promise<ActionResult> {
  try {
    if (!(await isAuthenticatedSession())) {
      return { ok: false, error: "Session expired. Please sign in again." };
    }
    const title = input.title.trim();
    if (!title) return { ok: false, error: "Title is required." };
    if (!Number.isFinite(input.amount) || input.amount <= 0) {
      return { ok: false, error: "Amount must be greater than zero." };
    }
    const group: ExpenseGroup =
      input.group === "ENTERTAINMENT" ? "ENTERTAINMENT" : "BASIC_NEEDS";

    await prisma.expense.update({
      where: { id },
      data: {
        title,
        amount: Math.round(input.amount * 100) / 100,
        group,
        category: input.category.trim() || "Groceries",
        date: parseUtcDate(input.date),
        notes: input.notes?.trim() || null,
      },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update expense.",
    };
  }
}

export async function deleteExpenseAction(id: number): Promise<ActionResult> {
  try {
    if (!(await isAuthenticatedSession())) {
      return { ok: false, error: "Session expired. Please sign in again." };
    }
    await prisma.expense.delete({ where: { id } });
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete expense.",
    };
  }
}

/**
 * Inserts a new MilkRate record.
 * NEVER updates or recalculates past MilkLog rows so historical rates remain immutable.
 */
export async function setMilkRateAction(input: {
  ratePerLiter: number;
}): Promise<ActionResult> {
  try {
    if (!(await isAuthenticatedSession())) {
      return { ok: false, error: "Session expired. Please sign in again." };
    }
    if (!Number.isFinite(input.ratePerLiter) || input.ratePerLiter <= 0) {
      return { ok: false, error: "Rate per liter must be greater than zero." };
    }

    await prisma.milkRate.create({
      data: {
        ratePerLiter: Math.round(input.ratePerLiter * 100) / 100,
        effectiveFrom: new Date(),
      },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update milk rate.",
    };
  }
}

/**
 * Snapshots the active MilkRate into MilkLog.rateApplied and MilkLog.totalAmount at creation/update time.
 */
export async function upsertMilkLogAction(input: {
  date: string;
  quantityLiters: number;
  notes?: string;
}): Promise<ActionResult> {
  try {
    if (!(await isAuthenticatedSession())) {
      return { ok: false, error: "Session expired. Please sign in again." };
    }
    if (!Number.isFinite(input.quantityLiters) || input.quantityLiters <= 0) {
      return { ok: false, error: "Quantity must be greater than zero." };
    }

    const activeRate = await prisma.milkRate.findFirst({
      orderBy: [{ effectiveFrom: "desc" }, { id: "desc" }],
    });

    if (!activeRate) {
      return {
        ok: false,
        error: "No active milk rate found. Set your rate per liter first.",
      };
    }

    const logDate = parseUtcDate(input.date);
    const qty = Math.round(input.quantityLiters * 100) / 100;
    const rateApplied = activeRate.ratePerLiter;
    const totalAmount = Math.round(qty * rateApplied * 100) / 100;

    await prisma.milkLog.upsert({
      where: { date: logDate },
      update: {
        quantityLiters: qty,
        rateApplied,
        totalAmount,
        notes: input.notes?.trim() || null,
      },
      create: {
        date: logDate,
        quantityLiters: qty,
        rateApplied,
        totalAmount,
        notes: input.notes?.trim() || null,
      },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save milk log.",
    };
  }
}

export async function deleteMilkLogAction(id: number): Promise<ActionResult> {
  try {
    if (!(await isAuthenticatedSession())) {
      return { ok: false, error: "Session expired. Please sign in again." };
    }
    await prisma.milkLog.delete({ where: { id } });
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete milk log.",
    };
  }
}

export async function getStatementAction(
  fromDate: string,
  toDate: string
): Promise<StatementActionResult> {
  try {
    if (!(await isAuthenticatedSession())) {
      return { ok: false, error: "Session expired. Please sign in again." };
    }
    if (!fromDate || !toDate) {
      return { ok: false, error: "Both From Date and To Date are required." };
    }
    if (fromDate > toDate) {
      return { ok: false, error: "From Date cannot be after To Date." };
    }
    if (!process.env.DATABASE_URL) {
      return { ok: false, error: "DATABASE_URL is not configured in .env yet." };
    }
    const data = await getStatementForDateRange(fromDate, toDate);
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to load statement.",
    };
  }
}
