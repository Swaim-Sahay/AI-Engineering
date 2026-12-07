import { createCareerComponents } from './config/clients.js';
import { createCareerResearchService } from './services/careerService.js';
import { createApp } from './app.js';

// Initialize reusable ChatGoogle and TavilySearch instances once outside request handlers.
const { llm, searchTool, model } = createCareerComponents();
const analyzeCareer = createCareerResearchService({ llm, searchTool });
const app = createApp({ analyzeCareer });

const port = Number(process.env.CAREER_PORT) || 3003;

app.listen(port, () => {
  console.log(`Career Research Assistant listening on port ${port} (model: ${model})`);
});
