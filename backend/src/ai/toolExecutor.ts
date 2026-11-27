import { z } from 'zod';
import * as expenseService from '../services/expense.service';
import * as budgetService from '../services/budget.service';
import {
  addExpenseToolSchema,
  listExpensesToolSchema,
  spendingSummaryToolSchema,
} from '../schemas/expense.schema';
import {
  addBudgetToolSchema,
  listBudgetsToolSchema,
  getBudgetStatusToolSchema,
} from '../schemas/budget.schema';

export type ToolResult =
  | { success: true; data: unknown }
  | { success: false; error: string };

/**
 * Routes LLM tool_calls to the appropriate service function.
 *
 * SECURITY:
 * - userId is NEVER taken from LLM arguments — always passed from the authenticated session
 * - All LLM-provided arguments are validated with Zod before use
 * - No arbitrary code execution; only pre-defined service calls are allowed
 */
export async function executeToolCall(
  toolName: string,
  rawArgs: unknown,
  userId: number
): Promise<ToolResult> {
  try {
    switch (toolName) {
      case 'add_expense': {
        const args = addExpenseToolSchema.parse(rawArgs);
        const expense = await expenseService.addExpense(userId, args);
        return {
          success: true,
          data: {
            message: `Expense added successfully`,
            expense: {
              id: expense.id,
              category: expense.category,
              amount: expenseService.formatRupees(expense.amountPaise),
              spentOn: expense.spentOn,
              note: expense.note,
            },
          },
        };
      }

      case 'list_expenses': {
        const args = listExpensesToolSchema.parse(rawArgs);
        const expenseList = await expenseService.listExpenses(userId, args);
        return {
          success: true,
          data: {
            count: expenseList.length,
            expenses: expenseList.map((e) => ({
              id: e.id,
              category: e.category,
              amount: e.formattedAmount,
              spentOn: e.spentOn,
              note: e.note,
            })),
          },
        };
      }

      case 'get_spending_summary': {
        const args = spendingSummaryToolSchema.parse(rawArgs);
        const summary = await expenseService.getSpendingSummary(userId, args);
        return { success: true, data: summary };
      }

      case 'add_budget': {
        const args = addBudgetToolSchema.parse(rawArgs);
        // Default an omitted month to the current month in India (Asia/Kolkata).
        const now = new Date();
        const istNow = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
        const currentMonth = `${istNow.getUTCFullYear()}-${String(istNow.getUTCMonth() + 1).padStart(2, '0')}`;
        const budget = await budgetService.upsertBudget(userId, {
          ...args,
          month: args.month ?? currentMonth,
        });
        return {
          success: true,
          data: {
            message: `Budget set successfully`,
            budget: {
              id: budget.id,
              month: budget.month,
              category: budget.category,
              amount: expenseService.formatRupees(budget.amountPaise),
            },
          },
        };
      }

      case 'list_budgets': {
        const args = listBudgetsToolSchema.parse(rawArgs);
        const budgetList = await budgetService.listBudgets(userId, args);
        return { success: true, data: { budgets: budgetList } };
      }

      case 'get_budget_status': {
        const args = getBudgetStatusToolSchema.parse(rawArgs);
        const status = await budgetService.getBudgetStatus(userId, args);
        return { success: true, data: status };
      }

      default:
        return { success: false, error: `Unknown tool: ${toolName}` };
    }
  } catch (err) {
    if (err instanceof z.ZodError) {
      return {
        success: false,
        error: `Invalid arguments for ${toolName}: ${err.flatten().fieldErrors}`,
      };
    }
    console.error(`Tool execution error (${toolName}):`, err);
    return { success: false, error: `Tool execution failed: ${toolName}` };
  }
}
