import { db } from '../config/db';
import { expenses } from '../db/schema';
import { and, eq, gte, lte, sql, desc } from 'drizzle-orm';
import { rupeesToPaise } from '../schemas/expense.schema';
import type {
  AddExpenseToolArgs,
  CreateExpenseInput,
  ListExpensesToolArgs,
  SpendingSummaryToolArgs,
  UpdateExpenseInput,
} from '../schemas/expense.schema';

/** Format paise as rupee string: 15000 → "₹150.00" */
export const formatRupees = (paise: number) =>
  `₹${(paise / 100).toFixed(2)}`;

/** Convert "YYYY-MM" to first/last day of month as "YYYY-MM-DD" */
function monthBounds(month: string) {
  const [year, mo] = month.split('-').map(Number);
  const first = `${month}-01`;
  const last = new Date(year, mo, 0); // 0th day of next month = last day of this month
  const lastStr = `${month}-${String(last.getDate()).padStart(2, '0')}`;
  return { first, last: lastStr };
}

// ─── Service Functions ─────────────────────────────────────────────────────────

export async function addExpense(
  userId: number,
  input: CreateExpenseInput | AddExpenseToolArgs
) {
  const amountPaise = rupeesToPaise(input.amountRupees);
  const [expense] = await db
    .insert(expenses)
    .values({
      userId,
      category: input.category,
      amountPaise,
      spentOn: input.spentOn,
      note: input.note ?? null,
    })
    .returning();
  return expense;
}

export async function listExpenses(
  userId: number,
  filters: ListExpensesToolArgs & { offset?: number }
) {
  const conditions = [eq(expenses.userId, userId)];

  if (filters.month) {
    const { first, last } = monthBounds(filters.month);
    conditions.push(gte(expenses.spentOn, first));
    conditions.push(lte(expenses.spentOn, last));
  }

  if (filters.category) {
    conditions.push(eq(expenses.category, filters.category));
  }

  const rows = await db
    .select()
    .from(expenses)
    .where(and(...conditions))
    .orderBy(desc(expenses.spentOn), desc(expenses.createdAt))
    .limit(filters.limit ?? 20)
    .offset(filters.offset ?? 0);

  return rows.map((e) => ({
    ...e,
    amountRupees: e.amountPaise / 100,
    formattedAmount: formatRupees(e.amountPaise),
  }));
}

export async function getSpendingSummary(
  userId: number,
  args: SpendingSummaryToolArgs
) {
  const { first, last } = monthBounds(args.month);

  const rows = await db
    .select({
      category: expenses.category,
      totalPaise: sql<number>`sum(${expenses.amountPaise})::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(expenses)
    .where(
      and(
        eq(expenses.userId, userId),
        gte(expenses.spentOn, first),
        lte(expenses.spentOn, last)
      )
    )
    .groupBy(expenses.category)
    .orderBy(sql`sum(${expenses.amountPaise}) desc`);

  const totalPaise = rows.reduce((sum, r) => sum + r.totalPaise, 0);

  return {
    month: args.month,
    totalSpent: formatRupees(totalPaise),
    totalPaise,
    byCategory: rows.map((r) => ({
      category: r.category,
      amount: formatRupees(r.totalPaise),
      amountPaise: r.totalPaise,
      count: r.count,
    })),
  };
}

export async function updateExpense(
  userId: number,
  id: number,
  input: UpdateExpenseInput
) {
  const updateData: Record<string, unknown> = {
    updatedAt: new Date(),
  };
  if (input.category !== undefined) updateData.category = input.category;
  if (input.amountRupees !== undefined)
    updateData.amountPaise = rupeesToPaise(input.amountRupees);
  if (input.spentOn !== undefined) updateData.spentOn = input.spentOn;
  if (input.note !== undefined) updateData.note = input.note;

  const [updated] = await db
    .update(expenses)
    .set(updateData)
    .where(and(eq(expenses.id, id), eq(expenses.userId, userId)))
    .returning();

  return updated ?? null;
}

export async function deleteExpense(userId: number, id: number) {
  const [deleted] = await db
    .delete(expenses)
    .where(and(eq(expenses.id, id), eq(expenses.userId, userId)))
    .returning();
  return deleted ?? null;
}

export async function getExpenseById(userId: number, id: number) {
  const [expense] = await db
    .select()
    .from(expenses)
    .where(and(eq(expenses.id, id), eq(expenses.userId, userId)));
  return expense ?? null;
}
