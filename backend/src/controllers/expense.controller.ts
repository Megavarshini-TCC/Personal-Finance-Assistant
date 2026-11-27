import { Request, Response, NextFunction } from 'express';
import * as expenseService from '../services/expense.service';
import {
  createExpenseSchema,
  updateExpenseSchema,
  listExpensesQuerySchema,
} from '../schemas/expense.schema';
import { createError } from '../middleware/errorHandler';

export async function createExpense(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const input = createExpenseSchema.parse(req.body);
    const expense = await expenseService.addExpense(req.userId, input);
    res.status(201).json({
      ...expense,
      amountRupees: expense.amountPaise / 100,
      formattedAmount: expenseService.formatRupees(expense.amountPaise),
    });
  } catch (err) {
    next(err);
  }
}

export async function getExpenses(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const query = listExpensesQuerySchema.parse(req.query);
    const expenseList = await expenseService.listExpenses(req.userId, query);
    res.json({ expenses: expenseList, count: expenseList.length });
  } catch (err) {
    next(err);
  }
}

export async function patchExpense(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return next(createError('Invalid expense ID', 400));

    const input = updateExpenseSchema.parse(req.body);
    const updated = await expenseService.updateExpense(req.userId, id, input);

    if (!updated) return next(createError('Expense not found', 404));

    res.json({
      ...updated,
      amountRupees: updated.amountPaise / 100,
      formattedAmount: expenseService.formatRupees(updated.amountPaise),
    });
  } catch (err) {
    next(err);
  }
}

export async function removeExpense(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return next(createError('Invalid expense ID', 400));

    const deleted = await expenseService.deleteExpense(req.userId, id);
    if (!deleted) return next(createError('Expense not found', 404));

    res.json({ message: 'Expense deleted', id: deleted.id });
  } catch (err) {
    next(err);
  }
}
