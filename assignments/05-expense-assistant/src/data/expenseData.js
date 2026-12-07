export const INITIAL_EXPENSES = [
  { id: 1, category: 'food', amount: 450 },
  { id: 2, category: 'travel', amount: 1200 },
  { id: 3, category: 'shopping', amount: 2500 },
  { id: 4, category: 'food', amount: 800 },
  { id: 5, category: 'entertainment', amount: 1500 },
  { id: 6, category: 'travel', amount: 600 },
  { id: 7, category: 'food', amount: 950 },
  { id: 8, category: 'shopping', amount: 3000 },
  { id: 9, category: 'utilities', amount: 1800 },
  { id: 10, category: 'entertainment', amount: 700 },
];

export const MONTHLY_BUDGET = 20000;

/**
 * Deterministic JavaScript expense calculations without mutating input arrays.
 */
export function calculateTotalExpenses(expenses) {
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  return {
    currency: 'INR',
    totalExpenses,
    transactionCount: expenses.length,
  };
}

export function calculateCategoryExpenses(expenses, rawCategory) {
  if (typeof rawCategory !== 'string' || rawCategory.trim().length === 0) {
    return {
      found: false,
      category: '',
      totalAmount: 0,
      currency: 'INR',
      message: 'Category must be a non-empty string.',
    };
  }

  const normalized = rawCategory.trim().toLowerCase();
  const matching = expenses.filter((item) => item.category.toLowerCase() === normalized);

  if (matching.length === 0) {
    return {
      found: false,
      category: normalized,
      totalAmount: 0,
      currency: 'INR',
      message: `No recorded expenses found for category "${normalized}".`,
    };
  }

  const totalAmount = matching.reduce((sum, item) => sum + item.amount, 0);
  return {
    found: true,
    category: normalized,
    totalAmount,
    transactionCount: matching.length,
    currency: 'INR',
  };
}

export function calculateExpenseBreakdown(expenses) {
  const totalsByCategory = new Map();

  for (const item of expenses) {
    const key = item.category.toLowerCase();
    totalsByCategory.set(key, (totalsByCategory.get(key) || 0) + item.amount);
  }

  const categories = Array.from(totalsByCategory.entries())
    .map(([category, totalAmount]) => ({ category, totalAmount }))
    .sort((a, b) => b.totalAmount - a.totalAmount);

  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const highestCategory = categories.length > 0 ? categories[0] : null;

  return {
    currency: 'INR',
    totalExpenses,
    highestCategory,
    categories,
  };
}

export function calculateBudgetStatus(expenses, monthlyBudget, proposedAmount) {
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const remainingBudget = monthlyBudget - totalExpenses;

  const base = {
    currency: 'INR',
    monthlyBudget,
    totalExpenses,
    remainingBudget,
    overBudgetBy: remainingBudget < 0 ? Math.abs(remainingBudget) : 0,
  };

  if (proposedAmount !== undefined) {
    const remainingAfterProposed = remainingBudget - proposedAmount;
    return {
      ...base,
      proposedAmount,
      canAffordProposed: remainingAfterProposed >= 0,
      remainingAfterProposed,
      exceedsBudgetBy: remainingAfterProposed < 0 ? Math.abs(remainingAfterProposed) : 0,
    };
  }

  return base;
}

export function addExpenseRecord(expenses, { category, amount, authorized }) {
  if (authorized !== true) {
    return {
      added: false,
      error:
        'Explicit user authorization (authorizeAddExpense: true) is required before modifying expense records.',
    };
  }

  if (typeof category !== 'string' || category.trim().length === 0) {
    return { added: false, error: 'Category must be a non-empty string.' };
  }

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return { added: false, error: 'Amount must be a positive finite number.' };
  }

  const nextId = expenses.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;
  const record = {
    id: nextId,
    category: category.trim().toLowerCase(),
    amount,
  };
  expenses.push(record);

  return {
    added: true,
    record,
    note: 'Added to in-memory data only; changes reset when the server restarts.',
  };
}
