# Assignment 02 — AI Interview Feedback System

LangChain + `ChatGoogle` evaluator for technical interview answers.

## Run
```bash
npm start
# or from repo root: npm run start:02
```

Default port: `3002` (override with `INTERVIEW_PORT` or `PORT`).

## Endpoint

`POST /interview/evaluate`

Request body:
```json
{
  "topic": "JavaScript",
  "difficulty": "beginner",
  "question": "What is a closure in JavaScript?",
  "candidateAnswer": "A closure is when a function is inside another function."
}
```
Optional bonus field: `"referenceAnswer": "..."`.

Response (`200 OK`):
```json
{
  "response": "Score: 4/10\nVerdict: Partially correct\n..."
}
```
