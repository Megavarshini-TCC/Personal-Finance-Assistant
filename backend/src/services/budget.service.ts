import { db } from '../config/db';
import { budgets, expenses } from '../db/schema';
import { and, eq, gte, lte, sql } from 'drizzle-orm';
import { rupeesToPaise } from '../schemas/expense.schema';
import { formatRupees } from './expense.service';
import type {
  AddBudgetToolArgs,
  GetBudgetStatusToolArgs,
  ListBudgetsToolArgs,
  CreateBudgetInput,
  UpdateBudgetInput,
} from '../schemas/budget.schema';

function monthBounds(month: string) {
  const [year, mo] = month.split('-').map(Number);
  const first = `${month}-01`;
  const last = new Date(year, mo, 0);
  const lastStr = `${month}-${String(last.getDate()).padStart(2, '0')}`;
  return { first, last: lastStr };
}

// ─── Service Functions ─────────────────────────────────────────────────────────

export async function upsertBudget(
  userId: number,
  input: CreateBudgetInput | AddBudgetToolArgs
) {
  const amountPaise = rupeesToPaise(input.amountRupees);

  // Try insert; on conflict (userId, month, category) → update amount
  const [budget] = await db
    .insert(budgets)
    .values({
      userId,
      month: input.month,
      category: input.category,
      amountPaise,
    })
    .onConflictDoUpdate({
      target: [budgets.userId, budgets.month, budgets.category],
      set: { amountPaise, updatedAt: new Date() },
    })
    .returning();

  return budget;
}

export async function listBudgets(
  userId: number,
  args: ListBudgetsToolArgs | { month?: string }
) {
  const { first, last } = monthBounds(args.month ?? currentMonth());
  const month = args.month ?? currentMonth();

  // Get budgets
  const budgetRows = await db
    .select()
    .from(budgets)
    .where(and(eq(budgets.userId, userId), eq(budgets.month, month)));

  // Get actual spending per category for that month
  const spentRows = await db
    .select({
      category: expenses.category,
      totalPaise: sql<number>`coalesce(sum(${expenses.amountPaise}), 0)::int`,
    })
    .from(expenses)
    .where(
      and(
        eq(expenses.userId, userId),
        gte(expenses.spentOn, first),
        lte(expenses.spentOn, last)
      )
    )
    .groupBy(expenses.category);

  const spentMap = new Map(spentRows.map((r) => [r.category, r.totalPaise]));

  return budgetRows.map((b) => {
    const spentPaise = spentMap.get(b.category) ?? 0;
    const remainingPaise = b.amountPaise - spentPaise;
    return {
      ...b,
      amountRupees: b.amountPaise / 100,
      formattedBudget: formatRupees(b.amountPaise),
      spentPaise,
      formattedSpent: formatRupees(spentPaise),
      remainingPaise,
      formattedRemaining: formatRupees(Math.max(remainingPaise, 0)),
      isOverBudget: remainingPaise < 0,
      percentUsed: Math.round((spentPaise / b.amountPaise) * 100),
    };
  });
}

export async function getBudgetStatus(
  userId: number,
  args: GetBudgetStatusToolArgs
) {
  const { first, last } = monthBounds(args.month);

  const [budget] = await db
    .select()
    .from(budgets)
    .where(
      and(
        eq(budgets.userId, userId),
        eq(budgets.month, args.month),
        eq(budgets.category, args.category)
      )
    );

  if (!budget) {
    return {
      found: false,
      message: `No budget set for ${args.category} in ${args.month}`,
    };
  }

  const [spent] = await db
    .select({
      totalPaise: sql<number>`coalesce(sum(${expenses.amountPaise}), 0)::int`,
    })
    .from(expenses)
    .where(
      and(
        eq(expenses.userId, userId),
        eq(expenses.category, args.category),
        gte(expenses.spentOn, first),
        lte(expenses.spentOn, last)
      )
    );

  const spentPaise = spent?.totalPaise ?? 0;
  const remainingPaise = budget.amountPaise - spentPaise;

  return {
    found: true,
    category: args.category,
    month: args.month,
    budget: formatRupees(budget.amountPaise),
    spent: formatRupees(spentPaise),
    remaining: formatRupees(Math.max(remainingPaise, 0)),
    isOverBudget: remainingPaise < 0,
    overBy: remainingPaise < 0 ? formatRupees(Math.abs(remainingPaise)) : null,
    percentUsed: Math.round((spentPaise / budget.amountPaise) * 100),
  };
}

export async function updateBudget(
  userId: number,
  id: number,
  input: UpdateBudgetInput
) {
  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (input.amountRupees !== undefined)
    updateData.amountPaise = rupeesToPaise(input.amountRupees);

  const [updated] = await db
    .update(budgets)
    .set(updateData)
    .where(and(eq(budgets.id, id), eq(budgets.userId, userId)))
    .returning();

  return updated ?? null;
}

export async function deleteBudget(userId: number, id: number) {
  const [deleted] = await db
    .delete(budgets)
    .where(and(eq(budgets.id, id), eq(budgets.userId, userId)))
    .returning();
  return deleted ?? null;
}

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
