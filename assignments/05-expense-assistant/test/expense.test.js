import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  INITIAL_EXPENSES,
  MONTHLY_BUDGET,
  addExpenseRecord,
  calculateBudgetStatus,
  calculateCategoryExpenses,
  calculateExpenseBreakdown,
  calculateTotalExpenses,
} from '../src/data/expenseData.js';
import { createExpenseTools } from '../src/tools/expenseTools.js';
import { validateExpenseRequest } from '../src/validators/expenseValidator.js';
import { createExpenseService } from '../src/services/expenseService.js';
import { createApp } from '../src/app.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

test('deterministic expense calculations match reference values', () => {
  const total = calculateTotalExpenses(INITIAL_EXPENSES);
  assert.equal(total.totalExpenses, 13500);

  const food = calculateCategoryExpenses(INITIAL_EXPENSES, ' Food ');
  assert.equal(food.found, true);
  assert.equal(food.totalAmount, 2200);

  const rent = calculateCategoryExpenses(INITIAL_EXPENSES, 'rent');
  assert.equal(rent.found, false);
  assert.equal(rent.totalAmount, 0);

  const breakdown = calculateExpenseBreakdown(INITIAL_EXPENSES);
  assert.equal(breakdown.highestCategory.category, 'shopping');
  assert.equal(breakdown.highestCategory.totalAmount, 5500);

  const budget = calculateBudgetStatus(INITIAL_EXPENSES, MONTHLY_BUDGET);
  assert.equal(budget.remainingBudget, 6500);

  const proposed = calculateBudgetStatus(INITIAL_EXPENSES, MONTHLY_BUDGET, 8000);
  assert.equal(proposed.canAffordProposed, false);
  assert.equal(proposed.exceedsBudgetBy, 1500);
});

test('addExpenseRecord enforces positive finite amount and explicit authorization', () => {
  const clone = INITIAL_EXPENSES.map((e) => ({ ...e }));

  const denied = addExpenseRecord(clone, { category: 'food', amount: 200, authorized: false });
  assert.equal(denied.added, false);
  assert.equal(clone.length, INITIAL_EXPENSES.length);

  const badAmount = addExpenseRecord(clone, { category: 'food', amount: -50, authorized: true });
  assert.equal(badAmount.added, false);

  const allowed = addExpenseRecord(clone, { category: 'food', amount: 200, authorized: true });
  assert.equal(allowed.added, true);
  assert.equal(clone.length, INITIAL_EXPENSES.length + 1);
});

test('expense tools validate Zod schemas and log invocations', async () => {
  const logs = [];
  const clone = INITIAL_EXPENSES.map((e) => ({ ...e }));
  const tools = createExpenseTools({
    expenses: clone,
    monthlyBudget: MONTHLY_BUDGET,
    isWriteAuthorized: () => false,
    logger: { log: (m) => logs.push(m) },
  });

  const [totalTool, categoryTool, breakdownTool, budgetTool, addTool] = tools;
  assert.equal(JSON.parse(await totalTool.invoke({})).totalExpenses, 13500);
  assert.equal(JSON.parse(await categoryTool.invoke({ category: 'shopping' })).totalAmount, 5500);
  assert.equal(JSON.parse(await breakdownTool.invoke({})).highestCategory.category, 'shopping');
  assert.equal(JSON.parse(await budgetTool.invoke({ proposedAmount: 8000 })).exceedsBudgetBy, 1500);
  assert.equal(JSON.parse(await addTool.invoke({ category: 'food', amount: 100 })).added, false);
  assert.equal(logs.length, 5);

  await assert.rejects(() => categoryTool.invoke({ category: '' }));
  await assert.rejects(() => addTool.invoke({ category: 'food', amount: -10 }));
});

test('POST /expenses/chat validates input before agent call and returns 200/400/502', async () => {
  assert.equal(validateExpenseRequest({ prompt: '  ' }).valid, false);
  assert.equal(validateExpenseRequest({ prompt: 'Hi', authorizeAddExpense: 'yes' }).valid, false);

  let calls = 0;
  const app = createApp({
    async answerExpensePrompt() {
      calls += 1;
      return 'You have spent INR 13,500 with INR 6,500 remaining.';
    },
  });

  const { server, baseUrl } = await startTestServer(app);
  try {
    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    assert.ok((await htmlRes.text()).includes('AI Smart Expense Assistant'));

    const ok = await fetch(`${baseUrl}/expenses/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'How much have I spent?' }),
    });
    assert.equal(ok.status, 200);
    assert.deepEqual(Object.keys(await ok.json()), ['response']);
    assert.equal(calls, 1);

    const bad = await fetch(`${baseUrl}/expenses/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: '' }),
    });
    assert.equal(bad.status, 400);
    assert.equal(calls, 1);
  } finally {
    server.close();
  }

  const failingService = createExpenseService({
    agentOverride: {
      async invoke() {
        throw new Error('upstream failure');
      },
    },
  });
  const failing = await startTestServer(createApp({ answerExpensePrompt: failingService }));
  try {
    const res = await fetch(`${failing.baseUrl}/expenses/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'How much budget remains?' }),
    });
    assert.equal(res.status, 502);
  } finally {
    failing.server.close();
  }
});
