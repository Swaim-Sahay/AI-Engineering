import { createInterviewModel } from './config/model.js';
import { createInterviewEvaluator } from './services/evaluationService.js';
import { createApp } from './app.js';

// Initialize one reusable ChatGoogle client outside request handlers.
const { llm, model } = createInterviewModel();
const evaluateInterview = createInterviewEvaluator({ llm });
const app = createApp({ evaluateInterview });

const port = Number(process.env.INTERVIEW_PORT) || 3002;

app.listen(port, () => {
  console.log(`Interview Feedback System listening on port ${port} (model: ${model})`);
});
