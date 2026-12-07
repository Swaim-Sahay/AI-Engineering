import { createGeminiClient } from './config/gemini.js';
import { createSupportReplyGenerator } from './services/supportService.js';
import { createApp } from './app.js';

// Initialize one reusable Gemini client outside the request handler.
const { ai, model } = createGeminiClient();
const generateSupportReply = createSupportReplyGenerator({ ai, model });
const app = createApp({ generateSupportReply });

const port = Number(process.env.SUPPORT_PORT || process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`Customer Support Assistant listening on port ${port} (model: ${model})`);
});
