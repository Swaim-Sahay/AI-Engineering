import { createShoppingComponents } from './config/clients.js';
import { createShoppingService } from './services/shoppingService.js';
import { createApp } from './app.js';

const { llm, searchTool, model } = createShoppingComponents();
const answerShoppingPrompt = createShoppingService({ llm, searchTool });
const app = createApp({ answerShoppingPrompt });

const port = Number(process.env.SHOPPING_PORT) || 3006;

app.listen(port, () => {
  console.log(`Shopping Advisor Agent listening on port ${port} (model: ${model})`);
});
