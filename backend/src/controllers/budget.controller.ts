import { Request, Response, NextFunction } from 'express';
import * as budgetService from '../services/budget.service';
import {
  createBudgetSchema,
  updateBudgetSchema,
  listBudgetsQuerySchema,
} from '../schemas/budget.schema';
import { formatRupees } from '../services/expense.service';
import { createError } from '../middleware/errorHandler';

export async function createBudget(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const input = createBudgetSchema.parse(req.body);
    const budget = await budgetService.upsertBudget(req.userId, input);
    res.status(201).json({
      ...budget,
      amountRupees: budget.amountPaise / 100,
      formattedAmount: formatRupees(budget.amountPaise),
    });
  } catch (err) {
    next(err);
  }
}

export async function getBudgets(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const query = listBudgetsQuerySchema.parse(req.query);
    const budgetList = await budgetService.listBudgets(req.userId, query);
    res.json({ budgets: budgetList, count: budgetList.length });
  } catch (err) {
    next(err);
  }
}

export async function patchBudget(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return next(createError('Invalid budget ID', 400));

    const input = updateBudgetSchema.parse(req.body);
    const updated = await budgetService.updateBudget(req.userId, id, input);

    if (!updated) return next(createError('Budget not found', 404));

    res.json({
      ...updated,
      amountRupees: updated.amountPaise / 100,
      formattedAmount: formatRupees(updated.amountPaise),
    });
  } catch (err) {
    next(err);
  }
}

export async function removeBudget(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return next(createError('Invalid budget ID', 400));

    const deleted = await budgetService.deleteBudget(req.userId, id);
    if (!deleted) return next(createError('Budget not found', 404));

    res.json({ message: 'Budget deleted', id: deleted.id });
  } catch (err) {
    next(err);
  }
}
