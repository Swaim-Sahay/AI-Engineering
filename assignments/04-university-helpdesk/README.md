# Assignment 04 — AI University Helpdesk Agent

Custom Zod-validated LangChain tool agent for university policies (`No Tavily`).

## Run
```bash
npm start
# or from repo root: npm run start:04
```

Default port: `3004` (override with `HELPDESK_PORT` or `PORT`).

## Endpoint

`POST /helpdesk/chat`

Request body:
```json
{
  "prompt": "What happens if my attendance is 70%?"
}
```
