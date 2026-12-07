# AI Engineering — Week 1 Assignments

Six independent Express + Gemini / LangChain backend applications.

## Setup

1. Install dependencies from the repository root:
   ```bash
   npm install
   ```
2. Configure `.env` (see `.env.example`):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   TAVILY_API_KEY=your_tavily_api_key_here
   PORT=3000
   ```
   - Assignments 01, 02, 04, and 05 require `GEMINI_API_KEY`.
   - Assignments 03 and 06 require both `GEMINI_API_KEY` and `TAVILY_API_KEY`.

## Assignments

| # | Assignment | Folder / Entry | Default Port | Endpoint | Run Command |
| --- | --- | --- | --- | --- | --- |
| 01 | AI Customer Support Assistant | `assignments/01-customer-support` | `3000` | `POST /support/reply` | `npm run start:01` |
| 02 | AI Interview Feedback System | `assignments/02-interview-evaluator` | `3002` | `POST /interview/evaluate` | `npm run start:02` |
| 03 | AI Career Research Assistant | `assignments/03-career-research` | `3003` | `POST /career/analyze` | `npm run start:03` |
| 04 | AI University Helpdesk Agent | `assignments/04-university-helpdesk` | `3004` | `POST /helpdesk/chat` | `npm run start:04` |
| 05 | AI Smart Expense Assistant | `assignments/05-expense-assistant` | `3005` | `POST /expenses/chat` | `npm run start:05` |
| 06 | AI Shopping Advisor Agent | `assignments/06-shopping-advisor` | `3006` | `POST /shopping/chat` | `npm run start:06` |

## Testing

Run all automated tests across all six assignments:
```bash
npm test
```

Run a single assignment's tests:
```bash
npm run test:01
npm run test:02
npm run test:03
npm run test:04
npm run test:05
npm run test:06
```
# AI-Engineering
