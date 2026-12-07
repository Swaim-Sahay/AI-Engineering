# Assignment 06 — AI Shopping Advisor and Market Comparison Agent

Combines internal catalogue tools (`search_product`, `filter_products`, `check_stock`, `calculate_bundle_cost`) with external `TavilySearch` market comparison.

## Prerequisites
Requires `GEMINI_API_KEY` and `TAVILY_API_KEY` in `.env`.

## Run
```bash
npm start
# or from repo root: npm run start:06
```

Default port: `3006` (override with `SHOPPING_PORT` or `PORT`).

## Endpoint

`POST /shopping/chat`

Request body:
```json
{
  "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"
}
```
