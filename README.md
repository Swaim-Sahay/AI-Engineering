# Assignment 01 — AI Customer Support Assistant

Express backend that drafts customer support replies grounded in company policy using the native `@google/genai` SDK.

## Run
```bash
npm start
# or from repo root: npm run start:01
```

Default port: `3000` (override with `SUPPORT_PORT` or `PORT`).

## Connectivity Check
```bash
npm run check-gemini
```

## Endpoint

`POST /support/reply`

Request body:
```json
{
  "customerName": "Rahul",
  "complaint": "I received a damaged product yesterday.",
  "tone": "professional"
}
```
Allowed tones: `professional`, `friendly`, `apologetic`.
# AI-Engineering
