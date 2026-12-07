# Assignment 05 — AI Smart Expense Assistant

Four deterministic expense tools + optional authorized `add_expense` tool with LangChain `createAgent`.

## Run
```bash
npm start
# or from repo root: npm run start:05
```

Default port: `3005` (override with `EXPENSE_PORT` or `PORT`).

## Endpoint

`POST /expenses/chat`

Request body:
```json
{
  "prompt": "Where am I spending the most money and how much budget is left?"
}
```
Optional bonus field for adding an expense: `"authorizeAddExpense": true`.
