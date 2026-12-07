# Assignment 03 — AI Career Research Assistant

LangChain `createAgent` + `TavilySearch` career roadmap assistant.

## Prerequisites
Requires both `GEMINI_API_KEY` and `TAVILY_API_KEY` in `.env`.

## Run
```bash
npm start
# or from repo root: npm run start:03
```

Default port: `3003` (override with `CAREER_PORT` or `PORT`).

## Endpoint

`POST /career/analyze`

Request body:
```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India"
}
```
Optional bonus field: `"weeksAvailable": 4` (integer `1`–`52`).
