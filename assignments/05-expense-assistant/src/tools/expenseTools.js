import { tool } from 'langchain';
import { z } from 'zod';
import {
  addExpenseRecord,
  calculateBudgetStatus,
  calculateCategoryExpenses,
  calculateExpenseBreakdown,
  calculateTotalExpenses,
} from '../data/expenseData.js';

/**
 * Creates the four core deterministic expense tools plus the optional add_expense tool.
 */
export function createExpenseTools({
  expenses,
  monthlyBudget,
  isWriteAuthorized = () => false,
  logger = console,
}) {
  const getTotalExpenses = tool(
    async () => {
      logger.log('[Expense Tool] get_total_expenses called');
      return JSON.stringify(calculateTotalExpenses(expenses));
    },
    {
      name: 'get_total_expenses',
      description: 'Calculates total expenditure in INR across all recorded expenses.',
      schema: z.object({}),
    }
  );

  const getCategoryExpenses = tool(
    async ({ category }) => {
      logger.log(`[Expense Tool] get_category_expenses called with category="${category}"`);
      return JSON.stringify(calculateCategoryExpenses(expenses, category));
    },
    {
      name: 'get_category_expenses',
      description:
        'Calculates total expenditure in INR for a specific category (e.g., food, travel, shopping, entertainment, utilities) or reports if not found.',
      schema: z.object({
        category: z
          .string()
          .trim()
          .min(1)
          .describe('The expense category name to look up, e.g. "food" or "rent".'),
      }),
    }
  );

  const getExpenseBreakdown = tool(
    async () => {
      logger.log('[Expense Tool] get_expense_breakdown called');
      return JSON.stringify(calculateExpenseBreakdown(expenses));
    },
    {
      name: 'get_expense_breakdown',
      description:
        'Returns spending grouped by category sorted from highest to lowest, plus the highest spending category.',
      schema: z.object({}),
    }
  );

  const getBudgetStatus = tool(
    async ({ proposedAmount }) => {
      logger.log(
        `[Expense Tool] get_budget_status called with proposedAmount=${proposedAmount ?? 'none'}`
      );
      return JSON.stringify(calculateBudgetStatus(expenses, monthlyBudget, proposedAmount));
    },
    {
      name: 'get_budget_status',
      description:
        'Returns the monthly budget, total spent, and remaining balance in INR. Optionally accepts proposedAmount to check whether a planned purchase fits within the remaining budget.',
      schema: z.object({
        proposedAmount: z
          .number()
          .finite()
          .nonnegative()
          .optional()
          .describe('Optional proposed purchase amount in INR to evaluate against remaining budget.'),
      }),
    }
  );

  const addExpense = tool(
    async ({ category, amount }) => {
      logger.log(`[Expense Tool] add_expense called with category="${category}", amount=${amount}`);
      return JSON.stringify(
        addExpenseRecord(expenses, {
          category,
          amount,
          authorized: isWriteAuthorized(),
        })
      );
    },
    {
      name: 'add_expense',
      description:
        'Adds a new expense record in INR to in-memory storage when explicitly authorized by the user.',
      schema: z.object({
        category: z.string().trim().min(1).describe('Category for the new expense.'),
        amount: z.number().finite().positive().describe('Positive expense amount in INR.'),
      }),
    }
  );

  return [
    getTotalExpenses,
    getCategoryExpenses,
    getExpenseBreakdown,
    getBudgetStatus,
    addExpense,
  ];
}
