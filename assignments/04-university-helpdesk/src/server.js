import { createHelpdeskModel } from './config/model.js';
import { createHelpdeskService } from './services/helpdeskService.js';
import { createApp } from './app.js';

const { llm, model } = createHelpdeskModel();
const answerHelpdeskPrompt = createHelpdeskService({ llm });
const app = createApp({ answerHelpdeskPrompt });

const port = Number(process.env.HELPDESK_PORT) || 3004;

app.listen(port, () => {
  console.log(`University Helpdesk Agent listening on port ${port} (model: ${model})`);
});
