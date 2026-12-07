import { createExpenseModel } from './config/model.js';
import { createExpenseService } from './services/expenseService.js';
import { createApp } from './app.js';

const { llm, model } = createExpenseModel();
const answerExpensePrompt = createExpenseService({ llm });
const app = createApp({ answerExpensePrompt });

const port = Number(process.env.EXPENSE_PORT) || 3005;

app.listen(port, () => {
  console.log(`Smart Expense Assistant listening on port ${port} (model: ${model})`);
});
