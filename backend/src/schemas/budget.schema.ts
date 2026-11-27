import { z } from 'zod';

// ─── Budget Schemas ────────────────────────────────────────────────────────────

export const createBudgetSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be YYYY-MM'),
  category: z.string().min(1).max(100),
  amountRupees: z.number().positive('Amount must be positive'),
});

export const updateBudgetSchema = z.object({
  amountRupees: z.number().positive().optional(),
});

export const listBudgetsQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
});

// ─── AI Tool Arg Schemas ───────────────────────────────────────────────────────

export const addBudgetToolSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  category: z.string().min(1).max(100),
  amountRupees: z.number().positive(),
});

export const listBudgetsToolSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/),
});

export const getBudgetStatusToolSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/),
  category: z.string().min(1),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;
export type ListBudgetsQuery = z.infer<typeof listBudgetsQuerySchema>;
export type AddBudgetToolArgs = z.infer<typeof addBudgetToolSchema>;
export type ListBudgetsToolArgs = z.infer<typeof listBudgetsToolSchema>;
export type GetBudgetStatusToolArgs = z.infer<typeof getBudgetStatusToolSchema>;
