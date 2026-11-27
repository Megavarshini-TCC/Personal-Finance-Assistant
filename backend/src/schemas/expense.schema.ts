import { z } from 'zod';

// ─── Shared helpers ────────────────────────────────────────────────────────────

/** Accepts amount in rupees (e.g. 150.50) and converts to paise (15050) */
export const rupeesToPaise = (rupees: number) => Math.round(rupees * 100);

/** Formats YYYY-MM-DD date string */
export const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format');

/** Common expense categories */
export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Health & Fitness',
  'Utilities',
  'Education',
  'Travel',
  'Personal Care',
  'Snacks',
  'Groceries',
  'Other',
] as const;

// ─── Expense Schemas ───────────────────────────────────────────────────────────

/** Used for POST /api/expenses — accepts amounts in rupees from frontend */
export const createExpenseSchema = z.object({
  category: z.string().min(1).max(100),
  amountRupees: z.number().positive('Amount must be positive'),
  spentOn: dateStringSchema,
  note: z.string().max(500).optional(),
});

export const updateExpenseSchema = z.object({
  category: z.string().min(1).max(100).optional(),
  amountRupees: z.number().positive().optional(),
  spentOn: dateStringSchema.optional(),
  note: z.string().max(500).nullable().optional(),
});

export const listExpensesQuerySchema = z.object({
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format')
    .optional(),
  category: z.string().optional(),
  limit: z.coerce.number().int().positive().max(500).default(100),
  offset: z.coerce.number().int().min(0).default(0),
});

// ─── AI Tool Arg Schemas ───────────────────────────────────────────────────────

/** Args the LLM passes when calling the add_expense tool */
export const addExpenseToolSchema = z.object({
  category: z.string().min(1).max(100),
  amountRupees: z.number().positive(),
  spentOn: dateStringSchema,
  note: z.string().max(500).optional(),
});

/** Args the LLM passes when calling the list_expenses tool */
export const listExpensesToolSchema = z.object({
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/)
    .optional(),
  category: z.string().optional(),
  limit: z.number().int().positive().max(50).default(20),
});

/** Args the LLM passes when calling the get_spending_summary tool */
export const spendingSummaryToolSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ListExpensesQuery = z.infer<typeof listExpensesQuerySchema>;
export type AddExpenseToolArgs = z.infer<typeof addExpenseToolSchema>;
export type ListExpensesToolArgs = z.infer<typeof listExpensesToolSchema>;
export type SpendingSummaryToolArgs = z.infer<typeof spendingSummaryToolSchema>;
